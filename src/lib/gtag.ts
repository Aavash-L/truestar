/** True only after the visitor pressed "Accept" in the cookie bar (see CookieConsent). */
export function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem("ts-consent") === "granted";
  } catch {
    return false;
  }
}

/** Sends a GA4 event when analytics is configured and the visitor has accepted analytics.
 *  Event names and form ids only, never personal details. */
export function trackEvent(eventName: string, params?: Record<string, string>) {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  // window.gtag is defined by the inline tag in layout.tsx (it queues until gtag.js loads);
  // when no GA tag is configured there is nothing to send to.
  if (typeof window.gtag === "function") window.gtag("event", eventName, params);
}

/**
 * Counts one genuine lead. Call it only after the server accepted the submission.
 * A filled honeypot means a bot got a fake success, so it is never counted.
 */
export function trackLead(formId: string, honeypotValue: string) {
  if (honeypotValue.trim() !== "") return;
  trackEvent("generate_lead", { form_id: formId });
}
