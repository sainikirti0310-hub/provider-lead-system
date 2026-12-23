import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { distributeLead } from "@/lib/distribute";

export async function POST(request: Request) {
  const secret = process.env.TEST_TOOLS_SECRET;

  if (!secret || request.headers.get("x-test-secret") !== secret) {
    return NextResponse.json(
      { error: "Retry access denied." },
      { status: 403 }
    );
  }

  try {
    const pendingLeads = await prisma.lead.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    const results = [];

    for (const lead of pendingLeads) {
      try {
        results.push({
          leadId: lead.id,
          ...(await distributeLead(lead.id)),
        });
      } catch (error) {
        console.error(`Retry failed for lead ${lead.id}:`, error);
        results.push({
          leadId: lead.id,
          status: "error",
          reason: "Allocation failed. It can be retried.",
        });
      }
    }

    return NextResponse.json({
      message: "Retry completed.",
      results,
    });
  } catch (error) {
    console.error("Lead retry error:", error);
    return NextResponse.json(
      { error: "Could not retry pending leads." },
      { status: 500 }
    );
  }
}
