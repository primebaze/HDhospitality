import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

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
  const body = await req.json();

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title:       String(body.title       ?? "").trim(),
      department:  String(body.department  ?? "").trim(),
      location:    String(body.location    ?? "").trim(),
      type:        String(body.type        ?? "Full-time").trim(),
      description: String(body.description ?? "").trim(),
      active:      body.active ?? true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
