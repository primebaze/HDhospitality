import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/adminAuth";
import { serverError } from "@/lib/apiError";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("active", true)
    .single();

  if (error || !data) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(data);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json();

  const { data, error } = await supabase
    .from("jobs")
    .update({
      title:       String(body.title       ?? "").trim().slice(0, 200),
      department:  String(body.department  ?? "").trim().slice(0, 200),
      location:    String(body.location    ?? "").trim().slice(0, 200),
      type:        String(body.type        ?? "Full-time").trim().slice(0, 50),
      description: String(body.description ?? "").trim().slice(0, 5000),
      active:      Boolean(body.active ?? true),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) return serverError(error);
  revalidatePath("/careers");
  return NextResponse.json(data);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const { error } = await supabase.from("jobs").delete().eq("id", id);
  if (error) return serverError(error);
  revalidatePath("/careers");
  return NextResponse.json({ ok: true });
}
