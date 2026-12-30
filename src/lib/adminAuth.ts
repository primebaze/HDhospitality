import { createRemoteJWKSet, jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

// Sign-in is handled by Cloudflare Access, which sits in front of /admin and
// /api/admin and adds a signed token to every request it lets through. The site
// is also reachable without Cloudflare (on its vercel.app address), so the token
// is checked here on every request. Neither value below is secret.
const TEAM_DOMAIN = process.env.CF_ACCESS_TEAM_DOMAIN ?? "https://orange-brook-1b05.cloudflareaccess.com";
// The Access application's AUD tag
const AUD = process.env.CF_ACCESS_AUD ?? "b48e3be282d1a2bf011bd786e7d58629f0a85c4e0b5323fd88701c1bc5dcbe07";

const keys = createRemoteJWKSet(new URL(`${TEAM_DOMAIN}/cdn-cgi/access/certs`));

/** The signed-in person's email, or null. */
export async function getAdminEmail(req: NextRequest): Promise<string | null> {
  const token = req.headers.get("cf-access-jwt-assertion");
  if (!token || !TEAM_DOMAIN || !AUD) return null;
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: TEAM_DOMAIN, audience: AUD, algorithms: ["RS256"], requiredClaims: ["exp"],
    });
    return typeof payload.email === "string" && payload.email ? payload.email : null;
  } catch (err) {
    console.error("Admin sign-in rejected:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  if (!(await getAdminEmail(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // The browser sends the sign-in cookie by itself, so another website could try to
  // submit changes for a signed-in admin. It cannot add this header.
  if (req.method !== "GET" && req.headers.get("x-admin-request") !== "1") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null; // authorized
}
