"use client";

/**
 * Briques communes aux pages publiques à onglets d'univers
 * (/fonctionnalites, /comment-ca-marche) : couleurs, icônes du kit,
 * héros avec onglets Women / 40+, bannière finale.
 *
 * L'onglet actif est reflété dans l'adresse (?univers=40plus) pour qu'on
 * puisse faire un lien direct vers l'onglet 40+.
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";

import { brandSerif } from "@/components/site/serif";

export type UniverseTab = "women" | "40plus";

/** Kit public/SferaLuna_Fonctionnalites_Assets_Individuels. */
export const FK = "/SferaLuna_Fonctionnalites_Assets_Individuels";

/** Couleurs par univers (palette Prune Nocturne & Rose Champagne). */
export const THEME = {
  women: {
    accent: "#E7A9D6",
    iconColor: "#A24C8E",
    iconBg: "bg-[#F6DDEC]",
    pill: "bg-[#F4D5E8] text-[#5a1f4f] hover:bg-[#EEC3DE]",
    ctaBtn: "bg-gradient-to-b from-[#F2C3E2] to-[#DE9FCB] text-[#3a1634]",
    placeholder: "from-[#C792BE] via-[#A86D9E] to-[#7E4877]",
    ring: "focus-visible:ring-[#A24C8E]",
  },
  "40plus": {
    accent: "#E8BF90",
    iconColor: "#8F5E2B",
    iconBg: "bg-[#F5E6D2]",
    pill: "bg-[#F3E1C9] text-[#5a3517] hover:bg-[#EDD3B1]",
    ctaBtn: "bg-gradient-to-b from-[#EDCB98] to-[#D9AE77] text-[#3a1634]",
    placeholder: "from-[#D9B48A] via-[#A97E66] to-[#6E4A5E]",
    ring: "focus-visible:ring-[#A06B34]",
  },
} as const;

/** Icône du kit teintée par CSS (masque) : une seule source SVG, toutes les couleurs. */
export function MaskIcon({ name, color, className = "h-5 w-5" }: { name: string; color: string; className?: string }) {
  const url = `url(${FK}/04_icones/svg-adaptables/${name}.svg)`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={{
        backgroundColor: color,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
  );
}

/** Onglet actif + mise à jour de ?univers= sans recharger la page. */
export function useUniverseTab(initial: UniverseTab) {
  const [tab, setTab] = useState<UniverseTab>(initial);
  // Navigation vers la même page avec un autre ?univers= (menu du header) : suit l'adresse.
  useEffect(() => {
    setTab(initial);
  }, [initial]);
  const select = useCallback((next: UniverseTab) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "40plus") url.searchParams.set("univers", "40plus");
    else url.searchParams.delete("univers");
    window.history.replaceState(null, "", url.toString());
  }, []);
  return [tab, select] as const;
}

const TABS: { id: UniverseTab; label: string }[] = [
  { id: "women", label: "Women" },
  { id: "40plus", label: "40+" },
];

