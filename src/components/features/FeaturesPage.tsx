"use client";

/**
 * /fonctionnalites — maquette « Fonctionnalités SferaLuna Women » (déc. 2026),
 * avec un onglet par univers.
 *
 * - Women (par défaut) : les sept fonctionnalités disponibles, chacune
 *   avec un lien vers la page qui la porte.
 * - 40+ (?univers=40plus) : ce qui est disponible aujourd'hui (profil,
 *   vérification, confidentialité) et ce qui ouvre progressivement, marqué
 *   « En préparation » sans lien : rien n'est simulé.
 *
 * Visuels : kit public/SferaLuna_Fonctionnalites_Assets_Individuels.
 * Les emplacements photo sont centralisés dans VISUALS : remplacer un chemin
 * suffit pour installer la photo définitive, sans toucher aux cartes.
 * Les personnes des photos sont fictives et ne sont jamais présentées comme
 * des membres.
 */

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

export type UniverseTab = "women" | "40plus";

const FK = "/SferaLuna_Fonctionnalites_Assets_Individuels";

/** Un visuel : chemin + point focal (object-position) pour le recadrage étroit des cartes. */
type Visual = { src: string; position?: string } | null;

/**
 * Emplacements photo, par univers. `null` = visuel provisoire dessiné
 * (dégradé + icône) en attendant la photo.
 * Encore provisoire : la photo 40+ du héros (extrait de maquette en basse
 * résolution).
 */
const VISUALS: Record<UniverseTab, Record<string, Visual>> = {
  women: {
    hero: { src: `${FK}/02_photos/women-deux-femmes.webp` },
    explorer: { src: `${FK}/02_photos/explorer-portrait-femme.webp`, position: "46% 35%" },
    affinites: { src: `${FK}/02_photos/affinites-femmes-cafe.webp`, position: "50% 30%" },
    messages: { src: `${FK}/02_photos/messages-telephone.webp`, position: "52% 40%" },
    lunagather: { src: `${FK}/02_photos/lunagather-rencontre-femmes-compact.webp`, position: "40% 50%" },
    vibeplanner: { src: `${FK}/02_photos/vibeplanner-carnet-cafe.webp`, position: "32% 50%" },
    vibementor: { src: `${FK}/02_photos/vibementor-livres-carnet.webp`, position: "48% 50%" },
    vibesphere: { src: `${FK}/02_photos/vibesphere-moodboard.webp`, position: "50% 45%" },
    cta: { src: `${FK}/01_hero/hero-lune-fleurs-1280.webp` },
  },
  "40plus": {
    hero: { src: `${FK}/02_photos/40plus-couple-extrait-maquette.webp` },
    profil: { src: `${FK}/02_photos/01-profil-40plus.webp`, position: "50% 30%" },
    verification: { src: `${FK}/02_photos/02-verification-identite-40plus.webp`, position: "50% 35%" },
    confidentialite: { src: `${FK}/02_photos/03-confidentialite-40plus.webp`, position: "50% 30%" },
    lifematch: { src: `${FK}/02_photos/04-lifematch-40plus.webp` },
    affinites: { src: `${FK}/02_photos/05-affinites-semaine-40plus.webp` },
    rencontres: { src: `${FK}/02_photos/06-rencontres-progressives-40plus.webp` },
    cercles: { src: `${FK}/02_photos/07-luna-cercles-moments-40plus.webp` },
    cta: { src: `${FK}/01_hero/hero-lune-terrasse-1280.webp` },
  },
};

type Feature = {
  key: string;
  title: string;
  text: string;
  icon: string;
  cta?: { label: string; href: string };
  soon?: boolean;
};

type UniverseContent = {
  eyebrow: string;
  subtitle: string;
  intro: string;
  featured: Feature[];
  more: Feature[];
  ctaTitle: string;
  ctaText: string;
  ctaGuest: { label: string; href: string };
  ctaMember: { label: string; href: string };
};

