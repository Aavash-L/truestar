import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { clientIp, escapeHtml, forbidden, NAME_RE, PHONE_RE, rateLimit, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";

const ROUTE = "quote";
const schema = z.object({
  name: z.string().trim().min(2).max(80).regex(NAME_RE),
  phone: z.string().trim().regex(PHONE_RE),
  email: z.string().trim().max(120).email(),
  address: z.string().trim().min(5).max(200),
  category: z.enum(["residential", "commercial", "specialty", "other"]),
  serviceType: z.string().min(1).max(80),
  notes: z.string().trim().max(2000).optional(),
  recaptchaToken: z.string().max(4000).optional(),
  website: z.string().max(0).optional(), // honeypot
});


function extractTown(address: string): string {
  const parts = address.split(",");
  if (parts.length >= 2) return parts[parts.length - 2].trim();
  return "address pending";
}

const CATEGORY_LABELS: Record<string, string> = {
  residential: "Residential",
  commercial: "Commercial",
  specialty: "Specialty (Asbestos & Mold)",
  other: "Other",
};

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  const ip = clientIp(req);
  const rl = rateLimit(`${ROUTE}:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid form data" }, { status: 400 });
  }

  if (!(await verifyRecaptcha(body.recaptchaToken, ip))) {
    return NextResponse.json({ ok: false, error: "Failed verification" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail =
    process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

  if (!apiKey) {
    return NextResponse.json({ ok: true });
  }

  const resend = new Resend(apiKey);
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });
  const town = extractTown(body.address);
  const categoryLabel = CATEGORY_LABELS[body.category] ?? body.category;
  const e = Object.fromEntries(Object.entries({ ...body, categoryLabel }).map(([k, v]) => [k, escapeHtml(v)])) as Record<string, string>;
  const subject = `New quote request: ${body.name} — ${body.serviceType} in ${town}`;

  const html = `
    <h2>New Quote Request</h2>
    <table cellpadding="8" border="1" style="border-collapse:collapse">
      <tr><th>Name</th><td>${e.name}</td></tr>
      <tr><th>Phone</th><td>${e.phone}</td></tr>
      <tr><th>Email</th><td>${e.email}</td></tr>
      <tr><th>Address</th><td>${e.address}</td></tr>
      <tr><th>Category</th><td>${e.categoryLabel}</td></tr>
      <tr><th>Service Type</th><td>${e.serviceType}</td></tr>
      <tr><th>Notes</th><td>${body.notes ? e.notes : "—"}</td></tr>
      <tr><th>Submitted</th><td>${timestamp} ET</td></tr>
    </table>
  `;

  const text = [
    "New Quote Request",
    "---",
    `Name: ${body.name}`,
    `Phone: ${body.phone}`,
    `Email: ${body.email}`,
    `Address: ${body.address}`,
    `Category: ${categoryLabel}`,
    `Service Type: ${body.serviceType}`,
    `Notes: ${body.notes ?? "—"}`,
    `Submitted: ${timestamp} ET`,
  ].join("\n");

  try {
    await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: body.email,
      subject,
      html,
      text,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Resend error — quote]", err);
    return NextResponse.json({ ok: false, error: "Failed to send" }, { status: 500 });
  }
}
