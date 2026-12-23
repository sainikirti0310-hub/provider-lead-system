import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();

    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    );

    const [providers, services, leads] = await Promise.all([
      prisma.provider.findMany({
        orderBy: { name: "asc" },
        include: {
          providerServices: {
            include: { service: true },
          },
          monthlyUsage: {
            where: { monthStart },
          },
        },
      }),

      prisma.service.findMany({
        orderBy: { name: "asc" },
      }),

      prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          service: true,
          assignments: {
            include: {
              provider: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      providers: providers.map((provider) => {
        const used =
          provider.monthlyUsage[0]?.assignedCount ?? 0;

        return {
          id: provider.id,
          name: provider.name,
          isActive: provider.isActive,
          quota: provider.monthlyQuota,
          used,
          remaining: Math.max(
            0,
            provider.monthlyQuota - used
          ),
          services: provider.providerServices.map((item) => ({
            name: item.service.name,
          })),
        };
      }),

      services,

      leads: leads.map((lead) => ({
        id: lead.id,
        customerName: lead.customerName,
        mobile: lead.mobile,
        city: lead.city,
        description: lead.description,
        service: lead.service,
        status: lead.status,
        allocationReason: lead.allocationReason,
        createdAt: lead.createdAt,

        assignments: lead.assignments.map((assignment) => ({
          id: assignment.id,
          provider: {
            id: assignment.provider.id,
            name: assignment.provider.name,
          },
        })),
      })),
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { error: "Dashboard could not load." },
      { status: 500 }
    );
  }
}