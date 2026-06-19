import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const services = await prisma.service.findMany({
    orderBy: { priceCents: "asc" },
  });
  return NextResponse.json(services);
}
