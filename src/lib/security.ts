import { NextRequest, NextResponse } from "next/server";
import type { ZodError } from "zod";
import { fieldErrorsOf } from "@/lib/validation";

/** Escape anything user-supplied before it goes into an HTML email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** First address in x-forwarded-for is the real client on Vercel. */
export function clientIp(req: NextRequest): string {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

/* In-memory sliding-window rate limit per server instance. Stops bursts and casual bots;
 * for hard global limits add a Vercel Firewall rate-limit rule. */
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return { ok: true, retryAfter: 0 };
}

export function tooMany(retryAfter: number) {
  return NextResponse.json(
    { ok: false, error: "Too many requests. Please call us instead." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

/** CSRF: form posts must come from our own pages. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function forbidden() {
  return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
}

export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a), bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

/** Google reCAPTCHA v3 check. Skipped when no secret is configured, so the form keeps
 *  working before the keys are added in Vercel. */
export async function verifyRecaptcha(token: string | undefined, ip: string, minScore = 0.5): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const r = await res.json();
    return r.success === true && typeof r.score === "number" && r.score >= minScore;
  } catch {
    return false;
  }
}

/** Field rules live in ./validation so the browser and the server share them. */
export { NAME_RE, isValidUsPhone, normalizeUsPhone } from "@/lib/validation";

/** Request body as an object, or null when it isn't valid JSON. */
export async function readJsonBody(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Spam trap: bots fill the hidden "website" field. They get a normal-looking success so they
 *  don't retry, but nothing is sent and the browser never counts it as a lead. */
export function honeypotTripped(body: Record<string, unknown> | null): boolean {
  return typeof body?.website === "string" && body.website.trim() !== "";
}

/** 400 with one message per invalid field, so forms can show the error beside the input. */
export function invalidForm(error: ZodError) {
  return NextResponse.json(
    { ok: false, error: "Please check the highlighted fields.", fieldErrors: fieldErrorsOf(error) },
    { status: 400 }
  );
}
