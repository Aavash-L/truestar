import { Resend } from "resend";

type Message = { from: string; to: string[]; subject: string; html: string; text: string; replyTo?: string };
export type SendResult = { ok: true } | { ok: false; reason: "not_configured" | "rejected" | "unreachable" };

/**
 * Sends one email through Resend. Returns ok only when Resend has accepted the message
 * (it returned a message id). Forms must never tell a visitor "sent" on anything else.
 */
export async function sendEmail(msg: Message, tag: string): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error(`[${tag}] RESEND_API_KEY is not set; message not sent`);
    return { ok: false, reason: "not_configured" };
  }
  try {
    const { data, error } = await new Resend(apiKey).emails.send(msg);
    if (error || !data?.id) {
      console.error(`[${tag}] provider rejected the message:`, error?.name ?? "no message id");
      return { ok: false, reason: "rejected" };
    }
    return { ok: true };
  } catch {
    console.error(`[${tag}] provider request failed`);
    return { ok: false, reason: "unreachable" };
  }
}

/** The visitor-facing message and HTTP status for a failed send. */
export function sendFailure(r: Exclude<SendResult, { ok: true }>) {
  return r.reason === "not_configured"
    ? { error: "Our online form is temporarily unavailable", status: 503 }
    : { error: "We couldn't send your request", status: 502 };
}
