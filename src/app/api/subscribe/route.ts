import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { providerId } = await request.json();

    if (!providerId) {
      return NextResponse.json({ error: "Provider ID is required." }, { status: 400 });
    }

    const provider = await prisma.provider.findUnique({ where: { id: providerId } });
    if (!provider) {
      return NextResponse.json({ error: "Provider not found." }, { status: 404 });
    }

    const subscription = await prisma.subscription.create({
      data: {
        providerId,
        status: "PENDING",
        monthlyQuota: 10,
        payments: {
          create: { amount: 499, status: "PENDING" },
        },
      },
      include: { payments: true },
    });

    return NextResponse.json({
      message: "Pending subscription created.",
      subscriptionId: subscription.id,
      paymentId: subscription.payments[0].id,
    }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Subscription request failed." }, { status: 500 });
  }
}
