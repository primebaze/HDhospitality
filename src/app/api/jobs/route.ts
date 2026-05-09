import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const FILE = path.join(process.cwd(), "src/data/jobs.json");

function read() {
  return JSON.parse(fs.readFileSync(FILE, "utf-8")) as Job[];
}
function write(data: Job[]) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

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
  return NextResponse.json(read());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const jobs = read();
  const newJob: Job = {
    id: Date.now().toString(),
    title: body.title,
    department: body.department,
    location: body.location,
    type: body.type,
    description: body.description,
    active: body.active ?? true,
  };
  jobs.push(newJob);
  write(jobs);
  return NextResponse.json(newJob, { status: 201 });
}
