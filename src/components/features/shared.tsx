"use client";

/**
 * Briques communes aux pages publiques rangées par univers
 * (/women/…, /40plus/…) et aux pages communes du portail
 * (/fonctionnalites, /comment-ca-marche, /faq, /securite) :
 * couleurs, icônes du kit, héros prune avec fil d'Ariane, bannière finale,
 * accès croisés vers l'autre univers.
 */

import type { ReactNode } from "react";
import Link from "next/link";

import { brandSerif } from "@/components/site/serif";

export type UniverseTab = "women" | "40plus";
/** Ton d'une page : un univers, ou le portail commun. */
export type PageTone = UniverseTab | "portal";

/** Kit public/SferaLuna_Fonctionnalites_Assets_Individuels. */
export const FK = "/SferaLuna_Fonctionnalites_Assets_Individuels";

/** Nom, accueil et public de chaque univers. */
export const UNIVERSE: Record<UniverseTab, { short: string; home: string; audience: string }> = {
  women: { short: "Women", home: "/women", audience: "Rencontres entre femmes, dès 18 ans" },
  "40plus": { short: "40+", home: "/40plus", audience: "Tous genres et orientations, dès 40 ans" },
};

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
    border: "border-[#E7BEDA]",
  },
  "40plus": {
    accent: "#E8BF90",
    iconColor: "#8F5E2B",
    iconBg: "bg-[#F5E6D2]",
    pill: "bg-[#F3E1C9] text-[#5a3517] hover:bg-[#EDD3B1]",
    ctaBtn: "bg-gradient-to-b from-[#EDCB98] to-[#D9AE77] text-[#3a1634]",
    placeholder: "from-[#D9B48A] via-[#A97E66] to-[#6E4A5E]",
    ring: "focus-visible:ring-[#A06B34]",
    border: "border-[#E3CBAA]",
  },
} as const;

/** Accent du héros selon le ton (portail : champagne). */
const HERO_ACCENT: Record<PageTone, string> = { women: THEME.women.accent, "40plus": THEME["40plus"].accent, portal: "#E8BF90" };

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

/** Badge « En préparation » (fonction annoncée, pas encore ouverte). */
export function SoonPill({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex h-8 w-fit items-center rounded-full border border-[#D9C3A8] bg-[#FBF1E4] px-3 text-[13px] font-medium text-[#6b4a2a] ${className}`}>
      En préparation
    </span>
  );
}

/** Fil d'Ariane : SferaLuna › univers › page. */
function Breadcrumb({ tone, current }: { tone: PageTone; current: string }) {
  const items: { href: string; label: string }[] = [{ href: "/", label: "SferaLuna" }];
  if (tone !== "portal") items.push({ href: UNIVERSE[tone].home, label: `SferaLuna ${UNIVERSE[tone].short}` });
  return (
    <nav aria-label="Fil d’Ariane" className="text-[14px] text-[#F7EAF2]/80">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item) => (
          <li key={item.href} className="flex items-center gap-2">
            <Link
              href={item.href}
              className="rounded underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EAF2]"
            >
              {item.label}
            </Link>
            <span aria-hidden className="text-[#F7EAF2]/45">
              /
            </span>
          </li>
        ))}
        <li aria-current="page" className="font-medium text-[#F7EAF2]">
          {current}
        </li>
      </ol>
    </nav>
  );
}

/**
 * Héros prune : fil d'Ariane, titre et texte à gauche, photo à droite
 * (dessous sur téléphone). `children` : actions sous le texte
 * (accès à l'autre univers, boutons).
 */
export function UniverseHero({
  tone,
  title,
  eyebrow,
  subtitle,
  intro,
  photo,
  moon = true,
  children,
}: {
  tone: PageTone;
  title: string;
  eyebrow: string;
  subtitle: string;
  intro: ReactNode;
  photo: { src: string; position?: string } | null;
  /** Lune décorative derrière le titre (à couper si le titre est long). */
  moon?: boolean;
  children?: ReactNode;
}) {
  const accent = HERO_ACCENT[tone];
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
          className={`pointer-events-none absolute top-6 hidden h-[200px] w-[200px] opacity-[0.12] mix-blend-screen xl:block ${photo ? "left-[34%]" : "right-[12%]"}`}
        />
      )}

      <div
        className={`relative mx-auto max-w-[1536px] px-5 pb-8 pt-7 sm:px-8 lg:px-[90px] lg:pb-11 lg:pt-9 ${photo ? "md:pr-[56%] lg:pr-[56%]" : ""}`}
      >
        <Breadcrumb tone={tone} current={title} />
        <p className="mt-5 flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: accent }}>
          {eyebrow}
          <span className="hidden h-px w-16 sm:block" style={{ backgroundColor: accent }} aria-hidden />
        </p>
        <h1 className={`${brandSerif.className} mt-3 text-[44px] font-semibold leading-none text-[#FBF3F6] sm:text-[58px] lg:text-[66px]`}>
          {title}
        </h1>
        <p className={`${brandSerif.className} mt-3 text-[23px] font-medium italic leading-tight sm:text-[28px]`} style={{ color: accent }}>
          {subtitle}
        </p>
        <p className="mt-4 max-w-[560px] text-[15.5px] leading-relaxed text-[#F7EAF2]/90">{intro}</p>
        {children}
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

