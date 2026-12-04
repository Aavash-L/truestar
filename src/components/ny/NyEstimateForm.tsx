"use client";
import { useRef, useState } from "react";
import { CheckCircle, ChevronDown, Phone } from "lucide-react";
import { Honeypot, readHoneypot } from "@/components/Honeypot";
import { RecaptchaNotice } from "@/components/RecaptchaNotice";
import { getRecaptchaToken } from "@/lib/recaptchaClient";
import { trackEvent } from "@/lib/gtag";
import { siteConfig } from "@/data/siteConfig";
import { newYork, NY_COUNTIES } from "@/data/newYork";

type Field = "name" | "phone" | "email" | "location" | "county" | "propertyType" | "description";
type Errors = Partial<Record<Field, string>>;
const ORDER: Field[] = ["name", "phone", "email", "location", "county", "propertyType", "description"];

// Same rule as the server: real US digits after stripping formatting.
function isValidUsPhone(value: string): boolean {
  if (!/^[+()\-.\s\d]+$/.test(value)) return false;
  let d = value.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  return d.length === 10 && /^[2-9]\d{2}[2-9]\d{6}$/.test(d);
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NYC_RE = /\b(manhattan|brooklyn|queens|bronx|staten island)\b/i;

const base = "w-full rounded-lg border bg-white px-3.5 py-3 text-[15px] text-[var(--ink)] outline-none transition focus:ring-2";
const ok = "border-[var(--line)] focus:border-[var(--ink)] focus:ring-[var(--brand-red)]/20";
const bad = "border-red-600 focus:border-red-600 focus:ring-red-600/25";
const labelCls = "mb-1.5 block text-sm font-semibold text-[var(--ink)]";

function validate(v: Record<string, string>, method: "phone" | "email"): Errors {
  const e: Errors = {};
  if (v.name.length < 2) e.name = "Enter your name.";
  if (method === "phone" && !isValidUsPhone(v.phone)) e.phone = "Enter a 10-digit phone number, including area code.";
  if (method === "email" && !EMAIL_RE.test(v.email)) e.email = "Enter an email address like name@example.com.";
  if (v.location.length < 3) e.location = "Enter the property's town and ZIP code.";
  else if (NYC_RE.test(v.location)) e.location = "We don't serve the five NYC boroughs. Our New York area is Westchester, Rockland, Orange, Nassau and Suffolk counties.";
  if (!v.county) e.county = "Choose the county, or pick “Not sure”.";
  if (!v.propertyType) e.propertyType = "Choose the property type.";
  if (v.description.length < 5) e.description = "Add a short description of the work.";
  return e;
}

/** The one NY estimate form. The #ny-estimate anchor lives on the wrapper, so links still land after success. */
export function NyEstimateForm() {
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const focusFirst = (errs: Errors) => {
    const first = ORDER.find((f) => errs[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget;
    const f = new FormData(form);
    const v = Object.fromEntries(["name", "phone", "email", "location", "county", "propertyType", "description", "report", "timing"].map((k) => [k, String(f.get(k) ?? "").trim()]));
    const errs = validate(v, method);
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirst(errs); return; }

    setStatus("sending");
    try {
      const recaptchaToken = await getRecaptchaToken("ny_estimate");
      const res = await fetch("/api/ny-estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: v.name, contactMethod: method,
          phone: method === "phone" ? v.phone : undefined, email: method === "email" ? v.email : undefined,
          location: v.location, county: v.county, propertyType: v.propertyType, description: v.description,
          report: v.report, timing: v.timing || undefined, recaptchaToken, website: readHoneypot(form),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        if (json.outOfArea) { const oe = { location: json.error as string }; setErrors(oe); setStatus("idle"); focusFirst(oe); return; }
        throw new Error(json.error || "We couldn't send your request.");
      }
      trackEvent("generate_lead"); // event name only, never personal details
      setStatus("done");
    } catch (err) {
      setStatus("idle"); // everything the visitor typed stays in place
      const msg = (err instanceof Error ? err.message : "We couldn't send your request.").replace(/[.!]?$/, ".");
      setFormError(`${msg} Please try again, or call ${siteConfig.phone.display}.`);
    }
  }

  const fieldProps = (name: Field) => ({
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `ny-${name}-err` : undefined,
    className: `${base} ${errors[name] ? bad : ok}`,
    onChange: () => errors[name] && setErrors((p) => ({ ...p, [name]: undefined })),
  });
  const errMsg = (name: Field) => errors[name] ? <p id={`ny-${name}-err`} className="mt-1.5 text-sm text-red-700">{errors[name]}</p> : null;

  return (
    <div
      id="ny-estimate"
      className="scroll-mt-28"
      onFocusCapture={() => { document.documentElement.dataset.formActive = "true"; }}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) delete document.documentElement.dataset.formActive; }}
    >
      {status === "done" ? (
        <div className="rounded-2xl border border-[var(--line)] bg-white p-6 text-center shadow-xl" role="status" tabIndex={-1}>
          <CheckCircle className="mx-auto mb-3 text-green-600" size={40} />
          <h2 className="font-display text-xl font-bold text-[var(--ink)]">Thanks, we received your project details.</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            We&apos;ll contact you using the details you provided{newYork.responseWindow ? ` within ${newYork.responseWindow}` : ""}. If it&apos;s easier, call {siteConfig.phone.display}.
          </p>
        </div>
      ) : (
        <form ref={formRef} onSubmit={onSubmit} noValidate className="relative space-y-3.5 rounded-2xl border border-[var(--line)] bg-white p-5 shadow-xl sm:p-6">
          <Honeypot />
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--ink)]">Request an asbestos estimate</h2>
            <p className="mt-0.5 text-sm text-[var(--muted)]">Fields marked * are required.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex h-8 items-center"><label htmlFor="ny-name" className="text-sm font-semibold text-[var(--ink)]">Your name *</label></div>
              <input id="ny-name" autoComplete="name" {...fieldProps("name")} />
              {errMsg("name")}
            </div>
            <div>
              <div className="mb-1.5 flex h-8 items-center justify-between gap-2">
                <label htmlFor={method === "phone" ? "ny-phone" : "ny-email"} className="text-sm font-semibold text-[var(--ink)]">{method === "phone" ? "Phone *" : "Email *"}</label>
                <div className="flex rounded-full border border-[var(--line)] p-0.5 text-xs font-semibold" role="group" aria-label="Best way to reach you">
                  {(["phone", "email"] as const).map((m) => (
                    <button key={m} type="button" onClick={() => setMethod(m)} aria-pressed={method === m}
                      className={`h-7 rounded-full px-2.5 capitalize transition focus-visible:ring-2 focus-visible:ring-[var(--brand-red)] ${method === m ? "bg-[var(--ink)] text-white" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {method === "phone" ? (
                <input id="ny-phone" type="tel" autoComplete="tel" inputMode="tel" {...fieldProps("phone")} />
              ) : (
                <input id="ny-email" type="email" autoComplete="email" {...fieldProps("email")} />
              )}
              {errMsg(method === "phone" ? "phone" : "email")}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <label htmlFor="ny-location" className={labelCls}>Property town and ZIP *</label>
              <input id="ny-location" placeholder="e.g. White Plains, NY 10601" autoComplete="address-level2" {...fieldProps("location")} />
              {errMsg("location")}
            </div>
            <div>
              <label htmlFor="ny-county" className={labelCls}>County *</label>
              <select id="ny-county" defaultValue="" {...fieldProps("county")}>
                <option value="" disabled>Choose county</option>
                {NY_COUNTIES.map((c) => <option key={c} value={c}>{c}</option>)}
                <option value="Unsure">Not sure</option>
              </select>
              {errMsg("county")}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
            <div>
              <label htmlFor="ny-type" className={labelCls}>Property type *</label>
              <select id="ny-type" defaultValue="" {...fieldProps("propertyType")}>
                <option value="" disabled>Choose type</option>
                <option>Home</option><option>Commercial</option><option>Other</option>
              </select>
              {errMsg("propertyType")}
            </div>
            <div>
              <label htmlFor="ny-desc" className={labelCls}>What&apos;s the project? *</label>
              <textarea id="ny-desc" rows={1} placeholder="Material, area, what you're renovating" {...fieldProps("description")} />
              {errMsg("description")}
            </div>
          </div>

          <details className="group rounded-lg border border-[var(--line)] px-3.5 py-1">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
              Add project details <span className="font-normal text-[var(--muted)]">(optional)</span>
              <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="grid gap-4 pb-3 pt-1 sm:grid-cols-2">
              <div>
                <label htmlFor="ny-report" className={labelCls}>Existing asbestos report?</label>
                <select id="ny-report" name="report" defaultValue="" className={`${base} ${ok}`}>
                  <option value="">Choose</option><option>Yes</option><option>No</option><option>Unsure</option>
                </select>
              </div>
              <div>
                <label htmlFor="ny-timing" className={labelCls}>Desired timing</label>
                <input id="ny-timing" name="timing" placeholder="e.g. next month" className={`${base} ${ok}`} />
              </div>
            </div>
          </details>

          {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}

          <button type="submit" disabled={status === "sending"} className="shine min-h-12 w-full rounded-full bg-[var(--brand-red)] px-6 font-bold text-white transition hover:bg-red-700 disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Request an Asbestos Estimate"}
          </button>
          <p className="text-xs leading-snug text-[var(--muted)]">
            By submitting, you ask True Star Contracting to contact you about this project. See our <a href="/privacy" className="underline">privacy policy</a>.
          </p>
          <a href={siteConfig.phone.href} className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[var(--ink)] hover:text-[var(--brand-red)]">
            <Phone size={15} /> Prefer to talk? {siteConfig.phone.display}{newYork.answeringHours ? ` · ${newYork.answeringHours}` : ""}
          </a>
          <RecaptchaNotice />
        </form>
      )}
    </div>
  );
}
