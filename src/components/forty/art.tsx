// src/components/forty/art.tsx

/**
 * Compositions graphiques de SferaLuna 40+.
 *
 * En attendant les photographies définitives (adultes de 40 à 70 ans et
 * plus, couples hétérosexuels et LGBTQ+, personnes seules, scènes de café,
 * jardin, terrasse, lieu culturel), les arches affichent une composition
 * interne : halo champagne, dégradé prune → bordeaux et croissant lunaire.
 * Pour poser une photo : <ArchFrame photo="/images/40plus/terrasse.webp" alt="…" />.
 * N'utiliser que des photos dont les droits d'usage sont vérifiés.
 */

import Image from "next/image";

import { cx } from "./theme";

type Tone = "dusk" | "amber" | "night";

const TONES: Record<Tone, { halo: string; base: string }> = {
  dusk: {
    halo: "radial-gradient(120% 70% at 70% 18%, rgba(226,194,159,0.55) 0%, rgba(183,138,99,0.25) 32%, transparent 62%)",
    base: "linear-gradient(180deg, #4a2441 0%, #653B55 46%, #291529 100%)",
  },
  amber: {
    halo: "radial-gradient(90% 60% at 30% 22%, rgba(244,234,227,0.45) 0%, rgba(183,138,99,0.35) 30%, transparent 64%)",
    base: "linear-gradient(170deg, #7a4a52 0%, #653B55 40%, #33192F 100%)",
  },
  night: {
    halo: "radial-gradient(80% 50% at 50% 14%, rgba(226,194,159,0.35) 0%, transparent 60%)",
    base: "linear-gradient(180deg, #33192F 0%, #291529 60%, #241E21 100%)",
  },
};

/** Arche (fenêtre de lune) : photographie, ou composition en attendant. */
export function ArchFrame({
  photo,
  alt = "",
  tone = "dusk",
  className = "",
  priority = false,
}: {
  photo?: string;
  alt?: string;
  tone?: Tone;
  className?: string;
  priority?: boolean;
}) {
  const t = TONES[tone];
  return (
    <div
      className={cx("relative overflow-hidden rounded-t-[999px] rounded-b-[28px] border border-[#B78A63]/35", className)}
      role={photo ? undefined : "presentation"}
    >
      {photo ? (
        <Image src={photo} alt={alt} fill sizes="(min-width: 1024px) 30vw, 80vw" className="object-cover" priority={priority} />
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: t.base }} />
          <div className="absolute inset-0" style={{ background: t.halo }} />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <circle cx="132" cy="70" r="26" fill="none" stroke="#F4EAE3" strokeOpacity="0.55" strokeWidth="1" />
            <circle cx="141" cy="64" r="23" fill="#4a2441" fillOpacity="0.9" />
            <path d="M0 236 C 50 214, 92 226, 132 212 S 186 204, 200 210 L 200 300 L 0 300 Z" fill="#241E21" fillOpacity="0.55" />
            <path d="M0 256 C 40 246, 90 258, 140 246 S 190 240, 200 244 L 200 300 L 0 300 Z" fill="#241E21" fillOpacity="0.7" />
          </svg>
        </>
      )}
      <div className="pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[28px] ring-1 ring-inset ring-[#F4EAE3]/10" />
    </div>
  );
}

/** Signature 40+ : un croissant champagne qui mord un disque prune. */
export function FortyMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="15" fill="#B78A63" />
      <circle cx="26" cy="16" r="13" fill="#291529" />
    </svg>
  );
}
