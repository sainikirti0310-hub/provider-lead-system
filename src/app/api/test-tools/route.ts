import { NextResponse } from "next/server";
import { createHmac, randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const secret = process.env.TEST_TOOLS_SECRET;
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;

    if (!secret || request.headers.get("x-test-secret") !== secret) {
      return NextResponse.json(
        { error: "Test tools access denied." },
        { status: 403 }
      );
    }

    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Payment webhook secret is not configured." },
        { status: 500 }
      );
    }

    const { paymentId, status, duplicate, invalid } = await request.json();

    if (
      typeof paymentId !== "string" ||
      !["SUCCESS", "FAILED"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Choose a valid payment and status." },
        { status: 400 }
      );
    }

    const payload = JSON.stringify({
      eventId: `test-${randomUUID()}`,
      paymentId,
      status,
    });

    const signature = invalid
      ? "invalid-signature"
      : createHmac("sha256", webhookSecret).update(payload).digest("hex");

    const url = new URL("/api/webhook/payment-success", request.url);

    const callWebhook = () =>
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature,
        },
        body: payload,
      });

    const first = await callWebhook();
    const firstResult = await first.json();

    let secondResult = null;

    if (duplicate && first.ok) {
      const second = await callWebhook();
      secondResult = await second.json();
    }

    return NextResponse.json({
      firstStatus: first.status,
      firstResult,
      secondResult,
    });
  } catch (error) {
    console.error("Test tools error:", error);
    return NextResponse.json(
      { error: "Test tool request failed." },
      { status: 500 }
    );
  }
}
