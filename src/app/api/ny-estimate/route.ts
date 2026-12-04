import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail, sendFailure } from "@/lib/email";
import { clientIp, escapeHtml, forbidden, isValidUsPhone, NAME_RE, rateLimit, sameOrigin, tooMany, verifyRecaptcha } from "@/lib/security";
import { NY_COUNTIES } from "@/data/newYork";

const NYC = /\b(manhattan|brooklyn|queens|bronx|staten island|new york,? ny 100\d\d)\b/i;

const schema = z
  .object({
    name: z.string().trim().min(2).max(80).regex(NAME_RE, "Enter your name using letters only"),
    contactMethod: z.enum(["phone", "email"]),
    phone: z.string().trim().max(20).optional(),
    email: z.string().trim().max(120).optional(),
    location: z.string().trim().min(3).max(120), // town, state and ZIP
    county: z.enum(["Westchester", "Rockland", "Nassau", "Suffolk", "Orange", "Unsure"], { message: "Choose Westchester, Rockland, Orange, Nassau or Suffolk county (or Not sure)" }).refine((c) => c === "Unsure" || (NY_COUNTIES as readonly string[]).includes(c)),
    propertyType: z.enum(["Home", "Commercial", "Other"]),
    description: z.string().trim().min(5).max(2000),
    report: z.enum(["Yes", "No", "Unsure", ""]).optional(),
    timing: z.string().trim().max(80).optional(),
    recaptchaToken: z.string().max(4000).optional(),
    website: z.string().max(0).optional(), // honeypot
  })
  .superRefine((v, ctx) => {
    // Only the chosen contact method is required.
    if (v.contactMethod === "phone" && !isValidUsPhone(v.phone)) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Enter a valid phone number" });
    }
    if (v.contactMethod === "email" && !(v.email && z.string().email().safeParse(v.email).success)) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email address" });
    }
  });

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return forbidden();
  const ip = clientIp(req);
  const rl = rateLimit(`ny:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue?.path[0] === "website") return NextResponse.json({ ok: true }); // bot: fake success
    return NextResponse.json({ ok: false, error: issue?.message && issue.message !== "Invalid input" ? issue.message : "Please check the form and try again." }, { status: 400 });
  }
  const body = parsed.data;

  // NYC is outside the service area; tell the visitor instead of silently dropping it.
  if (NYC.test(body.location)) {
    return NextResponse.json({ ok: false, outOfArea: true, error: "We don't serve the five NYC boroughs. Our New York service area is Westchester, Rockland, Orange, Nassau and Suffolk counties." }, { status: 422 });
  }
  if (!(await verifyRecaptcha(body.recaptchaToken, ip))) {
    return NextResponse.json({ ok: false, error: "Failed verification" }, { status: 400 });
  }

  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "noreply@truestarcontracting.com";
  const toEmail = process.env.NY_CONTACT_TO_EMAIL ?? process.env.CONTACT_TO_EMAIL ?? "info@truestarcontracting.com";

  const e = Object.fromEntries(Object.entries(body).map(([k, v]) => [k, escapeHtml(v ?? "")])) as Record<string, string>;
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "America/New_York" });
  const reviewNote = body.county === "Unsure" ? "<p><strong>County unsure:</strong> check the location before scheduling.</p>" : "";
  const contact = body.contactMethod === "phone" ? e.phone : e.email;

  const html = `
    <h2>New York asbestos inquiry</h2>
    ${reviewNote}
    <table cellpadding="8" border="1" style="border-collapse:collapse">
      <tr><th>Name</th><td>${e.name}</td></tr>
      <tr><th>Preferred contact</th><td>${e.contactMethod}: ${contact}</td></tr>
      <tr><th>Location</th><td>${e.location}</td></tr>
      <tr><th>County</th><td>${e.county}</td></tr>
      <tr><th>Property type</th><td>${e.propertyType}</td></tr>
      <tr><th>Project</th><td>${e.description}</td></tr>
      <tr><th>Existing report</th><td>${e.report || "—"}</td></tr>
      <tr><th>Timing</th><td>${e.timing || "—"}</td></tr>
      <tr><th>Submitted</th><td>${timestamp} ET</td></tr>
    </table>`;
  const text = [
    "New York asbestos inquiry",
    `Name: ${body.name}`,
    `Preferred contact: ${body.contactMethod}: ${body.contactMethod === "phone" ? body.phone : body.email}`,
    `Location: ${body.location}`,
    `County: ${body.county}`,
    `Property type: ${body.propertyType}`,
    `Project: ${body.description}`,
    `Existing report: ${body.report || "—"}`,
    `Timing: ${body.timing || "—"}`,
    `Submitted: ${timestamp} ET`,
  ].join("\n");

  const sent = await sendEmail({
      from: fromEmail,
      to: [toEmail],
      ...(body.contactMethod === "email" && body.email ? { replyTo: body.email } : {}),
      subject: `NY asbestos inquiry: ${body.county} — ${body.location}`.slice(0, 150),
      html,
      text,
  }, "ny-estimate");
  if (!sent.ok) {
    const f = sendFailure(sent);
    return NextResponse.json({ ok: false, error: f.error }, { status: f.status });
  }
  return NextResponse.json({ ok: true });
}
