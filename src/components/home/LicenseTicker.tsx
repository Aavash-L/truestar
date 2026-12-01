import { siteConfig } from "@/data/siteConfig";

/** Credentials on a moving hazard-striped band. Real license numbers, not decoration. */
export function LicenseTicker() {
  const items = [
    `NJ License ${siteConfig.licenses.njLicense}`,
    `NJ DEP ${siteConfig.licenses.njDep}`,
    `NY License ${siteConfig.licenses.nyLicense}`,
    "Fully insured",
    "Permits handled",
    "NJ DOL notifications filed",
    "Free on-site estimates",
    "Family owned",
  ];
  const row = items.map((t) => (
    <span key={t} className="flex shrink-0 items-center gap-6 pr-6">
      <span className="whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.18em] text-white">{t}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" className="text-[var(--brand-red)]"><path fill="currentColor" d="M12 2l2.9 6.9L22 9.3l-5.5 4.7L18.2 21 12 17.3 5.8 21l1.7-7L2 9.3l7.1-.4z" /></svg>
    </span>
  ));
  return (
    <section aria-label="Licenses and credentials" className="relative bg-[var(--ink)]">
      <div className="hazard-band h-2" aria-hidden="true" />
      <div className="overflow-hidden py-4 ticker-mask">
        <ul className="sr-only">{items.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="flex w-max ticker-track" aria-hidden="true">{row}{row}</div>
      </div>
      <div className="hazard-band h-2" aria-hidden="true" />
    </section>
  );
}
