import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Phone, ShieldCheck, FileText, Camera, ChevronDown, ArrowRight, MapPin, Wind, Search } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { newYork } from "@/data/newYork";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { NyEstimateForm } from "@/components/ny/NyEstimateForm";
import { NyHeroBackdrop } from "@/components/ny/NyHeroBackdrop";
import { NyCoverageIllustration } from "@/components/ny/NyCoverageIllustration";
import { StateSwitcher } from "@/components/StateSwitcher";

const host = newYork.canonicalHost;
const url = `${host}${newYork.path}`;
const lic = newYork.license;
const hasLicense = !!(lic.number && lic.type && lic.expires);
const counties = newYork.counties.map((c) => c.name);
const countyList = `${counties.slice(0, -1).join(", ")} and ${counties.at(-1)}`;
const [featured, ...supporting] = newYork.photos;
const region = newYork.photoRegion;

export const metadata: Metadata = {
  title: { absolute: "New York Asbestos Removal | True Star Contracting" },
  description: `Asbestos removal in ${countyList} counties. Contact True Star Contracting for an estimate. New York City excluded.`,
  alternates: { canonical: url },
  // Preview stays out of search until every claim is verified and launch is approved (src/data/newYork.ts).
  robots: newYork.published ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    title: "New York Asbestos Removal | True Star Contracting",
    description: `Serving ${countyList} counties. NYC excluded.`,
    url,
    images: [{ url: featured.src, width: 1600, height: 1200, alt: featured.alt }],
  },
};

const faqs = [
  { question: "How much will asbestos removal cost?", answer: "The price depends on the identified material, quantity, access, containment needs, waste handling and project requirements. Share the existing report and project location so we can discuss the scope. Any separately contracted services will be identified separately." },
  { question: "Can you identify asbestos from a photograph?", answer: "A photograph can help explain the project, but it can't confirm asbestos content. Let us know whether a qualified professional has already inspected or sampled the material. Please don't disturb suspected material to get a photo or sample." },
  { question: "Does every asbestos-containing material need to be removed?", answer: "Not always. Its condition, and whether planned work will disturb it, matter. A qualified assessment can help decide the right response for the property and the work you're planning." },
  // Shown only once Mateo confirms who performs NY surveys/testing.
  ...(newYork.testingArrangement ? [{ question: "Do you provide asbestos testing or surveys?", answer: `${newYork.testingArrangement} Testing, surveys and abatement are different services.` }] : []),
  { question: "Who performs air monitoring and clearance?", answer: "Where project air sampling is required, New York rules call for an independent firm engaged by the owner or the owner's agent. Your project arrangements should identify that firm's work separately from the abatement contract." },
  { question: "How soon can work begin?", answer: "Timing depends on scope, access, crew availability and any required notices, permits or approvals. We go over those requirements during project review." },
  { question: "Can the property stay occupied?", answer: "Occupancy and access depend on the building, the work area and the project requirements, and are agreed before work is scheduled. Please don't enter a restricted work area; re-entry follows the project's clearance and authorization process." },
  ...(hasLicense ? [{ question: "Are you licensed and insured for my project?", answer: `Our New York asbestos handling license is ${lic.number}, valid through ${lic.expires}.${newYork.insuranceStatement ? ` ${newYork.insuranceStatement}` : ""} We confirm that the location and work fall within the services we can provide before accepting a project.` }] : []),
  { question: "Do you serve my town?", answer: `We cover all of ${countyList} counties, including communities not listed on this page. We don't serve the five NYC boroughs. Send the property's town and ZIP code so we can confirm scope and scheduling.` },
  { question: "What should I send with an estimate request?", answer: "The property's town and ZIP code, the type of property, your contact details and a short description. Tell us whether you have an existing survey or lab report. There's no need to disturb or collect suspected material for an estimate." },
];

