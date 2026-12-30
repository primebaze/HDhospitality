import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/adminAuth";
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

export async function GET(req: NextRequest) {
  const isAdmin = !requireAdmin(req);
  let query = supabase.from("jobs").select("*").order("created_at", { ascending: false });
  if (!isAdmin) query = query.eq("active", true);

  const { data, error } = await query;
  if (error) return serverError(error);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = await req.json();

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title:       String(body.title       ?? "").trim().slice(0, 200),
      department:  String(body.department  ?? "").trim().slice(0, 200),
      location:    String(body.location    ?? "").trim().slice(0, 200),
      type:        String(body.type        ?? "Full-time").trim().slice(0, 50),
      description: String(body.description ?? "").trim().slice(0, 5000),
      active:      Boolean(body.active ?? true),
    })
    .select()
    .single();

  if (error) return serverError(error);
  revalidatePath("/careers");
  return NextResponse.json(data, { status: 201 });
}
