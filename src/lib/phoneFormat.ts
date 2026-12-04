/**
 * As-you-type US phone formatting. Never drops a digit: a leading country code 1 is shown as
 * "+1 " (US area codes can't start with 1, so it is never part of the number), and any digits
 * beyond ten stay visible after the number so validation can flag them.
 *
 * With `showCountryCode: false` (fields that already display a fixed "+1" label) the leading
 * country code 1 is omitted from the text instead.
 *
 *   formatPhone("+1 908 402 0192") → "+1 (908) 402-0192"
 *   formatPhone("9084020192")      → "(908) 402-0192"
 */
export function formatPhone(value: string, { showCountryCode = true }: { showCountryCode?: boolean } = {}): string {
  let digits = value.replace(/\D/g, "");
  if (!digits) return "";
  let prefix = "";
  if (digits.startsWith("1")) {
    digits = digits.slice(1);
    if (showCountryCode) prefix = digits ? "+1 " : "+1";
  }
  if (!digits) return prefix;
  const main = digits.slice(0, 10);
  const extra = digits.slice(10);
  let out: string;
  if (main.length <= 3) out = `(${main}`;
  else if (main.length <= 6) out = `(${main.slice(0, 3)}) ${main.slice(3)}`;
  else out = `(${main.slice(0, 3)}) ${main.slice(3, 6)}-${main.slice(6)}`;
  return prefix + out + (extra ? ` ${extra}` : "");
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmaill.com": "gmail.com",
  "yahooo.com": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "outloook.com": "outlook.com",
  "outlookk.com": "outlook.com",
  "iclod.com": "icloud.com",
  "icoud.com": "icloud.com",
};

export function suggestEmail(email: string): string | null {
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1) return null;
  const domain = email.slice(atIdx + 1).toLowerCase();
  const fix = DOMAIN_TYPOS[domain];
  if (!fix) return null;
  return email.slice(0, atIdx + 1) + fix;
}
