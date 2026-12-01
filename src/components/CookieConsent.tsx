"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/** Small consent bar. Analytics stays off (Google Consent Mode) until "Accept". */
export function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem("ts-consent")) setShow(true); } catch { /* storage blocked: stay hidden, analytics stays denied */ }
  }, []);
  const choose = (value: "granted" | "denied") => {
    try { localStorage.setItem("ts-consent", value); } catch {}
    window.gtag?.("consent", "update", { analytics_storage: value });
    setShow(false);
  };
  if (!show) return null;
  return (
    <div role="region" aria-label="Cookie choices" className="fixed inset-x-3 bottom-24 z-[60] mx-auto max-w-lg rounded-2xl border border-white/10 bg-[var(--ink)]/95 p-4 text-sm text-white shadow-2xl backdrop-blur md:bottom-6 md:left-6 md:right-auto">
      <p className="text-white/80">
        We use analytics cookies to see which pages help people find us. No ads, no selling data.{" "}
        <Link href="/privacy" className="underline text-white">Privacy policy</Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => choose("granted")} className="min-h-11 flex-1 rounded-full bg-[var(--brand-red)] px-4 font-bold hover:bg-red-700">Accept</button>
        <button onClick={() => choose("denied")} className="min-h-11 flex-1 rounded-full border border-white/25 px-4 font-bold hover:bg-white/10">Decline</button>
      </div>
    </div>
  );
}
