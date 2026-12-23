import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const raw = await request.text();
    const signature = request.headers.get("x-signature") || "";
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;

    if (!secret) {
      return NextResponse.json(
        { error: "Webhook secret is not configured." },
        { status: 500 }
      );
    }

    const expected = createHmac("sha256", secret).update(raw).digest("hex");

    const valid =
      signature.length === expected.length &&
      timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

    if (!valid) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const event = JSON.parse(raw);
    const { eventId, paymentId, status } = event;

    if (
      typeof eventId !== "string" ||
      typeof paymentId !== "string" ||
      !["SUCCESS", "FAILED"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingEvent = await tx.paymentEvent.findUnique({
        where: { eventId },
      });

      if (existingEvent) {
        return { duplicate: true, message: "Event already processed." };
      }

      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: { subscription: true },
      });

      if (!payment) {
        throw new Error("Payment not found.");
      }

      await tx.paymentEvent.create({
        data: {
          eventId,
          paymentId,
          eventType: status,
          payload: event,
          processedAt: new Date(),
        },
      });

      if (payment.status !== "PENDING") {
        return {
          duplicate: true,
          message: "Payment was already processed.",
        };
      }

      await tx.payment.update({
        where: { id: paymentId },
        data: { status },
      });

      if (status === "SUCCESS") {
        const now = new Date();
        const monthStart = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
        );

        await tx.subscription.update({
          where: { id: payment.subscriptionId },
          data: {
            status: "ACTIVE",
            monthlyQuota: 10,
            startedAt: now,
            expiresAt: new Date(now.getTime() + 30 * 86400000),
          },
        });

        await tx.provider.update({
          where: { id: payment.subscription.providerId },
          data: { monthlyQuota: 10 },
        });

        await tx.providerMonthlyUsage.upsert({
          where: {
            providerId_monthStart: {
              providerId: payment.subscription.providerId,
              monthStart,
            },
          },
          update: { assignedCount: 0 },
          create: {
            providerId: payment.subscription.providerId,
            monthStart,
            assignedCount: 0,
          },
        });
      } else {
        await tx.subscription.update({
          where: { id: payment.subscriptionId },
          data: { status: "FAILED" },
        });
      }

      return {
        duplicate: false,
        message: status === "SUCCESS"
          ? "Payment successful. Subscription activated."
          : "Payment failed. Subscription marked as failed.",
      };
    });

    return NextResponse.json({ received: true, ...result });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json({
        received: true,
        duplicate: true,
        message: "Duplicate payment event ignored.",
      });
    }

    console.error("Payment webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 400 }
    );
  }
}
