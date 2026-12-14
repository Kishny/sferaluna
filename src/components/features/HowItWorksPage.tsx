"use client";

/**
 * Page « Comment ça marche » d'un univers : /women/comment-ca-marche et
 * /40plus/comment-ca-marche. Le fonctionnement général (un compte, deux
 * univers) est sur /comment-ca-marche (HowItWorksOverview) : il n'est pas
 * répété ici, seulement rappelé par un lien.
 *
 * - Étapes numérotées (c'est une vraie séquence).
 * - Trois repères pratiques par univers.
 *
 * 40+ : la dernière étape (rencontrer) est marquée « En préparation » ;
 * rien de ce qui n'est pas livré n'est présenté comme disponible.
 */

import Link from "next/link";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

import { BODY, CrossLinks, FK, MAIN, MaskIcon, SoonPill, THEME, TextLink, UniverseCta, UniverseHero, type UniverseTab } from "./shared";

type Step = { icon: string; title: string; text: string; soon?: boolean };
type Note = { icon: string; title: string; text: string; link?: { label: string; href: string } };

type Content = {
  eyebrow: string;
  subtitle: string;
  intro: string;
  hero: { src: string; position?: string };
  stepsTitle: string;
  steps: Step[];
  notes: Note[];
  ctaTitle: string;
  ctaText: string;
  ctaGuest: { label: string; href: string };
  ctaMember: { label: string; href: string };
  ctaImage: string;
};

const CONTENT: Record<UniverseTab, Content> = {
  women: {
    eyebrow: "SferaLuna Women",
    subtitle: "Quelques étapes, à votre rythme, entre femmes.",
    intro:
      "De la création de votre compte à votre première rencontre : voici comment se déroule votre parcours sur SferaLuna Women.",
    hero: { src: `${FK}/02_photos/affinites-femmes-cafe.webp`, position: "50% 30%" },
    stepsTitle: "Votre parcours en cinq étapes",
    steps: [
      {
        icon: "mail",
        title: "Créez votre compte",
        text: "Avec votre e-mail, Google ou Apple. SferaLuna Women est réservé aux femmes majeures, dès 18 ans.",
      },
      {
        icon: "user-circle",
        title: "Composez votre profil",
        text: "Photos, quelques mots sur vous, vos centres d’intérêt et vos valeurs. Vous choisissez qui peut voir votre profil.",
      },
      {
        icon: "affinites",
        title: "Découvrez vos affinités",
        text: "Explorez librement les profils et recevez chaque semaine jusqu’à six profils compatibles.",
      },
      {
        icon: "message",
        title: "Échangez en confiance",
        text: "Un intérêt réciproque crée un match et ouvre une conversation privée.",
      },
      {
        icon: "lunagather",
        title: "Rencontrez-vous",
        text: "Proposez une sortie avec VibePlanner ou rejoignez un événement LunaGather, quand vous vous sentez prête.",
      },
    ],
    notes: [
      {
        icon: "heart",
        title: "Gratuit pour commencer",
        text: "Un profil gratuit pour découvrir ; les formules Essentiel, Premium et Elite pour aller plus loin.",
        link: { label: "Voir les tarifs", href: "/women/tarifs" },
      },
      {
        icon: "shield-check",
        title: "Vérification d’identité",
        text: "Pièce d’identité et selfie en direct. Un badge apparaît ensuite sur votre profil.",
        link: { label: "La sécurité", href: "/women/securite" },
      },
      {
        icon: "lock",
        title: "Vous gardez la main",
        text: "Visibilité du profil, Mode Fantôme (Premium et Elite), blocage et signalement à tout moment.",
        link: { label: "Les fonctionnalités", href: "/women/fonctionnalites" },
      },
    ],
    ctaTitle: "Prête à vous lancer ?",
    ctaText: "Créez votre profil en quelques minutes.",
    ctaGuest: { label: "Créer mon profil", href: "/auth?mode=register&univers=women" },
    ctaMember: { label: "Mon espace Women", href: "/mon-compte" },
    ctaImage: `${FK}/01_hero/hero-lune-fleurs-1280.webp`,
  },
  "40plus": {
    eyebrow: "SferaLuna 40+",
    subtitle: "Un parcours clair, à votre rythme, dès 40 ans.",
    intro:
      "Un compte, une vérification, un profil : voici comment rejoindre SferaLuna 40+, et ce qui ouvrira ensuite.",
    hero: { src: `${FK}/02_photos/04-lifematch-40plus.webp`, position: "50% 30%" },
    stepsTitle: "Votre parcours en quatre étapes",
    steps: [
      {
        icon: "mail",
        title: "Créez votre compte",
        text: "Avec votre e-mail, Google ou Apple. Un seul compte pour tous les univers SferaLuna.",
      },
      {
        icon: "shield-check",
        title: "Vérifiez votre identité",
        text: "Pièce d’identité et selfie en direct. Votre date de naissance confirme vos 40 ans ; elle n’est jamais affichée.",
      },
      {
        icon: "user-circle",
        title: "Composez votre profil",
        text: "Vos intentions, votre mode de vie, vos valeurs, et ce que vous acceptez de montrer.",
      },
      {
        icon: "progression",
        title: "Rencontrez à votre rythme",
        text: "La découverte des profils compatibles ouvre progressivement, une fonction après l’autre.",
        soon: true,
      },
    ],
    notes: [
      {
        icon: "users",
        title: "Déjà membre de Women ?",
        text: "Rien ne change pour vous. Rejoignez 40+ depuis Mon compte, onglet « Mes univers », avec un profil distinct.",
      },
      {
        icon: "lock",
        title: "Vos informations sensibles",
        text: "Genre, orientation et situation sont facultatifs, et masqués tant que vous ne choisissez pas de les afficher.",
        link: { label: "Vie privée", href: "/40plus/securite#vie-privee" },
      },
      {
        icon: "sparkles",
        title: "Ce qui ouvre ensuite",
        text: "LifeMatch, Affinités de la semaine, rencontres progressives, Luna Cercles et Moments.",
        link: { label: "Les fonctionnalités 40+", href: "/40plus/fonctionnalites" },
      },
    ],
    ctaTitle: "Envie de rejoindre SferaLuna 40+ ?",
    ctaText: "Créez votre compte, vérifiez votre identité et composez votre profil.",
    ctaGuest: { label: "Rejoindre 40+", href: "/auth?mode=register&univers=40plus" },
    ctaMember: { label: "Mon espace 40+", href: "/40plus/inscription" },
    ctaImage: `${FK}/01_hero/hero-lune-terrasse-1280.webp`,
  },
};

