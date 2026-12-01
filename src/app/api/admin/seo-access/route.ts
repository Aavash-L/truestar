import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit, tooMany } from "@/lib/security";
import { createAccessToken, keyMatches, SEO_COOKIE } from "@/lib/adminAccess";

/** Visit /api/admin/seo-access?key=YOUR_KEY once; sets a signed, httpOnly cookie for 24h. */
export async function GET(req: NextRequest) {
  const rl = rateLimit(`seo:${clientIp(req)}`, 5, 15 * 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);
  if (!keyMatches(req.nextUrl.searchParams.get("key"))) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  const res = NextResponse.redirect(new URL("/admin/seo-checklist", req.url));
  res.cookies.set(SEO_COOKIE, await createAccessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  res.headers.set("Cache-Control", "no-store");
  return res;
}
