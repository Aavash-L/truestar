import { timingSafeEqual } from "@/lib/security";

/** Signed access token for the SEO checklist. The key lives only in the SEO_ADMIN_KEY
 *  environment variable (never in this public repo); with no key set, nobody gets in. */
export const SEO_COOKIE = "seo_access";

async function sign(payload: string) {
  const secret = process.env.SEO_ADMIN_KEY ?? "";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`seo:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function keyMatches(candidate: string | null | undefined): boolean {
  const secret = process.env.SEO_ADMIN_KEY;
  return !!secret && !!candidate && timingSafeEqual(candidate, secret);
}

export async function createAccessToken(): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24;
  return `${exp}.${await sign(String(exp))}`;
}

export async function hasValidAccess(token: string | undefined): Promise<boolean> {
  if (!token || !process.env.SEO_ADMIN_KEY) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return timingSafeEqual(sig, await sign(exp));
}
