import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const send = vi.fn();
vi.mock("resend", () => ({ Resend: vi.fn().mockImplementation(() => ({ emails: { send } })) }));

import { POST as quote } from "@/app/api/quote/route";
import { POST as contact } from "@/app/api/contact/route";
import { POST as chat } from "@/app/api/chat-lead/route";
import { POST as ny } from "@/app/api/ny-estimate/route";

let ip = 0;
function req(path: string, body: unknown) {
  ip += 1; // fresh IP per request so the per-IP rate limit never interferes
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers: { origin: "http://localhost", host: "localhost", "content-type": "application/json", "x-forwarded-for": `10.0.0.${ip}` },
    body: JSON.stringify(body),
  });
}
const sentText = () => send.mock.calls.at(-1)?.[0].text as string;

const quoteBody = { name: "Siobhán O’Connor", phone: "+1 908 402 0192", email: "s@example.com", address: "1 Main St, Kearny, NJ", category: "residential", serviceType: "Kitchen Demolition" };
const contactBody = { name: "O’Connor", phone: "+1 908 402 0192", email: "s@example.com", service: "demolition", town: "kearny" };
const chatBody = { name: "O’Connor", phone: "19084020192", message: "Need a quote", consent: true };
const nyBody = { name: "O’Connor", contactMethod: "phone", phone: "+1 914 555 0134", location: "White Plains, NY 10601", county: "Westchester", propertyType: "Home", description: "Floor tiles in basement" };

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  delete process.env.RECAPTCHA_SECRET_KEY;
  process.env.RESEND_API_KEY = "test-key";
  send.mockReset();
  send.mockResolvedValue({ data: { id: "msg_1" }, error: null });
});

describe.each([
  ["quote", quote, "/api/quote", quoteBody, "(908) 402-0192"],
  ["contact", contact, "/api/contact", contactBody, "(908) 402-0192"],
  ["chat", chat, "/api/chat-lead", chatBody, "(908) 402-0192"],
  ["ny", ny, "/api/ny-estimate", nyBody, "(914) 555-0134"],
] as const)("%s route", (_n, handler, path, body, expectedPhone) => {
  it("accepts a smart-apostrophe name and stores the full, normalized phone", async () => {
    const res = await handler(req(path, body));
    expect(res.status).toBe(200);
    expect((await res.json()).ok).toBe(true);
    expect(sentText()).toContain(expectedPhone);
    expect(sentText()).toContain("O’Connor");
  });
  it("returns per-field errors for an invalid phone", async () => {
    const res = await handler(req(path, { ...body, phone: "908 402 0192 5" }));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.fieldErrors.phone).toMatch(/valid US phone/);
    expect(send).not.toHaveBeenCalled();
  });
  it("returns a name field error with a useful message", async () => {
    const res = await handler(req(path, { ...body, name: "Bob123" }));
    expect(res.status).toBe(400);
    expect((await res.json()).fieldErrors.name).toMatch(/letters/);
  });
  it("gives bots a fake success without sending anything", async () => {
    const res = await handler(req(path, { ...body, website: "http://spam.example" }));
    expect(res.status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });
  it("reports 502 when the email provider rejects the message", async () => {
    send.mockResolvedValue({ data: null, error: { name: "validation_error" } });
    const res = await handler(req(path, body));
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });
  it("reports 502 when the email provider is unreachable", async () => {
    send.mockRejectedValue(new Error("timeout"));
    expect((await handler(req(path, body))).status).toBe(502);
  });
  it("reports 503 when email isn't configured", async () => {
    delete process.env.RESEND_API_KEY;
    expect((await handler(req(path, body))).status).toBe(503);
  });
});
