import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const allowed: Record<string, string> = {
    status:            "status",
    notes:             "notes",
    interviewDate:     "interview_date",
    interviewTime:     "interview_time",
    interviewLocation: "interview_location",
  };

  const update: Record<string, string> = {};
  for (const [clientKey, dbKey] of Object.entries(allowed)) {
    if (clientKey in body) update[dbKey] = String(body[clientKey]).slice(0, 1000);
  }

  const { data, error } = await supabase
    .from("applications")
    .update(update)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Fetch cv_file path before deleting the row
  const { data: app } = await supabase
    .from("applications")
    .select("cv_file")
    .eq("id", id)
    .single();

  if (app?.cv_file) {
    await supabase.storage.from("cvs").remove([app.cv_file]);
  }

  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
