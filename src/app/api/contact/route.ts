import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, sendFailure } from "@/lib/email";
import { clientIp, escapeHtml, forbidden, honeypotTripped, invalidForm, rateLimit, readJsonBody, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";
import { emailField, nameField, phoneFieldNormalized } from "@/lib/validation";

const ROUTE = "contact";
const schema = z.object({
  name: nameField,
  phone: phoneFieldNormalized,
  email: emailField,
  service: z.string().min(1, "Please select a service.").max(60),
  town: z.string().trim().min(1, "Please select your town.").max(80),
  address: z.string().trim().max(200, "Keep the address under 200 characters.").optional(),
  message: z.string().trim().max(2000, "Keep your message under 2,000 characters.").optional(),
  recaptchaToken: z.string().max(4000).optional(),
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

  const raw = await readJsonBody(req);
  if (honeypotTripped(raw)) return NextResponse.json({ ok: true, success: true });
  const parsed = schema.safeParse(raw ?? {});
  if (!parsed.success) return invalidForm(parsed.error);
  const body = parsed.data;

  const recaptchaPassed = await verifyRecaptcha(body.recaptchaToken, ip);
  if (!recaptchaPassed) {
    return NextResponse.json({ ok: false, error: "Failed verification" }, { status: 400 });
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail = process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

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

  const sent = await sendEmail({
      from: fromEmail,
      to: [toEmail],
      replyTo: body.email,
      subject,
      html,
      text,
  }, "contact");
  if (!sent.ok) {
    const f = sendFailure(sent);
    return NextResponse.json({ ok: false, success: false, error: f.error }, { status: f.status });
  }
  return NextResponse.json({ ok: true, success: true });
}