/** Accès croisés depuis le héros : l'autre univers, puis le fonctionnement général. */
const CROSS: Record<UniverseTab, { href: string; label: string; tone?: "women" | "40plus" | "portal" }[]> = {
  women: [
    { href: "/40plus/comment-ca-marche", label: "Le parcours SferaLuna 40+", tone: "40plus" },
    { href: "/comment-ca-marche", label: "Fonctionnement général", tone: "portal" },
  ],
  "40plus": [
    { href: "/women/comment-ca-marche", label: "Le parcours SferaLuna Women", tone: "women" },
    { href: "/comment-ca-marche", label: "Fonctionnement général", tone: "portal" },
  ],
};

export default function HowItWorksPage({ universe: tab }: { universe: UniverseTab }) {
  const loggedIn = useIsLoggedIn();
  const c = CONTENT[tab];
  const theme = THEME[tab];

  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone={tab}
          title="Comment ça marche"
          eyebrow={c.eyebrow}
          subtitle={c.subtitle}
          intro={c.intro}
          photo={c.hero}
          moon={false}
        >
          <CrossLinks links={CROSS[tab]} />
        </UniverseHero>

        <div className={BODY}>
          {/* ───────────── Étapes ───────────── */}
          <section aria-labelledby="etapes-titre">
            <h2 id="etapes-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              {c.stepsTitle}
            </h2>
            <ol className={`mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5 ${c.steps.length === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4"}`}>
              {c.steps.map((step, i) => (
                <li
                  key={step.title}
                  className="relative flex flex-col rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] p-5 shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`${brandSerif.className} text-[44px] font-semibold leading-none`}
                      style={{ color: theme.iconColor }}
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${theme.iconBg}`}>
                      <MaskIcon name={step.icon} color={theme.iconColor} />
                    </span>
                  </div>
                  <h3 className={`${brandSerif.className} mt-4 text-[22px] font-semibold leading-tight`}>
                    <span className="sr-only">Étape {i + 1} : </span>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-snug text-[#5b4658]">{step.text}</p>
                  {step.soon && <SoonPill className="mt-4" />}
                </li>
              ))}
            </ol>
          </section>

          {/* ───────────── Repères ───────────── */}
          <section aria-labelledby="reperes-titre" className="mt-10">
            <h2 id="reperes-titre" className="sr-only">
              Bon à savoir
            </h2>
            <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
              {c.notes.map((note) => (
                <div key={note.title} className="flex gap-4 rounded-[22px] border border-[#EAD9E1] bg-white/60 p-5">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}>
                    <MaskIcon name={note.icon} color={theme.iconColor} />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-semibold">{note.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-snug text-[#5b4658]">{note.text}</p>
                    {note.link && (
                      <Link
                        href={note.link.href}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded text-[14px] font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                        style={{ color: theme.iconColor }}
                      >
                        {note.link.label}
                        <span aria-hidden>→</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2.5 text-[15px] text-[#5b4658]">
              <MaskIcon name="home" color={theme.iconColor} />
              <span>
                Un seul compte pour tous les univers, un profil distinct dans chacun :{" "}
                <TextLink href="/comment-ca-marche" tone={tab}>
                  le fonctionnement général de SferaLuna
                </TextLink>
                .
              </span>
            </p>
          </section>

          <UniverseCta
            tab={tab}
            id="cta-comment-ca-marche"
            title={c.ctaTitle}
            text={c.ctaText}
            cta={loggedIn ? c.ctaMember : c.ctaGuest}
            image={c.ctaImage}
            className="mt-8 lg:mt-10"
          />
        </div>
      </main>
    </>
  );
}