const CONTENT: Record<UniverseTab, UniverseContent> = {
  women: {
    eyebrow: "SferaLuna Women",
    subtitle: "Des outils pensés pour des rencontres sincères entre femmes.",
    intro:
      "Découvrez toutes les fonctionnalités de SferaLuna Women, pour échanger, partager, vous rencontrer et vivre des expériences qui vous ressemblent.",
    featured: [
      {
        key: "explorer",
        title: "Explorer",
        text: "Parcourez des profils authentiques près de chez vous et ailleurs, selon vos envies.",
        icon: "search",
        cta: { label: "Découvrir des profils", href: "/explorer" },
      },
      {
        key: "affinites",
        title: "Affinités de la semaine",
        text: "Chaque semaine, une sélection personnalisée de profils compatibles avec vos affinités, jusqu’à six.",
        icon: "affinites",
        cta: { label: "Voir ma sélection", href: "/circle" },
      },
      {
        key: "messages",
        title: "Messages",
        text: "Échangez en toute simplicité et faites de belles rencontres à votre rythme.",
        icon: "message",
        cta: { label: "Commencer à échanger", href: "/messages" },
      },
    ],
    more: [
      {
        key: "lunagather",
        title: "LunaGather",
        text: "Participez à des sorties et événements pour rencontrer d’autres membres en vrai.",
        icon: "lunagather",
        cta: { label: "Voir les événements", href: "/evenements" },
      },
      {
        key: "vibeplanner",
        title: "VibePlanner",
        text: "Proposez une idée de sortie à un match — dîner, culture, nature, bien-être… — et décidez-en ensemble.",
        icon: "vibeplanner",
        cta: { label: "Explorer les idées", href: "/vibeplanner" },
      },
      {
        key: "vibementor",
        title: "VibeMentor",
        text: "Posez vos questions et partagez vos conseils avec la communauté, pour des rencontres plus alignées.",
        icon: "vibementor",
        cta: { label: "Découvrir VibeMentor", href: "/vibementor" },
      },
      {
        key: "vibesphere",
        title: "VibeSphere",
        text: "Votre espace inspirant pour exprimer vos envies, suivre vos humeurs, vos rituels et vos inspirations du moment.",
        icon: "vibesphere",
        cta: { label: "Entrer dans la VibeSphere", href: "/vibesphere" },
      },
    ],
    ctaTitle: "Prête à profiter pleinement de SferaLuna Women ?",
    ctaText: "Rejoignez une communauté bienveillante, active et engagée.",
    ctaGuest: { label: "Créer mon profil", href: "/auth?mode=register&univers=women" },
    ctaMember: { label: "Mon espace Women", href: "/mon-compte" },
  },
  "40plus": {
    eyebrow: "SferaLuna 40+",
    subtitle: "Des outils pensés pour des rencontres sereines, à partir de 40 ans.",
    intro:
      "Ce qui est disponible dès aujourd’hui, et ce qui ouvre progressivement. Chaque fonction ouvre lorsqu’elle a été testée : rien n’est simulé.",
    featured: [
      {
        key: "profil",
        title: "Un profil qui vous ressemble",
        text: "Intentions, mode de vie, valeurs et centres d’intérêt : un profil complet, distinct de tout autre univers.",
        icon: "user-circle",
        cta: { label: "Composer mon profil", href: "/40plus/inscription" },
      },
      {
        key: "verification",
        title: "Vérification d’identité",
        text: "Pièce d’identité et selfie en direct. Votre date de naissance confirme l’accès ; elle n’est jamais affichée.",
        icon: "shield-check",
        cta: { label: "Vérifier mon identité", href: "/40plus/inscription" },
      },
      {
        key: "confidentialite",
        title: "Confidentialité choisie",
        text: "Genre, orientation et situation restent masqués tant que vous ne décidez pas de les montrer.",
        icon: "lock",
        cta: { label: "Voir comment", href: "/40plus#vie-privee" },
      },
    ],
    more: [
      {
        key: "lifematch",
        title: "LifeMatch et découverte",
        text: "Des profils proposés selon vos intentions et vos valeurs, avec l’explication de chaque suggestion.",
        icon: "life-match",
        soon: true,
      },
      {
        key: "affinites",
        title: "Affinités de la semaine",
        text: "Jusqu’à six profils compatibles chaque semaine. Jamais de faux profils pour compléter.",
        icon: "affinites",
        soon: true,
      },
      {
        key: "rencontres",
        title: "Rencontres progressives",
        text: "Premier message, échange, puis rendez-vous dans un lieu public, chaque étape avec votre accord.",
        icon: "message",
        soon: true,
      },
      {
        key: "cercles",
        title: "Luna Cercles et Moments",
        text: "Des groupes d’intérêts modérés et des événements entre membres : dîners, balades, ateliers.",
        icon: "users",
        soon: true,
      },
    ],
    ctaTitle: "Envie de rejoindre SferaLuna 40+ ?",
    ctaText: "Créez votre compte, vérifiez votre identité et composez votre profil.",
    ctaGuest: { label: "Rejoindre 40+", href: "/auth?mode=register&univers=40plus" },
    ctaMember: { label: "Mon espace 40+", href: "/40plus/inscription" },
  },
};

/** Couleurs par univers (palette Prune Nocturne & Rose Champagne). */
const THEME = {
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
    iconColor: "#A06B34",
    iconBg: "bg-[#F5E6D2]",
    pill: "bg-[#F3E1C9] text-[#5a3517] hover:bg-[#EDD3B1]",
    ctaBtn: "bg-gradient-to-b from-[#EDCB98] to-[#D9AE77] text-[#3a1634]",
    placeholder: "from-[#D9B48A] via-[#A97E66] to-[#6E4A5E]",
    ring: "focus-visible:ring-[#A06B34]",
  },
} as const;