// One business identity: the NY Service points at the same LocalBusiness node (@id) that the site
// layout outputs on every page, which carries the real NJ address. No rating is repeated here.
const businessId = `${host}/#business`;
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: "Asbestos removal in New York",
    serviceType: "Asbestos abatement",
    provider: { "@type": "LocalBusiness", "@id": businessId, name: siteConfig.name, url: host },
    areaServed: counties.map((c) => ({ "@type": "AdministrativeArea", name: `${c} County, New York` })),
    url,
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${host}/` },
      { "@type": "ListItem", position: 2, name: "New York asbestos removal", item: url },
    ],
  },
];

const H2 = ({ children, light = false }: { children: React.ReactNode; light?: boolean }) => (
  <h2 className={`font-display font-bold leading-[1.1] text-balance ${light ? "text-white" : "text-[var(--ink)]"}`} style={{ fontSize: "clamp(1.75rem, 3.4vw, 2.5rem)" }}>{children}</h2>
);

export default function NewYorkAsbestosPage() {
  return (
    <>
      {jsonLd.map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />)}

      {/* ── HERO + FORM ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[var(--ink)] pt-20 text-white sm:pt-24 lg:pt-[5.5rem]">
        <NyHeroBackdrop src={featured.src} />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-10 pt-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-12 lg:px-8 lg:pb-10 lg:pt-2">
          <div>
            <nav aria-label="Breadcrumb" className="mb-4 text-xs text-white/70">
              <Link href="/" className="-my-3 inline-flex min-h-11 items-center hover:text-white">Home</Link> <span aria-hidden="true">/</span> <span className="text-white">New York asbestos removal</span>
            </nav>
            <h1 className="font-display font-extrabold leading-[1.02]" style={{ fontSize: "clamp(2.4rem, 5.2vw, 4rem)" }}>
              <span className="sr-only">Asbestos Removal in New York</span>
              <span aria-hidden="true">
                {["Asbestos", "Removal", "in", "New", "York"].map((w, i) => (
                  <span key={w}><span className={`slam ${i >= 3 ? "text-[var(--brand-red)]" : ""}`} style={{ ["--d" as string]: i }}>{w}</span>{i === 1 ? <br /> : " "}</span>
                ))}
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white/90">
              Planning a renovation or arranging asbestos removal? Tell us about your property and any existing report. We&apos;ll review the work and explain the next steps.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Approved New York counties">
              {counties.map((c) => (
                <li key={c} className="rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-sm font-semibold backdrop-blur">{c}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-white/75">Entire counties covered. NYC&apos;s five boroughs not served. Based in North Arlington, NJ.</p>
            {hasLicense && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm">
                <ShieldCheck size={16} className="text-green-400" aria-hidden="true" />
                NYS DOL Asbestos Handling License {lic.number} · Expires {lic.expires}
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={siteConfig.phone.href} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-[var(--ink)] hover:bg-gray-100">
                <Phone size={18} /> Call {siteConfig.phone.display}
              </a>
              <a href="#ny-estimate" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-6 font-bold hover:bg-white/10 lg:hidden">
                Request an Estimate
              </a>
            </div>
            <p className="mt-6 text-xs text-white/60">Background: {featured.projectType.toLowerCase()}, a True Star project in {region}.</p>
          </div>
          <div className="text-[var(--ink)]">
            <NyEstimateForm />
          </div>
        </div>
        <div className="hazard-band relative h-2" aria-hidden="true" />
      </section>

      {/* ── TRUST ─────────────────────────────────────────────────────── */}
      <section className="bg-[var(--paper)] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-stretch gap-6 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:px-8">
          <figure className="relative min-h-[300px] overflow-hidden rounded-2xl bg-[var(--ink)]" data-reveal>
            <Image src={newYork.photos[2].src} alt={newYork.photos[2].alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-16 text-sm text-white">
              {newYork.photos[2].caption} · True Star project, {region}
            </figcaption>
          </figure>
          <div className="flex flex-col gap-6" data-reveal data-reveal-delay="1">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[var(--brand-red)]">Why property owners choose True Star</p>
              <H2>Clear scope, real work, no guesswork.</H2>
            </div>
            <div className="grid flex-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
                <FileText className="mb-3 text-[var(--brand-red)]" size={24} aria-hidden="true" />
                <h3 className="mb-2 font-bold text-[var(--ink)]">Clear scope before work begins</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">Your written proposal explains the agreed removal work, access requirements, scheduling assumptions and the documents included in our scope.</p>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
                <Camera className="mb-3 text-[var(--brand-red)]" size={24} aria-hidden="true" />
                <h3 className="mb-2 font-bold text-[var(--ink)]">Our own project photos</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">Every photo on this page is True Star&apos;s own work, labeled with where it was done. The projects shown here were completed in {region}.</p>
              </div>
            </div>
            {hasLicense && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-[var(--ink)]">
                <ShieldCheck className="mb-2 text-green-700" size={22} aria-hidden="true" />
                New York asbestos handling license <strong>{lic.number}</strong>, current through {lic.expires}. <a href={lic.verifyUrl} target="_blank" rel="noopener noreferrer" className="underline">Verify with NYS DOL</a>.
                {newYork.insuranceStatement && <span className="mt-1 block">{newYork.insuranceStatement}</span>}
              </div>
            )}
            {newYork.testimonial && (
              <blockquote className="rounded-2xl border-l-4 border-[var(--brand-red)] bg-white p-5">
                <p className="text-[var(--ink)]">&ldquo;{newYork.testimonial.quote}&rdquo;</p>
                <footer className="mt-2 text-sm text-[var(--muted)]">{newYork.testimonial.author} · {newYork.testimonial.context} · <a href={newYork.testimonial.url} target="_blank" rel="noopener noreferrer" className="underline">Original review</a></footer>
              </blockquote>
            )}
          </div>
        </div>
      </section>

      {/* ── SERVICES ──────────────────────────────────────────────────── */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl" data-reveal>
            <H2>Asbestos removal, explained simply.</H2>
            <p className="mt-3 text-[var(--muted)]">We remove asbestos-containing material that has already been identified. The final scope depends on the materials, the property and the project&apos;s requirements.</p>
          </div>
          {newYork.services && (
            <ul className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {newYork.services.map((s) => <li key={s} className="rounded-xl border border-[var(--line)] p-4 font-semibold text-[var(--ink)]">{s}</li>)}
            </ul>
          )}
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { title: "For homeowners", body: "Found asbestos while planning a renovation or flooring job? Tell us what you plan to change and when. Please share existing reports instead of disturbing material to take a sample." },
              { title: "For commercial properties", body: `${newYork.commercialTypes ? `For ${newYork.commercialTypes}, we` : "We"} review the scope alongside access, occupancy, other contractors and scheduling. Share the survey, plans or specifications you have.` },
              { title: "What you get", body: "A written proposal that sets out True Star's responsibilities and any separately contracted professional services the project needs." },
            ].map((c, i) => (
              <div key={c.title} className="rounded-2xl border border-[var(--line)] p-6" data-reveal data-reveal-delay={String(i + 1)}>
                <h3 className="mb-2 font-display text-lg font-bold text-[var(--ink)]">{c.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{c.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid overflow-hidden rounded-2xl border border-[var(--line)] md:grid-cols-2" data-reveal>
            <div className="bg-[var(--ink)] p-6 text-white">
              <p className="mb-1 flex items-center gap-2 font-bold"><ShieldCheck size={18} className="text-[var(--brand-red)]" aria-hidden="true" /> Abatement: our work</p>
              <p className="text-sm leading-relaxed text-white/75">Removing identified asbestos-containing material within the agreed scope, with containment and waste handling.</p>
            </div>
            <div className="bg-[var(--paper)] p-6">
              <p className="mb-1 flex items-center gap-2 font-bold text-[var(--ink)]"><Search size={18} className="text-[var(--brand-red)]" aria-hidden="true" /><Wind size={18} className="text-[var(--brand-red)]" aria-hidden="true" /> Testing &amp; air monitoring: separate roles</p>
              <p className="text-sm leading-relaxed text-[var(--muted)]">Inspection and sampling establish whether material contains asbestos. Where project air sampling is required, New York calls for an independent firm engaged by the owner. A quote visit or photo doesn&apos;t replace a survey or lab analysis.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROCESS ───────────────────────────────────────────────────── */}
      <section className="bg-[var(--ink)] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10" data-reveal><H2 light>What to expect</H2></div>
          <ol className="grid gap-6 md:grid-cols-5">
            {[
              ["Tell us about the property", "Town and ZIP, property type, whether you have a report, and a short description."],
              ["Review the scope", "We confirm availability and review the project, then send a written proposal."],
              ["Plan the project", "We identify the notices, permits, access and independent monitoring that apply."],
              ["Carry out the abatement", "Work proceeds within the approved scope, with one point of contact for changes."],
              ["Close out the job", `You receive ${newYork.closeoutDocuments ?? "the closeout documents listed in your proposal"}. Any independent air-sampling firm supplies its own findings.`],
            ].map(([t, b], i) => (
              <li key={t} className="border-t-2 border-[var(--brand-red)] pt-4">
                <span className="font-display text-sm font-black text-[var(--brand-red)]">0{i + 1}</span>
                <h3 className="mb-1.5 mt-1 font-bold">{t}</h3>
                <p className="text-sm leading-relaxed text-white/70">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── PROJECTS ──────────────────────────────────────────────────── */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl" data-reveal>
            <H2>Our asbestos work</H2>
            <p className="mt-3 text-[var(--muted)]">These projects were completed in {region}. Photos show the work setup; project reports and any required testing document the outcome.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <figure className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)]" data-reveal>
              <div className="relative aspect-[4/3] bg-[var(--ink)] lg:aspect-[16/11]">
                <Image src={featured.src} alt={featured.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-[var(--brand-red)] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">Featured project</span>
              </div>
              <figcaption className="grid gap-4 p-5 sm:grid-cols-3">
                <div><p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Location</p><p className="mt-1 font-semibold text-[var(--ink)]">{region}</p></div>
                <div><p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Project type</p><p className="mt-1 font-semibold text-[var(--ink)]">{featured.projectType}</p></div>
                <div><p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Work shown</p><p className="mt-1 font-semibold text-[var(--ink)]">Sealed plastic containment around the work area</p></div>
              </figcaption>
            </figure>
            <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
              {supporting.map((p, i) => (
                <figure key={p.src} className="group grid grid-cols-[120px_1fr] items-center gap-4 overflow-hidden rounded-2xl border border-[var(--line)] bg-white sm:grid-cols-1 lg:grid-cols-[150px_1fr]" data-reveal data-reveal-delay={String(i + 1)}>
                  <div className="relative aspect-square bg-[var(--ink)] sm:aspect-[4/3] lg:aspect-square">
                    <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 150px, (min-width: 640px) 33vw, 120px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <figcaption className="py-3 pr-4 sm:px-4 sm:pb-4 sm:pt-0 lg:px-0 lg:py-3 lg:pr-4">
                    <p className="font-semibold text-[var(--ink)]">{p.projectType}</p>
                    <p className="mt-0.5 text-sm text-[var(--muted)]">{region}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICE AREA ──────────────────────────────────────────────── */}
      <section className="bg-[var(--paper)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-3xl" data-reveal>
            <div className="mb-5"><StateSwitcher current="ny" tone="light" /></div>
            <H2>Our New York service area</H2>
            <p className="mt-3 text-[var(--muted)]">We cover all of {countyList} counties from our North Arlington, New Jersey base. Long Island coverage means Nassau and Suffolk. We don&apos;t serve Manhattan, Brooklyn, Queens, the Bronx or Staten Island.</p>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
            <NyCoverageIllustration />
            <div className="divide-y divide-[var(--line)] overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
              {newYork.counties.map((c) => (
                <details key={c.name} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-bold text-[var(--ink)] hover:bg-[var(--paper)] [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-2"><MapPin size={16} className="text-[var(--brand-red)]" aria-hidden="true" />{c.name} County</span>
                    <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="px-5 pb-5 text-sm leading-relaxed text-[var(--muted)]">
                    <p>{c.communities.join(", ")}.</p>
                    <p className="mt-2 font-semibold text-[var(--ink)]">Coverage extends throughout {c.name} County, including communities not listed here.</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
          <p className="mt-6 text-sm text-[var(--muted)]">Availability depends on the work involved and scheduling. Property in New Jersey? See our <Link href="/services/asbestos-removal" className="font-semibold text-[var(--brand-red)] underline">New Jersey asbestos removal page</Link>.</p>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────── */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-6"><H2>Questions about New York asbestos removal</H2></div>
          <FAQAccordion faqs={faqs} />
        </div>
      </section>

      {/* ── CLOSING CTA ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[var(--ink)] py-16 text-white sm:py-20">
        <div className="hazard-band absolute inset-x-0 top-0 h-2" aria-hidden="true" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-2xl">
            <H2 light>Tell us about your New York project.</H2>
            <p className="mt-3 text-lg text-white/80">Share the property location and planned work so we can explain the next step.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a href="#ny-estimate" className="shine inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--brand-red)] px-7 font-bold hover:bg-red-700">
              Request an Estimate <ArrowRight size={18} aria-hidden="true" />
            </a>
            <a href={siteConfig.phone.href} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-7 font-bold hover:bg-white/10">
              <Phone size={18} aria-hidden="true" /> {siteConfig.phone.display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
