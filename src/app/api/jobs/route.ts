import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/adminAuth";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  active: boolean;
}

export async function GET() {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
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

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
