import Link from "next/link";
import { newYork, showNyLinks } from "@/data/newYork";

/** NJ / NY service-area toggle. Renders nothing until the NY page is published (or in a NY preview build). */
export function StateSwitcher({ current, tone = "dark" }: { current: "nj" | "ny"; tone?: "dark" | "light" }) {
  if (!showNyLinks) return null;
  const items = [
    { key: "nj", label: "New Jersey", href: "/service-areas" },
    { key: "ny", label: "New York", href: newYork.path, isNew: true },
  ] as const;
  const shell = tone === "dark" ? "border-white/20 bg-white/5" : "border-[var(--line)] bg-white";
  const idle = tone === "dark" ? "text-white/75 hover:text-white hover:bg-white/10" : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--paper)]";
  return (
    <nav aria-label="Choose a state" className={`inline-flex rounded-full border p-1 ${shell}`}>
      {items.map((it) => {
        const active = it.key === current;
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-red)] sm:px-5 ${active ? "bg-[var(--brand-red)] text-white shadow" : idle}`}
          >
            {it.label}
            {"isNew" in it && !active && <span className="rounded-full bg-[var(--brand-red)] px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-white">New</span>}
          </Link>
        );
      })}
    </nav>
  );
}