/** Onglets Women / 40+ (motif ARIA « tabs » : flèches, Début, Fin). */
export function UniverseTabs({
  tab,
  onSelect,
  panelId,
}: {
  tab: UniverseTab;
  onSelect: (next: UniverseTab) => void;
  panelId: string;
}) {
  const refs = useRef<Record<UniverseTab, HTMLButtonElement | null>>({ women: null, "40plus": null });
  const go = (next: UniverseTab) => {
    onSelect(next);
    refs.current[next]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      go(tab === "women" ? "40plus" : "women");
    } else if (e.key === "Home") {
      e.preventDefault();
      go("women");
    } else if (e.key === "End") {
      e.preventDefault();
      go("40plus");
    }
  };
  return (
    <div role="tablist" aria-label="Univers" onKeyDown={onKeyDown} className="mt-6 inline-flex rounded-full border border-white/20 bg-black/20 p-1">
      {TABS.map((t) => {
        const active = tab === t.id;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(t.id)}
            className={`h-10 rounded-full px-5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EAF2] ${
              active ? (t.id === "women" ? "bg-[#E7A9D6] text-[#3a1634]" : "bg-[#E8BF90] text-[#3a1634]") : "text-[#F7EAF2]/85 hover:text-white"
            }`}
          >
            SferaLuna <span className={`${brandSerif.className} text-[17px] italic`}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Héros prune : texte et onglets à gauche, photo à droite (dessous sur téléphone). */
export function UniverseHero({
  tab,
  onSelect,
  panelId,
  title,
  eyebrow,
  subtitle,
  intro,
  photo,
  moon = true,
}: {
  tab: UniverseTab;
  onSelect: (next: UniverseTab) => void;
  panelId: string;
  title: string;
  eyebrow: string;
  subtitle: string;
  intro: ReactNode;
  photo: { src: string; position?: string } | null;
  /** Lune décorative derrière le titre (à couper si le titre est long). */
  moon?: boolean;
}) {
  const theme = THEME[tab];
  const position = photo?.position ?? "50% 30%";
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_40%,#3c1736_100%)]">
      {photo && (
        <div className="absolute inset-y-0 right-0 hidden w-[54%] md:block" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.src}
            src={photo.src}
            alt=""
            className="h-full w-full object-cover [mask-image:linear-gradient(90deg,transparent_0%,#000_38%)]"
            style={{ objectPosition: position }}
          />
        </div>
      )}
      {moon && (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`${FK}/05_decorations/moon-full.svg`}
        alt=""
        aria-hidden
        className="pointer-events-none absolute left-[34%] top-6 hidden h-[200px] w-[200px] opacity-[0.12] mix-blend-screen xl:block"
      />
      )}

      <div className="relative mx-auto max-w-[1536px] px-5 pb-8 pt-8 sm:px-8 md:pr-[56%] lg:px-[90px] lg:pb-11 lg:pt-10 lg:pr-[56%]">
        <p className="flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
          {eyebrow}
          <span className="hidden h-px w-16 sm:block" style={{ backgroundColor: theme.accent }} aria-hidden />
        </p>
        <h1 className={`${brandSerif.className} mt-3 text-[44px] font-semibold leading-none text-[#FBF3F6] sm:text-[58px] lg:text-[66px]`}>
          {title}
        </h1>
        <p className={`${brandSerif.className} mt-3 text-[23px] font-medium italic leading-tight sm:text-[28px]`} style={{ color: theme.accent }}>
          {subtitle}
        </p>
        <p className="mt-4 max-w-[520px] text-[15.5px] leading-relaxed text-[#F7EAF2]/90">{intro}</p>
        <UniverseTabs tab={tab} onSelect={onSelect} panelId={panelId} />
      </div>

      {photo && (
        <div className="relative h-[200px] md:hidden" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: position }} />
          <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#4a1d41] to-transparent" />
        </div>
      )}
    </section>
  );
}

/** Bannière finale : photo à gauche, appel à l'action à droite. */
export function UniverseCta({
  tab,
  id,
  title,
  text,
  cta,
  image,
  className = "",
}: {
  tab: UniverseTab;
  id: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  image: string;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={`relative isolate overflow-hidden rounded-[26px] bg-[#4a1d41] ${className}`}>
      <div className="absolute inset-y-0 left-0 w-full sm:w-[48%]" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[#4a1d41]/60 sm:bg-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-[#4a1d41]/40 sm:to-[#4a1d41]" />
      </div>
      <div className="relative flex flex-col gap-5 px-6 py-8 sm:ml-[40%] sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-10">
        <div>
          <h2 id={id} className={`${brandSerif.className} text-[26px] font-medium italic leading-tight text-[#FBF3F6] sm:text-[31px]`}>
            {title}
          </h2>
          <p className="mt-2 text-[15.5px] text-[#F7EAF2]/90">{text}</p>
        </div>
        <Link
          href={cta.href}
          className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-3 self-start rounded-full px-7 text-[16px] font-semibold shadow-[0_10px_26px_-12px_rgba(0,0,0,0.6)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4a1d41] lg:self-center ${THEME[tab].ctaBtn}`}
        >
          {cta.label}
          <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
