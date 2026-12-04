import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Shield, Star, CheckCircle, ChevronRight, ChevronDown, Hammer, Wind, Droplets } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { services } from "@/data/services";
import { towns } from "@/data/towns";
import { reviews } from "@/data/reviews";
import { globalFaqs } from "@/data/faqs";
import { CountUp } from "@/components/ui/CountUp";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { ReviewCard } from "@/components/ui/ReviewCard";
import { buildFaqSchema } from "@/lib/schema";
import Image from "next/image";
import { LicenseTicker } from "@/components/home/LicenseTicker";
import { NewYorkBanner } from "@/components/home/NewYorkBanner";
import { ProcessSteps } from "@/components/home/ProcessSteps";
import { BeforeAfterSlider } from "@/components/ui/BeforeAfterSlider";
import { servicePhotos } from "@/data/servicePhotos";

const HEADLINE = ["Licensed", "Demolition", "&", "Asbestos", "Removal", "Done", "Right."];

export const metadata: Metadata = {
  title: "True Star Contracting LLC | Demolition & Asbestos Removal North Jersey",
  description:
    "Licensed demolition, asbestos removal & mold remediation near me in North Jersey. True Star serves 60 towns across Bergen, Hudson & Essex counties. 25+ years, 5.0 Google rating. Call (908) 402-0192.",
  alternates: { canonical: "/" },
};

const countyGroups: { county: string }[] = [
  { county: "Bergen" },
  { county: "Hudson" },
  { county: "Essex" },
  { county: "Passaic" },
  { county: "Middlesex" },
];

const featuredReviews = reviews.slice(0, 6);

// Icon + accent color per service card
const serviceVisuals: Record<string, { Icon: React.ElementType; accent: string }> = {
  "demolition":       { Icon: Hammer,   accent: "from-red-950/80 to-[var(--ink)]" },
  "asbestos-removal": { Icon: Wind,     accent: "from-slate-800 to-[var(--ink)]" },
  "mold-remediation": { Icon: Droplets, accent: "from-emerald-950/80 to-[var(--ink)]" },
};

