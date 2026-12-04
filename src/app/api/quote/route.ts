import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, sendFailure } from "@/lib/email";
import { clientIp, escapeHtml, forbidden, honeypotTripped, invalidForm, rateLimit, readJsonBody, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";
import { emailField, nameField, phoneFieldNormalized } from "@/lib/validation";

const ROUTE = "quote";
const schema = z.object({
  name: nameField,
  phone: phoneFieldNormalized,
  email: emailField,
  address: z.string().trim().min(5, "Enter the property address.").max(200, "Keep the address under 200 characters."),
  category: z.enum(["residential", "commercial", "specialty", "other"], { message: "Choose a service category." }),
  serviceType: z.string().trim().min(1, "Choose or describe the service you need.").max(80, "Keep this under 80 characters."),
  notes: z.string().trim().max(2000, "Keep notes under 2,000 characters.").optional(),
  recaptchaToken: z.string().max(4000).optional(),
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

  const raw = await readJsonBody(req);
  if (honeypotTripped(raw)) return NextResponse.json({ ok: true });
  const parsed = schema.safeParse(raw ?? {});
  if (!parsed.success) return invalidForm(parsed.error);
  const body = parsed.data;

  if (!(await verifyRecaptcha(body.recaptchaToken, ip))) {
    return NextResponse.json({ ok: false, error: "Failed verification" }, { status: 400 });
  }

  const fromEmail =
    process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail =
    process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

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

  const sent = await sendEmail({
      from: fromEmail,
      to: [toEmail],
      replyTo: body.email,
      subject,
      html,
      text,
  }, "quote");
  if (!sent.ok) {
    const f = sendFailure(sent);
    return NextResponse.json({ ok: false, error: f.error }, { status: f.status });
  }
  return NextResponse.json({ ok: true });
}
