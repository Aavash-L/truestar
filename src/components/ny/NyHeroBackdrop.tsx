import Image from "next/image";

/**
 * Original animated hero backdrop for the NY page (pure CSS, no video download):
 * a still job photo, a slowly drifting blueprint grid, a red "laser level" line sweeping down,
 * and a soft breathing glow. Lighter on phones; fully static with reduced motion.
 */
export function NyHeroBackdrop({ src }: { src: string }) {
  return (
    <div className="ny-backdrop pointer-events-none absolute inset-0" aria-hidden="true">
      <Image src={src} alt="" fill priority sizes="100vw" className="ny-photo object-cover" />
      {/* Dark on the text side, opening up on the right so the job photo reads clearly. */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/85 lg:bg-gradient-to-r lg:from-black/90 lg:via-black/60 lg:to-black/20" />
      <div className="ny-grid absolute inset-0" />
      <div className="ny-glow absolute" />
      <div className="ny-laser absolute inset-x-0" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 to-transparent" />
    </div>
  );
}
