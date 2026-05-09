import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import path from "path";

const ADMIN_TOKEN = process.env.ADMIN_PASSWORD ?? "hdrg2024";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const token = req.nextUrl.searchParams.get("token");
  if (token !== ADMIN_TOKEN) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { filename } = await params;
  // Strip any directory traversal attempts
  const safe = path.basename(filename);

  // Generate a short-lived signed URL (60 seconds — admin downloads only)
  const { data, error } = await supabase.storage
    .from("cvs")
    .createSignedUrl(safe, 60);

  if (error || !data?.signedUrl) {
    return new NextResponse("Not found", { status: 404 });
  }

  // Redirect to the signed URL — Supabase CDN serves the file directly
  return NextResponse.redirect(data.signedUrl);
}
