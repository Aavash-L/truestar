import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, sendFailure } from "@/lib/email";
import { clientIp, escapeHtml, forbidden, honeypotTripped, invalidForm, rateLimit, readJsonBody, sameOrigin, tooMany } from "@/lib/security";
import { nameField, phoneFieldNormalized } from "@/lib/validation";

const ROUTE = "chat";
const schema = z.object({
  name: nameField,
  phone: phoneFieldNormalized,
  message: z.string().trim().min(1, "Tell us what you need help with.").max(2000, "Keep your message under 2,000 characters."),
  consent: z.boolean(),
  pageUrl: z.string().max(300).optional(),
});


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

  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail = process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

  const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });
  const ua = (req.headers.get("user-agent") ?? "unknown").slice(0, 120);
  const subject = `Chat widget lead: ${body.name} — ${body.phone}`;

  const html = `
    <h2>Chat Widget Lead</h2>
    <table cellpadding="8" border="1" style="border-collapse:collapse">
      <tr><th>Name</th><td>${escapeHtml(body.name)}</td></tr>
      <tr><th>Phone</th><td>${escapeHtml(body.phone)}</td></tr>
      <tr><th>Message</th><td>${escapeHtml(body.message)}</td></tr>
      <tr><th>Page URL</th><td>${body.pageUrl ? escapeHtml(body.pageUrl) : "—"}</td></tr>
      <tr><th>Submitted</th><td>${timestamp} ET</td></tr>
      <tr><th>User Agent</th><td>${escapeHtml(ua)}</td></tr>
    </table>
  `;

  const text = [
    "Chat Widget Lead",
    "---",
    `Name: ${body.name}`,
    `Phone: ${body.phone}`,
    `Message: ${body.message}`,
    `Page URL: ${body.pageUrl ?? "—"}`,
    `Submitted: ${timestamp} ET`,
    `User Agent: ${ua}`,
  ].join("\n");

  const sent = await sendEmail({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text,
  }, "chat-lead");
  if (!sent.ok) {
    const f = sendFailure(sent);
    return NextResponse.json({ ok: false, error: f.error }, { status: f.status });
  }
  return NextResponse.json({ ok: true });
}
