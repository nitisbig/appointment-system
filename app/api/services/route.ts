import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapService, type ServiceRow } from "@/lib/db";

export async function GET() {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("price_cents", { ascending: true });

  if (error) {
    console.error("Failed to load services", error);
    return NextResponse.json(
      { error: "Failed to load services" },
      { status: 500 },
    );
  }

  return NextResponse.json((data as ServiceRow[]).map(mapService));
}
