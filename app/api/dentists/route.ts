import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const dentists = await prisma.dentist.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(dentists);
}
