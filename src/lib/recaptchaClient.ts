/** Gets a reCAPTCHA v3 token when the site key is configured; otherwise undefined. */
export async function getRecaptchaToken(action = "submit"): Promise<string | undefined> {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey || typeof window === "undefined" || !window.grecaptcha) return undefined;
  return new Promise<string>((resolve, reject) => {
    window.grecaptcha.ready(() => {
      window.grecaptcha.execute(siteKey, { action }).then(resolve, reject);
    });
  });
}
