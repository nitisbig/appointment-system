import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapDentist, type DentistRow } from "@/lib/db";

export async function GET() {
  const { data, error } = await supabase
    .from("dentists")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to load dentists", error);
    return NextResponse.json(
      { error: "Failed to load dentists" },
      { status: 500 },
    );
  }

  return NextResponse.json((data as DentistRow[]).map(mapDentist));
}
