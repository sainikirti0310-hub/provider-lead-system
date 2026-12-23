import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { notificationId } = await request.json();

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      return NextResponse.json({ error: "Notification not found." }, { status: 404 });
    }

    const updated = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: "SENT",
        attempts: { increment: 1 },
        lastError: null,
        sentAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Retry recorded as successful (delivery simulated).",
      notification: updated,
    });
  } catch {
    return NextResponse.json({ error: "Retry failed." }, { status: 500 });
  }
}
