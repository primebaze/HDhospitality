import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

const DATA_FILE = path.join(process.cwd(), "src/data/applications.json");
const UPLOAD_DIR = path.join(process.cwd(), "uploads/cvs");

function readApps() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeApps(data: unknown[]) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Update status or notes
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const apps = readApps();
  const idx  = apps.findIndex((a: { id: string }) => a.id === id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const allowed = ["status", "notes", "interviewDate", "interviewTime", "interviewLocation"];
  for (const key of allowed) {
    if (key in body) apps[idx][key] = String(body[key]).slice(0, 1000);
  }
  writeApps(apps);
  return NextResponse.json(apps[idx]);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apps = readApps();
  const target = apps.find((a: { id: string }) => a.id === id);
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (target.cvFile) {
    const filePath = path.join(UPLOAD_DIR, target.cvFile);
    if (path.resolve(filePath).startsWith(path.resolve(UPLOAD_DIR)) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  writeApps(apps.filter((a: { id: string }) => a.id !== id));
  return NextResponse.json({ success: true });
}
