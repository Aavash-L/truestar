import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { clientIp, escapeHtml, forbidden, NAME_RE, PHONE_RE, rateLimit, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";

const ROUTE = "chat";
const schema = z.object({
  name: z.string().trim().min(2, "Name required").max(80).regex(NAME_RE),
  phone: z.string().trim().regex(PHONE_RE, "Valid phone required"),
  message: z.string().trim().min(1, "Message required").max(2000),
  consent: z.boolean(),
  pageUrl: z.string().max(300).optional(),
  website: z.string().max(0).optional(), // honeypot
});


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

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail = process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

  if (!apiKey) {
    return NextResponse.json({ ok: true });
  }

  const resend = new Resend(apiKey);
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

  try {
    await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Resend error — chat-lead]", err);
    return NextResponse.json({ ok: false, error: "Failed to send" }, { status: 500 });
  }
}
