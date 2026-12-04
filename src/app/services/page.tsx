import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Phone } from "lucide-react";
import { services } from "@/data/services";
import { servicePhotos } from "@/data/servicePhotos";
import { siteConfig } from "@/data/siteConfig";

export const metadata: Metadata = pageMetadata({
  title: "Services: Demolition, Asbestos Removal & Mold Remediation",
  description:
    "Licensed demolition, asbestos removal and mold remediation across North Jersey. Free on-site estimates, permits handled.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <section className="bg-[var(--ink)] pt-28 pb-14 text-white sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">Services</p>
          <h1 className="font-display font-extrabold leading-[1.05] text-balance" style={{ fontSize: "clamp(2.25rem, 5vw, 4rem)" }}>
            Three services. One licensed crew.
          </h1>
          <p className="mt-4 max-w-2xl text-white/70">Everything is handled in-house, from permits and notifications to cleanup and disposal.</p>
        </div>
        <div className="hazard-band mt-14 h-2" aria-hidden="true" />
      </section>
      <section className="bg-[var(--paper)] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {services.map((service, idx) => {
            const photo = servicePhotos[service.slug];
            return (
              <Link key={service.slug} href={`/services/${service.slug}`} data-reveal data-reveal-delay={String(idx + 1)} className="svc-card group relative flex flex-col overflow-hidden border border-[var(--line)] bg-white shadow-sm transition-shadow hover:shadow-xl">
                <div className="svc-photo relative aspect-[4/3] overflow-hidden bg-[var(--ink)]">
                  {photo && <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="svc-img object-cover" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute bottom-4 left-4 rounded-full bg-[var(--brand-red)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">{service.shortName}</span>
                </div>
                <div className="relative flex flex-1 flex-col p-6">
                  <span className="svc-sweep absolute inset-0 bg-[var(--ink)]" aria-hidden="true" />
                  <h2 className="relative mb-2 text-xl font-bold text-[var(--ink)] transition-colors duration-300 group-hover:text-white">{service.name}</h2>
                  <p className="relative mb-4 flex-1 text-sm leading-relaxed text-[var(--muted)] transition-colors duration-300 group-hover:text-white/75">{service.shortDescription}</p>
                  <span className="relative inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-red)] group-hover:gap-2">Learn more <ChevronRight size={14} /></span>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Link href="/estimate" className="shine inline-flex items-center justify-center rounded-full bg-[var(--brand-red)] px-7 py-4 font-bold text-white hover:bg-red-700">Get a Free Estimate</Link>
          <a href={siteConfig.phone.href} className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--ink)] px-7 py-4 font-bold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"><Phone size={18} /> {siteConfig.phone.display}</a>
        </div>
      </section>
    </>
  );
}
