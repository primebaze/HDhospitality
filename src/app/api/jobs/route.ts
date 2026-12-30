import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { serverError } from "@/lib/apiError";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  active: boolean;
}

// Public: live jobs only. The admin list is at /api/admin/jobs.
export async function GET() {
  const { data, error } = await supabase
    .from("jobs").select("*").eq("active", true)
    .order("created_at", { ascending: false });
  if (error) return serverError(error);
  return NextResponse.json(data);
}
