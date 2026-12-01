import Link from "next/link";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="bg-[var(--paper)] pt-28 pb-20 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">Legal</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-[var(--ink)] sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Last updated {updated}</p>
        <div className="mt-10 space-y-8 border border-[var(--line)] bg-white p-6 leading-relaxed text-zinc-700 sm:p-10 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--ink)] [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_a]:text-[var(--brand-red)] [&_a]:underline">
          {children}
        </div>
        <p className="mt-8 text-center text-sm"><Link href="/" className="text-[var(--brand-red)] underline">Back to home</Link></p>
      </div>
    </section>
  );
}
