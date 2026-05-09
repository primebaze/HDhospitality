import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

const UPLOAD_DIR = path.join(process.cwd(), "uploads/cvs");

// Simple token — match the admin password used client-side
const ADMIN_TOKEN = process.env.ADMIN_PASSWORD ?? "hdrg2024";

const MIME_MAP: Record<string, string> = {
  ".pdf":  "application/pdf",
  ".doc":  "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png":  "image/png",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  // Auth check via query param ?token=
  const token = req.nextUrl.searchParams.get("token");
  if (token !== ADMIN_TOKEN) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { filename } = await params;

  // Path traversal guard — strip any directory components
  const safe = path.basename(filename);
  const filePath = path.join(UPLOAD_DIR, safe);
  const resolved = path.resolve(filePath);

  if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  if (!fs.existsSync(filePath)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ext = path.extname(safe).toLowerCase();
  const contentType = MIME_MAP[ext] ?? "application/octet-stream";
  const buf = fs.readFileSync(filePath);

  return new NextResponse(buf, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${safe}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
