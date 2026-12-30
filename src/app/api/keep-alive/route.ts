import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { serverError } from "@/lib/apiError";

export const dynamic = "force-dynamic";

// Supabase pauses free projects after about a week without activity.
// Vercel calls this twice a day (see vercel.json) so the database always has some.
export async function GET() {
  const { error } = await supabase.from("jobs").select("id").limit(1);
  if (error) return serverError(error);
  return NextResponse.json({ ok: true });
}