/** Icône du kit teintée par CSS (masque) : une seule source SVG, toutes les couleurs. */
function MaskIcon({ name, color, className = "h-5 w-5" }: { name: string; color: string; className?: string }) {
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

function FeatureVisual({ visual, tab, icon }: { visual: Visual; tab: UniverseTab; icon: string }) {
  if (visual) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={visual.src}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={visual.position ? { objectPosition: visual.position } : undefined}
      />
    );
  }
  // Visuel provisoire dessiné, en attendant la photo.
  return (
    <div className={`relative flex h-full w-full items-center justify-center bg-gradient-to-br ${THEME[tab].placeholder}`}>
      <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15" aria-hidden />
      <span className="absolute -bottom-8 left-2 h-20 w-32 rounded-[50%] bg-white/10" aria-hidden />
      <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/50 bg-white/15">
        <MaskIcon name={icon} color="#FFF7FB" className="h-8 w-8" />
      </span>
    </div>
  );
}

function FeatureCard({ feature, tab, size, className = "" }: { feature: Feature; tab: UniverseTab; size: "lg" | "md"; className?: string }) {
  const theme = THEME[tab];
  const visual = VISUALS[tab][feature.key] ?? null;
  const headingId = `feat-${tab}-${feature.key}`;
  return (
    <article
      aria-labelledby={headingId}
      className={`flex flex-col overflow-hidden rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)] ${className}`}
    >
      {/* Image entière ou presque : format paysage, comme les photos (16:9). */}
      <div className={`relative w-full shrink-0 overflow-hidden ${size === "lg" ? "aspect-[16/9] xl:aspect-[2/1]" : "aspect-[16/9]"}`}>
        <FeatureVisual visual={visual} tab={tab} icon={feature.icon} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <h3 id={headingId} className="flex items-center gap-2.5">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}>
            <MaskIcon name={feature.icon} color={theme.iconColor} />
          </span>
          <span className={`${brandSerif.className} font-semibold leading-tight text-[#3a1634] ${size === "lg" ? "text-[22px] sm:text-[24px]" : "text-[21px]"}`}>
            {feature.title}
          </span>
        </h3>
        <p className="mt-2.5 text-[14.5px] leading-snug text-[#5b4658]">{feature.text}</p>
        <div className="mt-auto pt-4">
          {feature.soon ? (
            <span className="inline-flex h-9 items-center rounded-full border border-[#D9C3A8] bg-[#FBF1E4] px-3.5 text-[13px] font-medium text-[#6b4a2a]">
              En préparation
            </span>
          ) : feature.cta ? (
            <Link
              href={feature.cta.href}
              className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-semibold transition ${theme.pill} focus-visible:outline-none focus-visible:ring-2 ${theme.ring} focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF7F8]`}
            >
              {feature.cta.label}
              <span aria-hidden>→</span>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const TABS: { id: UniverseTab; label: string }[] = [
  { id: "women", label: "Women" },
  { id: "40plus", label: "40+" },
];

export default function FeaturesPage({ initial }: { initial: UniverseTab }) {
  const [tab, setTab] = useState<UniverseTab>(initial);
  const loggedIn = useIsLoggedIn();
  const tabRefs = useRef<Record<UniverseTab, HTMLButtonElement | null>>({ women: null, "40plus": null });
  const c = CONTENT[tab];
  const theme = THEME[tab];
  const cta = loggedIn ? c.ctaMember : c.ctaGuest;

  const select = useCallback((next: UniverseTab, focus = false) => {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "40plus") url.searchParams.set("univers", "40plus");
    else url.searchParams.delete("univers");
    window.history.replaceState(null, "", url.toString());
    if (focus) tabRefs.current[next]?.focus();
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      select(tab === "women" ? "40plus" : "women", true);
    } else if (e.key === "Home") {
      e.preventDefault();
      select("women", true);
    } else if (e.key === "End") {
      e.preventDefault();
      select("40plus", true);
    }
  };

  return (
    <>
      <Header />
      <main className="bg-[#F5EEEC] pt-16 text-[#3a1634] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section className="relative isolate overflow-hidden bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_40%,#3c1736_100%)]">
          <div className="absolute inset-y-0 right-0 hidden w-[54%] md:block" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={VISUALS[tab].hero?.src ?? "none"}
              src={VISUALS[tab].hero?.src ?? ""}
              alt=""
              className="h-full w-full object-cover object-[50%_30%] [mask-image:linear-gradient(90deg,transparent_0%,#000_38%)]"
            />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${FK}/05_decorations/moon-full.svg`}
            alt=""
            aria-hidden
            className="pointer-events-none absolute left-[34%] top-6 hidden h-[200px] w-[200px] opacity-[0.12] mix-blend-screen xl:block"
          />

          <div className="relative mx-auto max-w-[1536px] px-5 pb-8 pt-8 sm:px-8 md:pr-[56%] lg:px-[90px] lg:pb-11 lg:pt-10 lg:pr-[56%]">
            <p className="flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
              {c.eyebrow}
              <span className="hidden h-px w-16 sm:block" style={{ backgroundColor: theme.accent }} aria-hidden />
            </p>
            <h1 className={`${brandSerif.className} mt-3 text-[44px] font-semibold leading-none text-[#FBF3F6] sm:text-[58px] lg:text-[66px]`}>
              Fonctionnalités
            </h1>
            <p
              className={`${brandSerif.className} mt-3 text-[23px] font-medium italic leading-tight sm:text-[28px]`}
              style={{ color: theme.accent }}
            >
              {c.subtitle}
            </p>
            <p className="mt-4 max-w-[520px] text-[15.5px] leading-relaxed text-[#F7EAF2]/90">{c.intro}</p>

            <div
              role="tablist"
              aria-label="Univers"
              onKeyDown={onKeyDown}
              className="mt-6 inline-flex rounded-full border border-white/20 bg-black/20 p-1"
            >
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    ref={(el) => {
                      tabRefs.current[t.id] = el;
                    }}
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={active}
                    aria-controls="panel-fonctionnalites"
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(t.id)}
                    className={`h-10 rounded-full px-5 text-[15px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EAF2] ${
                      active
                        ? t.id === "women"
                          ? "bg-[#E7A9D6] text-[#3a1634]"
                          : "bg-[#E8BF90] text-[#3a1634]"
                        : "text-[#F7EAF2]/85 hover:text-white"
                    }`}
                  >
                    SferaLuna <span className={`${brandSerif.className} text-[17px] italic`}>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Téléphone : photo sous le texte */}
          <div className="relative h-[200px] md:hidden" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={VISUALS[tab].hero?.src ?? ""} alt="" className="h-full w-full object-cover object-[50%_30%]" />
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#4a1d41] to-transparent" />
          </div>
        </section>

        {/* ───────────── Fonctionnalités ───────────── */}
        <div
          role="tabpanel"
          id="panel-fonctionnalites"
          aria-labelledby={`tab-${tab}`}
          className="mx-auto max-w-[1536px] px-4 pb-10 pt-6 sm:px-6 lg:px-6 lg:pb-12 xl:px-8"
        >
          <h2 className="sr-only">Fonctionnalités de SferaLuna {tab === "women" ? "Women" : "40+"}</h2>
          <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
            {c.featured.map((f) => (
              <FeatureCard key={f.key} feature={f} tab={tab} size="lg" />
            ))}
          </div>

          {tab === "40plus" && (
            <p className="mt-7 flex items-center gap-2 text-[15px] font-medium text-[#5b4658]">
              <MaskIcon name="progression" color={THEME["40plus"].iconColor} />
              Ce qui ouvre progressivement
            </p>
          )}
          <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5 ${tab === "40plus" ? "mt-3" : "mt-4 lg:mt-5"}`}>
            {c.more.map((f) => (
              <FeatureCard key={f.key} feature={f} tab={tab} size="md" />
            ))}
          </div>

          {/* ───────────── Bannière finale ───────────── */}
          <section
            aria-labelledby="cta-fonctionnalites"
            className="relative isolate mt-8 overflow-hidden rounded-[26px] bg-[#4a1d41] lg:mt-10"
          >
            <div className="absolute inset-y-0 left-0 w-full sm:w-[48%]" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={VISUALS[tab].cta?.src ?? ""} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[#4a1d41]/60 sm:bg-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-[#4a1d41]/40 sm:to-[#4a1d41]" />
            </div>
            <div className="relative flex flex-col gap-5 px-6 py-8 sm:ml-[40%] sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:py-10">
              <div>
                <h2 id="cta-fonctionnalites" className={`${brandSerif.className} text-[26px] font-medium italic leading-tight text-[#FBF3F6] sm:text-[31px]`}>
                  {c.ctaTitle}
                </h2>
                <p className="mt-2 text-[15.5px] text-[#F7EAF2]/90">{c.ctaText}</p>
              </div>
              <Link
                href={cta.href}
                className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-3 self-start rounded-full px-7 text-[16px] font-semibold shadow-[0_10px_26px_-12px_rgba(0,0,0,0.6)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4a1d41] lg:self-center ${theme.ctaBtn}`}
              >
                {cta.label}
                <span aria-hidden>→</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
