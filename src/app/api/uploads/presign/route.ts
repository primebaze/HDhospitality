import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "@/lib/supabase";
import { rateLimit, getIp } from "@/lib/rateLimit";
import { serverError } from "@/lib/apiError";

const ALLOWED = new Set([".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"]);

export async function POST(req: NextRequest) {
  if (!rateLimit(`presign:${getIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let ext: string;
  try {
    ({ ext } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const safeExt = (ext ?? "").toLowerCase();
  if (!ALLOWED.has(safeExt)) {
    return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
  }

  const storagePath = `${Date.now()}-${randomUUID()}${safeExt}`;

  const { data, error } = await supabase.storage
    .from("cvs")
    .createSignedUploadUrl(storagePath);

  if (error || !data?.signedUrl) return serverError(error);

  return NextResponse.json({ signedUrl: data.signedUrl, path: storagePath });
}
