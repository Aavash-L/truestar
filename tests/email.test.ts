import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("resend", () => ({ Resend: vi.fn().mockImplementation(() => ({ emails: { send } })) }));

import { sendEmail, sendFailure } from "@/lib/email";

const msg = { from: "a@x.com", to: ["b@x.com"], subject: "s", html: "<p>h</p>", text: "t" };

describe("sendEmail", () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    process.env.RESEND_API_KEY = "test-key";
    send.mockReset();
  });
  afterEach(() => errorSpy.mockRestore()); // restore only the console spy; the Resend mock must stay

  it("is ok only when the provider returns a message id", async () => {
    send.mockResolvedValue({ data: { id: "msg_1" }, error: null });
    expect(await sendEmail(msg, "t")).toEqual({ ok: true });
  });
  it("reports not_configured without calling the provider when the key is missing", async () => {
    delete process.env.RESEND_API_KEY;
    expect(await sendEmail(msg, "t")).toEqual({ ok: false, reason: "not_configured" });
    expect(send).not.toHaveBeenCalled();
  });
  it("reports rejected when the provider returns an error", async () => {
    send.mockResolvedValue({ data: null, error: { name: "validation_error", message: "bad from" } });
    expect(await sendEmail(msg, "t")).toEqual({ ok: false, reason: "rejected" });
  });
  it("reports rejected when no message id comes back", async () => {
    send.mockResolvedValue({ data: {}, error: null });
    expect(await sendEmail(msg, "t")).toEqual({ ok: false, reason: "rejected" });
  });
  it("reports unreachable when the request throws", async () => {
    send.mockRejectedValue(new Error("ECONNRESET"));
    expect(await sendEmail(msg, "t")).toEqual({ ok: false, reason: "unreachable" });
  });
  it("maps failures to visitor-facing statuses", () => {
    expect(sendFailure({ ok: false, reason: "not_configured" }).status).toBe(503);
    expect(sendFailure({ ok: false, reason: "rejected" }).status).toBe(502);
    expect(sendFailure({ ok: false, reason: "unreachable" }).status).toBe(502);
  });
});
