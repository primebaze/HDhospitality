import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const DATA_FILE = path.join(process.cwd(), "src/data/applications.json");
const UPLOAD_DIR = path.join(process.cwd(), "uploads/cvs");

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"]);

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

// Magic bytes signatures
const MAGIC: Array<{ mime: string; bytes: number[]; offset?: number }> = [
  { mime: "application/pdf",  bytes: [0x25, 0x50, 0x44, 0x46] },         // %PDF
  { mime: "image/png",        bytes: [0x89, 0x50, 0x4e, 0x47] },         // PNG
  { mime: "image/jpeg",       bytes: [0xff, 0xd8, 0xff] },               // JPEG
  { mime: "application/msword", bytes: [0xd0, 0xcf, 0x11, 0xe0] },       // DOC (OLE)
  { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                              bytes: [0x50, 0x4b, 0x03, 0x04] },         // DOCX (ZIP)
];

function checkMagicBytes(buf: Buffer): string | null {
  for (const sig of MAGIC) {
    const offset = sig.offset ?? 0;
    if (buf.length < offset + sig.bytes.length) continue;
    if (sig.bytes.every((b, i) => buf[offset + i] === b)) return sig.mime;
  }
  return null;
}

function sanitizeFilename(original: string): string {
  const ext = path.extname(original).toLowerCase();
  // Generate a random name — never trust user-supplied filename
  return `${Date.now()}-${randomUUID()}${ext}`;
}

function readApps() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeApps(data: unknown[]) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  return NextResponse.json(readApps());
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    // ── Text fields ──────────────────────────────────────────────────────────
    const name     = String(formData.get("name")     ?? "").trim().slice(0, 200);
    const email    = String(formData.get("email")    ?? "").trim().slice(0, 200);
    const phone    = String(formData.get("phone")    ?? "").trim().slice(0, 50);
    const address  = String(formData.get("address")  ?? "").trim().slice(0, 500);
    const city     = String(formData.get("city")     ?? "").trim().slice(0, 200);
    const linkedin = String(formData.get("linkedin") ?? "").trim().slice(0, 300);
    const cover    = String(formData.get("cover")    ?? "").trim().slice(0, 5000);
    const jobId    = String(formData.get("jobId")    ?? "").trim().slice(0, 100);
    const jobTitle = String(formData.get("jobTitle") ?? "").trim().slice(0, 200);

    if (!name || !email || !jobId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Basic email sanity check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // ── File validation ──────────────────────────────────────────────────────
    const file = formData.get("cv") as File | null;
    let savedFilename: string | null = null;

    if (file && file.size > 0) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
      }

      // Extension check
      const ext = path.extname(file.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
      }

      // MIME type check (client-reported)
      if (!ALLOWED_MIMES.has(file.type)) {
        return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
      }

      // Magic bytes check (server-side, cannot be spoofed)
      const arrayBuf = await file.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      const detectedMime = checkMagicBytes(buf);
      if (!detectedMime || !ALLOWED_MIMES.has(detectedMime)) {
        return NextResponse.json({ error: "File content does not match allowed types" }, { status: 400 });
      }

      // Ensure detected MIME matches declared extension category
      const extMimeMap: Record<string, string[]> = {
        ".pdf":  ["application/pdf"],
        ".doc":  ["application/msword"],
        ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
        ".jpg":  ["image/jpeg"],
        ".jpeg": ["image/jpeg"],
        ".png":  ["image/png"],
      };
      if (!extMimeMap[ext]?.includes(detectedMime)) {
        return NextResponse.json({ error: "File extension does not match file content" }, { status: 400 });
      }

      // Save with sanitized random filename
      if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      savedFilename = sanitizeFilename(file.name);
      const dest = path.join(UPLOAD_DIR, savedFilename);

      // Path traversal guard
      const resolved = path.resolve(dest);
      if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) {
        return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
      }

      fs.writeFileSync(dest, buf);
    }

    // ── Persist application ──────────────────────────────────────────────────
    const apps = readApps();
    const newApp = {
      id: randomUUID(),
      jobId,
      jobTitle,
      name,
      email,
      phone,
      address,
      city,
      linkedin,
      cover,
      cvFile: savedFilename,
      submittedAt: new Date().toISOString(),
    };
    apps.push(newApp);
    writeApps(apps);

    return NextResponse.json({ success: true, id: newApp.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
