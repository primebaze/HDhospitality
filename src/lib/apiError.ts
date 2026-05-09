import { NextResponse } from "next/server";

export function serverError(err?: unknown): NextResponse {
  // Log the real error server-side, return a generic message to the client
  if (err) console.error(err);
  return NextResponse.json({ error: "An error occurred. Please try again." }, { status: 500 });
}
