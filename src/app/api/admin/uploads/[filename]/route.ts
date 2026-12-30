import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "@/lib/adminAuth";
import path from "path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { filename } = await params;
  const safe = path.basename(filename); // strip any directory traversal

  const { data, error } = await supabase.storage
    .from("cvs")
    .createSignedUrl(safe, 60);

  if (error || !data?.signedUrl) {
    return new NextResponse("Not found", { status: 404 });
  }

  // Fetch from Supabase and stream back — keeps the signed URL server-side
  const file = await fetch(data.signedUrl);
  const blob = await file.arrayBuffer();

  const ext = path.extname(safe).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".pdf":  "application/pdf",
    ".doc":  "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".jpg":  "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png":  "image/png",
  };

  return new NextResponse(blob, {
    headers: {
      "Content-Type":        mimeMap[ext] ?? "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safe}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control":       "no-store",
    },
  });
}