/**
 * Accès à la même page dans l'autre univers, ou à la vue d'ensemble commune.
 * Lien discret sous le texte du héros.
 */
export function CrossLinks({ links }: { links: { href: string; label: string; tone?: PageTone }[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-2.5">
      {links.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#F7EAF2]/30 bg-black/15 px-4 text-[14.5px] font-medium text-[#F7EAF2] transition hover:border-[#F7EAF2]/70 hover:bg-black/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EAF2]"
          >
            {l.tone && l.tone !== "portal" && (
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: THEME[l.tone].accent }} />
            )}
            {l.label}
            <span aria-hidden>→</span>
          </Link>
        </li>
      ))}
    </ul>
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

/**
 * Carte d'accès à un univers, pour les pages communes : nom, public,
 * quelques points, lien vers la page de l'univers.
 */
export function UniverseAccessCard({
  universe,
  title,
  text,
  points,
  link,
  headingLevel = "h2",
}: {
  universe: UniverseTab;
  title: string;
  text: string;
  points?: { label: string; soon?: boolean; icon?: string }[];
  link: { href: string; label: string };
  headingLevel?: "h2" | "h3";
}) {
  const theme = THEME[universe];
  const Heading = headingLevel;
  return (
    <article className={`flex flex-col rounded-[24px] border ${theme.border} bg-[#FCF7F8] p-6 shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)] sm:p-7`}>
      <p className="text-[13.5px] font-medium text-[#6d5468]">{UNIVERSE[universe].audience}</p>
      <Heading className={`${brandSerif.className} mt-1.5 text-[30px] font-semibold leading-tight text-[#3a1634] sm:text-[34px]`}>
        SferaLuna <em style={{ color: theme.iconColor }}>{UNIVERSE[universe].short}</em>
        <span className="sr-only"> : {title}</span>
      </Heading>
      <p className="mt-2 text-[15.5px] leading-relaxed text-[#5b4658]">{text}</p>
      {points && points.length > 0 && (
        <ul className="mt-5 divide-y divide-[#EAD9E1] border-y border-[#EAD9E1]">
          {points.map((p) => (
            <li key={p.label} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3">
              {p.icon && (
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${theme.iconBg}`}>
                  <MaskIcon name={p.icon} color={theme.iconColor} className="h-[18px] w-[18px]" />
                </span>
              )}
              <span className="min-w-0 flex-1 text-[15px] font-medium text-[#3a1634]">{p.label}</span>
              {p.soon && <SoonPill className="h-7" />}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-6">
        <Link
          href={link.href}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-[15px] font-semibold transition ${theme.pill} focus-visible:outline-none focus-visible:ring-2 ${theme.ring} focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF7F8]`}
        >
          {link.label}
          <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}

/** Question / réponse dépliable (élément natif : clavier et lecteurs d'écran). */
export function FaqItem({ id, question, children }: { id?: string; question: string; children: ReactNode }) {
  return (
    <details id={id} className="group scroll-mt-28 rounded-2xl border border-[#EAD9E1] bg-[#FCF7F8] open:border-[#D8B9CC] open:bg-white">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-3 text-[16px] font-semibold text-[#3a1634] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A24C8E] [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{question}</span>
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D8B9CC] text-[18px] leading-none text-[#7a4a6e] transition-transform group-open:rotate-45 motion-reduce:transition-none"
        >
          +
        </span>
      </summary>
      <div className="px-5 pb-5 text-[15px] leading-relaxed text-[#5b4658]">{children}</div>
    </details>
  );
}

/** Lien de texte dans le corps d'une page claire. */
export function TextLink({ href, children, tone = "portal" }: { href: string; children: ReactNode; tone?: PageTone }) {
  const color = tone === "40plus" ? THEME["40plus"].iconColor : tone === "women" ? THEME.women.iconColor : "#7a3b6c";
  return (
    <Link
      href={href}
      className="rounded font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      style={{ color }}
    >
      {children}
    </Link>
  );
}

/** Conteneur standard du corps des pages claires. */
export const BODY = "mx-auto max-w-[1536px] px-4 pb-10 pt-8 sm:px-6 lg:pb-12 xl:px-8";
/** Fond et texte des pages claires. */
export const MAIN = "bg-[#F5EEEC] pt-16 text-[#3a1634] [font-variant-numeric:lining-nums] lg:pt-[84px]";
