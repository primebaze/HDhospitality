import { NextRequest, NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  const email = await getAdminEmail(req);
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ email });
}
