"use client";

/**
 * /comment-ca-marche — le parcours sur SferaLuna, avec un onglet par univers
 * (?univers=40plus pour l'onglet 40+), dans le style de /fonctionnalites.
 *
 * - Étapes numérotées (c'est une vraie séquence).
 * - Trois repères pratiques par univers.
 * - « Une seule maison, deux univers » : commun aux deux onglets.
 *
 * 40+ : la dernière étape (rencontrer) est marquée « En préparation » ;
 * rien de ce qui n'est pas livré n'est présenté comme disponible.
 */

import Link from "next/link";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

import { FK, MaskIcon, THEME, UniverseCta, UniverseHero, useUniverseTab, type UniverseTab } from "./shared";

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
        link: { label: "Voir les tarifs", href: "/tarifs" },
      },
      {
        icon: "shield-check",
        title: "Vérification d’identité",
        text: "Pièce d’identité et selfie en direct. Un badge apparaît ensuite sur votre profil.",
        link: { label: "La sécurité", href: "/securite" },
      },
      {
        icon: "lock",
        title: "Vous gardez la main",
        text: "Visibilité du profil, Mode Fantôme (Premium et Elite), blocage et signalement à tout moment.",
        link: { label: "Les fonctionnalités", href: "/fonctionnalites" },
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
        link: { label: "Vie privée", href: "/40plus#vie-privee" },
      },
      {
        icon: "sparkles",
        title: "Ce qui ouvre ensuite",
        text: "LifeMatch, Affinités de la semaine, rencontres progressives, Luna Cercles et Moments.",
        link: { label: "Les fonctionnalités 40+", href: "/fonctionnalites?univers=40plus" },
      },
    ],
    ctaTitle: "Envie de rejoindre SferaLuna 40+ ?",
    ctaText: "Créez votre compte, vérifiez votre identité et composez votre profil.",
    ctaGuest: { label: "Rejoindre 40+", href: "/auth?mode=register&univers=40plus" },
    ctaMember: { label: "Mon espace 40+", href: "/40plus/inscription" },
    ctaImage: `${FK}/01_hero/hero-lune-terrasse-1280.webp`,
  },
};

/** Commun aux deux univers (repris du portail). */
const PRINCIPLES = [
  { icon: "user-circle", title: "Un seul compte", text: "Vous vous connectez une fois. Votre identité est vérifiée une fois, pour tous vos univers." },
  { icon: "home", title: "Un profil par univers", text: "Chaque univers a son propre profil, ses propres conversations et ses propres réglages." },
  { icon: "lock", title: "Rien n’est partagé sans vous", text: "Rejoindre un second univers est un choix. Vos photos et vos échanges n’y sont jamais copiés." },
];

export default function HowItWorksPage({ initial }: { initial: UniverseTab }) {
  const [tab, select] = useUniverseTab(initial);
  const loggedIn = useIsLoggedIn();
  const c = CONTENT[tab];
  const theme = THEME[tab];

  return (
    <>
      <Header />
      <main className="bg-[#F5EEEC] pt-16 text-[#3a1634] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        <UniverseHero
          tab={tab}
          onSelect={select}
          panelId="panel-comment-ca-marche"
          title="Comment ça marche"
          eyebrow={c.eyebrow}
          subtitle={c.subtitle}
          intro={c.intro}
          photo={c.hero}
          moon={false}
        />

        <div
          role="tabpanel"
          id="panel-comment-ca-marche"
          aria-labelledby={`tab-${tab}`}
          className="mx-auto max-w-[1536px] px-4 pb-10 pt-8 sm:px-6 lg:pb-12 xl:px-8"
        >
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
                  {step.soon && (
                    <span className="mt-4 inline-flex h-8 w-fit items-center rounded-full border border-[#D9C3A8] bg-[#FBF1E4] px-3 text-[13px] font-medium text-[#6b4a2a]">
                      En préparation
                    </span>
                  )}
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
          </section>

          {/* ───────────── Commun aux deux univers ───────────── */}
          <section
            aria-labelledby="maison-titre"
            className="mt-10 rounded-[26px] bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_45%,#3c1736_100%)] px-6 py-8 text-[#F7EAF2] sm:px-10 lg:py-10"
          >
            <h2 id="maison-titre" className={`${brandSerif.className} text-[28px] font-semibold leading-tight sm:text-[34px]`}>
              Deux univers, une seule maison
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {PRINCIPLES.map((p) => (
                <div key={p.title} className="border-t border-white/15 pt-5">
                  <MaskIcon name={p.icon} color="#E8BF90" className="h-6 w-6" />
                  <h3 className={`${brandSerif.className} mt-3 text-[22px] font-semibold`}>{p.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#F7EAF2]/85">{p.text}</p>
                </div>
              ))}
            </div>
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
