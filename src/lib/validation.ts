import { z } from "zod";

/**
 * Field rules shared by every form (browser) and every API route (server), so a value the
 * page accepts is never rejected later for a different reason. Safe to import on the client.
 */

// Letters (any language), spaces, periods, commas, hyphens and straight or curly apostrophes
// (O'Connor, O’Connor, D‘Amico, Hawaiʻi-style ʼ).
export const NAME_RE = /^[\p{L}\p{M}'’‘ʼ .,-]+$/u;
export const NAME_MESSAGE = "Use letters, spaces, apostrophes, hyphens or periods only.";

export const nameField = z
  .string()
  .trim()
  .min(2, "Enter your name (at least 2 letters).")
  .max(80, "Keep your name under 80 characters.")
  .regex(NAME_RE, NAME_MESSAGE);

export const PHONE_MESSAGE = "Enter a valid US phone number, including area code.";

/**
 * The 10-digit US number in `value`, or null. A single leading country code 1 (from "+1",
 * "1-908…" or autofill) is removed; any other extra digit makes the number invalid rather
 * than being dropped.
 */
export function normalizeUsPhone(value: string | undefined | null): string | null {
  if (!value || !/^[+()\-.\s\d]+$/.test(value)) return null;
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? d : null;
}

export function isValidUsPhone(value: string | undefined | null): boolean {
  return normalizeUsPhone(value) !== null;
}

/** "(908) 402-0192" from a 10-digit national number. */
export function displayUsPhone(d: string): string {
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Browser-side phone rule: same check as the server, value left as typed. */
export const phoneField = z.string().trim().max(25, PHONE_MESSAGE).refine(isValidUsPhone, PHONE_MESSAGE);

/** Server-side phone rule: validates, then stores one canonical format. */
export const phoneFieldNormalized = phoneField.transform((v) => displayUsPhone(normalizeUsPhone(v)!));

export const EMAIL_MESSAGE = "Enter an email address like name@example.com.";
export const emailField = z.string().trim().max(120, EMAIL_MESSAGE).pipe(z.email(EMAIL_MESSAGE));

/** First message per field, for showing next to inputs. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
