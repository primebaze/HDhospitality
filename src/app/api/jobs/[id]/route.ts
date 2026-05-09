import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import type { Job } from "../route";

const FILE = path.join(process.cwd(), "src/data/jobs.json");
function read(): Job[] { return JSON.parse(fs.readFileSync(FILE, "utf-8")); }
function write(data: Job[]) { fs.writeFileSync(FILE, JSON.stringify(data, null, 2)); }

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const jobs = read();
  const idx = jobs.findIndex(j => j.id === id);
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
  jobs[idx] = { ...jobs[idx], ...body, id };
  write(jobs);
  return NextResponse.json(jobs[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobs = read().filter(j => j.id !== id);
  write(jobs);
  return NextResponse.json({ ok: true });
}
