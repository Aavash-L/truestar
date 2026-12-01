/** Google requires this text when the reCAPTCHA badge is hidden. */
export function RecaptchaNotice() {
  if (!process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) return null;
  return (
    <p className="text-[11px] leading-snug text-[var(--muted)]">
      Protected by reCAPTCHA. Google&apos;s{" "}
      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline">Privacy Policy</a> and{" "}
      <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline">Terms of Service</a> apply.
    </p>
  );
}
