/**
 * Schematic coverage illustration (not to scale, not a map). Shows the five approved counties
 * in their real relative positions, the excluded NYC boroughs, and the actual NJ base.
 * Text equivalents are in the county list beside it, so the SVG is decorative to screen readers.
 */
export function NyCoverageIllustration() {
  const county = "fill-[var(--brand-red)]/90 stroke-white";
  return (
    <figure className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-6">
      <svg viewBox="0 0 520 360" className="h-auto w-full" role="img" aria-labelledby="ny-cov-title ny-cov-desc">
        <title id="ny-cov-title">New York coverage illustration</title>
        <desc id="ny-cov-desc">Schematic showing Orange, Rockland and Westchester counties north of New York City, Nassau and Suffolk counties on Long Island to the east, the five excluded New York City boroughs in the middle, and True Star&apos;s base in North Arlington, New Jersey, to the west. Not to scale.</desc>
        <defs>
          <pattern id="ny-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#a1a1aa" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Hudson River / water hint */}
        <path d="M232 0 C 236 70, 240 120, 236 170 C 232 205, 226 228, 222 250" fill="none" stroke="#bfdbfe" strokeWidth="10" strokeLinecap="round" />
        <path d="M150 300 C 260 300, 380 290, 520 270" fill="none" stroke="#bfdbfe" strokeWidth="14" strokeLinecap="round" opacity=".7" />

        {/* New Jersey (base) */}
        <path d="M10 70 L150 60 L205 175 L195 300 L10 310 Z" className="fill-zinc-100 stroke-zinc-300" strokeWidth="2" />
        <text x="70" y="250" className="fill-zinc-500 text-[13px] font-semibold">NEW JERSEY</text>
        <circle cx="168" cy="215" r="6" className="fill-[var(--ink)]" />
        <text x="104" y="203" className="fill-[var(--ink)] text-[11px] font-bold">North Arlington (base)</text>

        {/* Approved counties */}
        <path d="M40 10 L210 6 L222 78 L150 60 L60 66 Z" className={county} strokeWidth="2.5" />
        <text x="96" y="44" className="fill-white text-[14px] font-bold">ORANGE</text>

        <path d="M150 60 L222 78 L232 130 L200 160 Z" className={county} strokeWidth="2.5" />
        <text x="160" y="104" className="fill-white text-[10px] font-bold" transform="rotate(-12 160 104)">ROCKLAND</text>

        <path d="M244 40 L318 52 L322 150 L278 214 L246 200 L240 130 Z" className={county} strokeWidth="2.5" />
        <text x="250" y="130" className="fill-white text-[12px] font-bold" transform="rotate(-78 262 130)">WESTCHESTER</text>

        {/* NYC — excluded */}
        <path d="M206 215 L246 200 L278 214 L300 250 L272 292 L214 296 L200 262 Z" fill="url(#ny-hatch)" className="stroke-zinc-400" strokeWidth="2" />
        <rect x="208" y="238" width="86" height="34" rx="4" className="fill-white/90" />
        <text x="214" y="252" className="fill-zinc-600 text-[11px] font-bold">NYC</text>
        <text x="214" y="266" className="fill-zinc-500 text-[10px]">not served</text>

        <path d="M300 250 L360 236 L372 276 L310 290 L272 292 Z" className={county} strokeWidth="2.5" />
        <text x="308" y="272" className="fill-white text-[12px] font-bold">NASSAU</text>

        <path d="M360 236 L515 186 L510 226 L372 276 Z" className={county} strokeWidth="2.5" />
        <text x="418" y="236" className="fill-white text-[13px] font-bold" transform="rotate(-14 418 236)">SUFFOLK</text>

        <text x="380" y="300" className="fill-zinc-500 text-[11px] font-semibold">LONG ISLAND</text>
      </svg>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[var(--brand-red)]" aria-hidden="true" /> Approved county (entire county)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-zinc-400 bg-[repeating-linear-gradient(45deg,#a1a1aa_0_2px,transparent_2px_5px)]" aria-hidden="true" /> NYC boroughs, not served</span>
        <span>Schematic illustration, not to scale.</span>
      </figcaption>
    </figure>
  );
}
