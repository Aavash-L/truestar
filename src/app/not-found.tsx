import Link from "next/link";
import { siteConfig } from "@/data/siteConfig";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-[var(--ink)] pt-28 pb-20 text-white">
      <div className="hazard-band absolute inset-x-0 top-24 h-3 opacity-60" aria-hidden="true" />
      <div className="relative mx-auto max-w-2xl px-4 text-center">
        <p className="font-display text-8xl font-black text-[var(--brand-red)]">404</p>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">This page has been demolished.</h1>
        <p className="mt-3 text-white/70">The page you&apos;re after doesn&apos;t exist or has moved. Here&apos;s where you can go instead.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-full bg-[var(--brand-red)] px-6 py-3 font-bold hover:bg-red-700">Go home</Link>
          <Link href="/estimate" className="rounded-full border border-white/30 px-6 py-3 font-bold hover:bg-white/10">Free estimate</Link>
          <a href={siteConfig.phone.href} className="rounded-full border border-white/30 px-6 py-3 font-bold hover:bg-white/10">Call {siteConfig.phone.display}</a>
        </div>
      </div>
    </section>
  );
}
