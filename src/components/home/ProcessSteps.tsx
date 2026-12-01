import { Phone, ClipboardCheck, FileText, ShieldCheck, Sparkles } from "lucide-react";

const STEPS = [
  { Icon: Phone, title: "You call or request online", body: "Tell us about the job: what needs to come out, where, and when." },
  { Icon: ClipboardCheck, title: "We assess the site", body: "We visit the property and check the scope in person." },
  { Icon: FileText, title: "Written estimate in 24 hours", body: "A clear written price within a day of the visit. No guessing." },
  { Icon: ShieldCheck, title: "Permits & notifications filed", body: "Demolition permits and NJ DOL asbestos notifications, handled for you." },
  { Icon: Sparkles, title: "Work done, site cleaned", body: "Licensed crew, proper disposal, and debris hauled away." },
];

/** How a job runs, with a red line that draws down the steps as they scroll in. */
export function ProcessSteps() {
  return (
    <section className="bg-[var(--paper)] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl" data-reveal>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">How it works</p>
          <h2 className="font-display font-bold text-[var(--ink)] text-balance" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
            From first call to a clean site.
          </h2>
        </div>
        <ol className="process relative grid gap-8 md:grid-cols-5 md:gap-6" data-reveal>
          <span className="process-line" aria-hidden="true" />
          {STEPS.map(({ Icon, title, body }, i) => (
            <li key={title} className="process-step relative pl-16 md:pl-0 md:pt-16" style={{ ["--i" as string]: i }}>
              <span className="process-dot absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-full border-2 border-[var(--brand-red)] bg-white text-[var(--brand-red)]">
                <Icon size={20} />
              </span>
              <span className="mb-1 block font-display text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Step {i + 1}</span>
              <h3 className="mb-1.5 font-bold text-[var(--ink)]">{title}</h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
