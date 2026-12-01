import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { clientIp, escapeHtml, forbidden, NAME_RE, PHONE_RE, rateLimit, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";

const ROUTE = "contact";
const schema = z.object({
  name: z.string().trim().min(2).max(80).regex(NAME_RE),
  phone: z.string().trim().regex(PHONE_RE),
  email: z.string().trim().max(120).email(),
  service: z.string().min(1).max(60),
  town: z.string().trim().min(1).max(80),
  address: z.string().trim().max(200).optional(),
  message: z.string().trim().max(2000).optional(),
  recaptchaToken: z.string().max(4000).optional(),
  website: z.string().max(0).optional(), // honeypot: hidden field bots fill in
});


const serviceLabels: Record<string, string> = {
  demolition: "Demolition",
  "asbestos-removal": "Asbestos Removal & Abatement",
  "mold-remediation": "Mold Remediation",
  multiple: "Multiple Services",
  "not-sure": "Not Sure",
};

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  const ip = clientIp(req);
  const rl = rateLimit(`${ROUTE}:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  // Validate body
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const recaptchaPassed = await verifyRecaptcha(body.recaptchaToken, ip);
  if (!recaptchaPassed) {
    return NextResponse.json({ error: "Failed verification" }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail = process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

  if (!apiKey) {
    // In dev without env vars, log and return success
    return NextResponse.json({ success: true });
  }

  const resend = new Resend(apiKey);
  const service = serviceLabels[body.service] ?? body.service;
  const e = Object.fromEntries(Object.entries({ ...body, service }).map(([k, v]) => [k, escapeHtml(v)])) as Record<string, string>;
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });

  const subject = `New estimate request: ${body.name} — ${service} in ${body.town}`;

  const html = `
    <h2>New Estimate Request</h2>
    <table cellpadding="8" border="1" style="border-collapse:collapse">
      <tr><th>Name</th><td>${e.name}</td></tr>
      <tr><th>Phone</th><td>${e.phone}</td></tr>
      <tr><th>Email</th><td>${e.email}</td></tr>
      <tr><th>Service</th><td>${e.service}</td></tr>
      <tr><th>Town</th><td>${e.town}</td></tr>
      <tr><th>Address</th><td>${body.address ? e.address : "—"}</td></tr>
      <tr><th>Message</th><td>${body.message ? e.message : "—"}</td></tr>
      <tr><th>Submitted</th><td>${timestamp} ET</td></tr>
    </table>
  `;

  const text = [
    "New Estimate Request",
    "---",
    `Name: ${body.name}`,
    `Phone: ${body.phone}`,
    `Email: ${body.email}`,
    `Service: ${service}`,
    `Town: ${body.town}`,
    `Address: ${body.address ?? "—"}`,
    `Message: ${body.message ?? "—"}`,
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

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Resend error]", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