export default function HomePage() {
  const faqSchema = buildFaqSchema(globalFaqs);
  const byCounty = (county: string) => towns.filter((t) => t.county === county);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* ── HERO — video background ───────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-end pb-16 sm:pb-24 lg:pb-28 bg-[var(--ink)] overflow-hidden">

        {/* Video background — place /public/videos/hero.mp4 to activate */}
        {/* TODO: provide a drone/job-site .mp4 (H.264, ≤20 MB, 1920×1080) */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          poster="/images/web/garage-demolition.jpg"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        {/* Gradient overlay — light at top, heavy at bottom for legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <p className="hero-fade mb-5 inline-flex items-center gap-2 rounded-full bg-[var(--brand-red)] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white shadow-lg sm:text-xs" style={{ ["--delay" as string]: ".05s" }}>
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
            Licensed &amp; Insured · NJ + NY · 25+ Years
          </p>

          <h1
            className="font-display font-extrabold text-white mb-8 leading-[1.05] text-balance"
            style={{ fontSize: "clamp(2.75rem, 6.5vw, 5.5rem)" }}
          >
            <span className="sr-only">Licensed Demolition &amp; Asbestos Removal Done Right.</span>
            <span aria-hidden="true">
              {HEADLINE.map((w, i) => (
                <span key={w + i}>
                  <span className={`slam ${w === "Right." ? "text-[var(--brand-red)]" : ""}`} style={{ ["--d" as string]: i }}>{w}</span>
                  {(i === 1 || i === 4) ? <br className="hidden sm:block" /> : " "}
                </span>
              ))}
            </span>
          </h1>

          <div className="hero-fade flex flex-col sm:flex-row gap-3 mb-8" style={{ ["--delay" as string]: ".85s" }}>
            <a
              href={siteConfig.phone.href}
              className="inline-flex items-center justify-center gap-2 bg-white text-[var(--ink)] px-7 py-4 font-bold text-base sm:text-lg hover:bg-gray-100 transition-colors rounded-full"
            >
              <Phone size={20} />
              {siteConfig.phone.display}
            </a>
            <Link
              href="/estimate"
              className="shine inline-flex items-center justify-center gap-2 bg-[var(--brand-red)] text-white px-7 py-4 font-bold text-base sm:text-lg hover:bg-red-700 transition-colors rounded-full"
            >
              Get a Free Estimate
            </Link>
          </div>

          {/* Trust row */}
          <div className="hero-fade flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-white/75" style={{ ["--delay" as string]: "1.05s" }}>
            <span className="flex items-center gap-1.5">
              <Star size={13} className="text-yellow-400 fill-yellow-400" />
              {siteConfig.stats.googleRating.toFixed(1)} Google · {siteConfig.stats.googleReviewCount} reviews
            </span>
            <span className="hidden sm:block opacity-40">|</span>
            <span className="flex items-center gap-1.5">
              <Shield size={13} className="text-green-400" />
              Licensed NJ + NY
            </span>
            <span className="hidden sm:block opacity-40">|</span>
            <span>Free on-site estimates</span>
            <span className="hidden sm:block opacity-40">|</span>
            <span>Permits handled</span>
          </div>
        </div>

        <div className="hazard-band absolute inset-x-0 bottom-0 h-2" aria-hidden="true" />

        {/* Scroll indicator */}
        <ChevronDown
          size={32}
          className="hero-scroll-bounce absolute bottom-6 left-1/2 text-white/50 pointer-events-none"
          aria-hidden="true"
        />
      </section>

      {/* ── CREDENTIALS TICKER ───────────────────────────────────────────── */}
      <LicenseTicker />
      <NewYorkBanner />

      {/* ── SERVICES ─────────────────────────────────────────────────────── */}
      <section className="bg-[var(--paper)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12" data-reveal>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">Services</p>
            <h2
              className="font-display font-bold text-[var(--ink)] mb-4 text-balance"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              What We Do
            </h2>
            <p className="text-[var(--muted)] text-lg max-w-xl">
              Three services. One licensed contractor. We handle it all in-house.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, idx) => {
              const photo = servicePhotos[service.slug];
              return (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  data-reveal
                  data-reveal-delay={String(idx + 1)}
                  className="svc-card group relative flex flex-col overflow-hidden border border-[var(--line)] bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
                >
                  <div className="svc-photo relative aspect-[4/3] overflow-hidden bg-[var(--ink)]">
                    {photo && (
                      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="svc-img object-cover" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute left-4 top-4 font-display text-sm font-black text-white/90">0{idx + 1}</span>
                    <span className="absolute bottom-4 left-4 rounded-full bg-[var(--brand-red)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">
                      {service.shortName}
                    </span>
                  </div>
                  <div className="relative flex flex-1 flex-col p-6">
                    <span className="svc-sweep absolute inset-0 bg-[var(--ink)]" aria-hidden="true" />
                    <h3 className="relative mb-2 text-xl font-bold text-[var(--ink)] transition-colors duration-300 group-hover:text-white">
                      {service.name}
                    </h3>
                    <p className="relative mb-4 flex-1 text-sm leading-relaxed text-[var(--muted)] transition-colors duration-300 group-hover:text-white/75">
                      {service.shortDescription}
                    </p>
                    <span className="relative inline-flex items-center gap-1 text-sm font-bold text-[var(--brand-red)] transition-all group-hover:gap-2">
                      Learn more <ChevronRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── BEFORE / AFTER ───────────────────────────────────────────────── */}
      <section className="bg-[var(--ink)] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
          <div data-reveal>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">Real job · North Jersey</p>
            <h2 className="mb-4 font-display font-bold leading-[1.1] text-white text-balance" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
              Drag to see the difference.
            </h2>
            <p className="max-w-md text-white/70">
              A collapsed deck torn out, hauled away and the yard left clear. These are our own photos from the job, not stock.
            </p>
            <Link href="/gallery" className="mt-6 inline-flex items-center gap-1 font-bold text-white underline decoration-[var(--brand-red)] decoration-2 underline-offset-4 hover:text-[var(--brand-red)]">
              See more of our work <ChevronRight size={16} />
            </Link>
          </div>
          <div data-reveal data-reveal-delay="1">
            <BeforeAfterSlider
              beforeSrc="/images/web/before-deck-demolition.jpg"
              afterSrc="/images/web/after-deck-demolition.jpg"
              beforeAlt="Collapsed wooden deck before demolition"
              afterAlt="The same yard after the deck was removed and cleared"
              caption="Deck demolition: before and after"
            />
          </div>
        </div>
      </section>

      <ProcessSteps />

      {/* ── WHY TRUE STAR ────────────────────────────────────────────────── */}
      <section className="bg-[var(--ink)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="font-display font-bold text-white mb-12 text-balance"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Why Choose True Star
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {[
              { num: "01", heading: "25+ Years On The Job", body: "We've been working in North Jersey since before most contractors knew what NJ DOL regulations were. That experience shows on every job." },
              { num: "02", heading: "Permits Handled", body: "We pull demolition permits and file NJ DOL asbestos notifications on every applicable job. You don't need to know the process." },
              { num: "03", heading: "24-Hour Estimate Response", body: "We visit the property, assess the scope, and give you a written estimate within 24 hours of your call. No runaround, no price guessing." },
              { num: "04", heading: "Family Owned, Locally Run", body: "We're based in North Arlington and we work across the region. When neighbors search for demolition contractors near me or asbestos removal near me in Bergen or Hudson County, they find us — because we know the towns, the permit offices, and the building stock." },
            ].map(({ num, heading, body }) => (
              <div key={num} className="flex gap-6" data-reveal data-reveal-delay={String((Number(num) - 1) % 2 + 1)}>
                <div className="text-[var(--brand-red)] font-black font-display text-4xl leading-none flex-shrink-0 w-12">
                  {num}
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg mb-2">{heading}</h3>
                  <p className="text-[var(--muted)] text-sm leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────────────── */}
      <section className="bg-[var(--ink-2)] border-t border-[var(--ink)] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { target: 150, suffix: "+", label: "Projects Completed" },
              { target: 250, suffix: "+", label: "Satisfied Customers" },
              { target: siteConfig.stats.googleReviewCount, suffix: "", label: "5-Star Google Reviews" },
            ].map(({ target, suffix, label }) => (
              <div key={label}>
                <div className="font-display font-black text-white mb-1" style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}>
                  <CountUp target={target} suffix={suffix} />
                </div>
                <div className="text-[var(--muted)] text-sm uppercase tracking-wide">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REVIEWS ──────────────────────────────────────────────────────── */}
      <section className="bg-[var(--paper-2)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h2
              className="font-display font-bold text-[var(--ink)] text-balance"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              What Our Customers Say
            </h2>
            <div className="flex items-center gap-2 text-[var(--muted)] text-sm">
              <span className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className="text-yellow-500 fill-yellow-500" />
                ))}
              </span>
              <span className="font-bold text-[var(--ink)]">5.0</span>
              <a
                href={siteConfig.social.google}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--brand-red)] transition-colors"
              >
                · {siteConfig.stats.googleReviewCount} reviews on Google
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {featuredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
          <div className="text-center flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-red)] hover:gap-3 transition-all"
            >
              Read all {siteConfig.stats.googleReviewCount} reviews <ChevronRight size={16} />
            </Link>
            <span className="hidden sm:inline text-[var(--muted)]">·</span>
            <a
              href={siteConfig.social.googleReview}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[var(--muted)] hover:text-[var(--brand-red)] transition-colors"
            >
              Leave us a review on Google
            </a>
          </div>
        </div>
      </section>

      {/* ── SERVICE AREAS ────────────────────────────────────────────────── */}
      <section className="bg-[var(--ink)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2
              className="font-display font-bold text-white mb-4 text-balance"
              style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
            >
              Serving 60 Towns Across North Jersey
            </h2>
            <p className="text-[var(--muted)] text-lg max-w-2xl">
              We cover Bergen, Hudson, Essex, Passaic, and Middlesex counties — so if you&apos;re looking for a licensed contractor near me anywhere in North Jersey, there&apos;s a good chance we serve your town. Free estimates throughout our service area.
            </p>
          </div>

          <div className="space-y-8">
            {countyGroups.map(({ county }) => {
              const countyTowns = byCounty(county);
              if (!countyTowns.length) return null;
              return (
                <div key={county}>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--muted)] mb-3">
                    {county} County
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {countyTowns.map((town) => (
                      <Link
                        key={town.slug}
                        href={`/service-areas/${town.slug}`}
                        className={`text-sm px-3 py-1.5 border transition-colors ${
                          town.tier === 1
                            ? "border-[var(--brand-red)] text-white hover:bg-[var(--brand-red)]"
                            : "border-[var(--ink-2)] text-[var(--muted)] hover:border-white hover:text-white"
                        }`}
                      >
                        {town.name}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <Link
              href="/service-areas"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-red)] hover:gap-3 transition-all"
            >
              View all service areas <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="bg-[var(--paper)] py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className="font-display font-bold text-[var(--ink)] mb-10 text-balance"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Frequently Asked Questions
          </h2>
          <FAQAccordion faqs={globalFaqs} />
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────────────── */}
      <section className="bg-[var(--ink)] py-20 border-t-4 border-[var(--brand-red)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="font-display font-bold text-white mb-4 text-balance"
            style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
          >
            Get Your Free Estimate Today
          </h2>
          <p className="text-[var(--muted)] text-lg mb-2">
            We respond within 24 hours. {siteConfig.hours.display}.
          </p>
          <p className="text-[var(--muted)] text-sm mb-8">Office: {siteConfig.hours.officeDisplay}</p>

          <a
            href={siteConfig.phone.href}
            className="inline-flex items-center justify-center gap-3 text-white font-black mb-6 hover:text-[var(--brand-red)] transition-colors"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          >
            <Phone className="flex-shrink-0" style={{ width: "1em", height: "1em" }} />
            {siteConfig.phone.display}
          </a>

          <div>
            <Link
              href="/estimate"
              className="text-[var(--muted)] hover:text-white transition-colors text-sm underline underline-offset-4"
            >
              Or schedule a site visit →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
