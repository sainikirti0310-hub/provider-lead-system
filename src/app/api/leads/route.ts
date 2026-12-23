import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { distributeLead } from "@/lib/distribute";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { customerName, mobile, city, serviceType, description } = body;

    if (
      !customerName?.trim() ||
      !/^\d{10}$/.test(mobile || "") ||
      !city?.trim() ||
      !description?.trim() ||
      !["Service 1", "Service 2", "Service 3"].includes(serviceType)
    ) {
      return NextResponse.json(
        { error: "Please enter valid details in all fields." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { name: serviceType },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found." }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        customerName: customerName.trim(),
        mobile,
        city: city.trim(),
        description: description.trim(),
        serviceId: service.id,
      },
    });

    let allocation;

    try {
      allocation = await distributeLead(lead.id);
    } catch (error) {
      console.error("Allocation error:", error);
      allocation = { status: "pending", reason: "Allocation will need retry." };
    }

    return NextResponse.json({
      message: "Enquiry saved successfully.",
      leadId: lead.id,
      allocation,
    }, { status: 201 });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This mobile number has already submitted this service enquiry." },
        { status: 409 }
      );
    }

    console.error(error);
    return NextResponse.json({ error: "Unable to submit enquiry." }, { status: 500 });
  }
}
