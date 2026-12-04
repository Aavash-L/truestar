import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { newYork, showNyLinks } from "@/data/newYork";

/** Homepage call-out pointing New York visitors to the dedicated NY asbestos page. */
export function NewYorkBanner() {
  if (!showNyLinks) return null;
  const counties = newYork.counties.map((c) => c.name);
  return (
    <section aria-label="New York service" className="bg-[var(--paper)] pt-12 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href={newYork.path}
          data-reveal
          className="group relative grid overflow-hidden rounded-2xl bg-[var(--ink)] text-white shadow-xl transition-shadow hover:shadow-2xl md:grid-cols-[1.4fr_1fr]"
        >
          <div className="relative z-10 p-6 sm:p-8 lg:p-10">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--brand-red)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
              <MapPin size={13} aria-hidden="true" /> Now serving New York
            </span>
            <h2 className="font-display font-bold leading-[1.1] text-balance" style={{ fontSize: "clamp(1.6rem, 3.2vw, 2.4rem)" }}>
              Asbestos removal in Westchester, Rockland, Orange &amp; Long Island
            </h2>
            <p className="mt-3 max-w-xl text-white/75">
              {`Covering all of ${counties.slice(0, -1).join(", ")} and ${counties.at(-1)} counties.`}{" "}
              NYC&apos;s five boroughs not served.
            </p>
            <span className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-[var(--ink)] transition-all group-hover:gap-3">
              See New York service <ArrowRight size={18} aria-hidden="true" />
            </span>
          </div>
          <div className="relative min-h-[180px] md:min-h-full">
            <Image src={newYork.photos[0].src} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-[var(--ink)]/30 to-transparent md:bg-gradient-to-r" />
          </div>
          <div className="hazard-band absolute inset-x-0 bottom-0 h-1.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
