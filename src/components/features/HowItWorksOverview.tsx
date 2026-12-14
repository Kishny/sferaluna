"use client";

/**
 * /comment-ca-marche — fonctionnement général de SferaLuna (portail) :
 * un compte, le choix d'un univers, la vérification d'identité, un profil
 * par univers ; puis l'accès au parcours détaillé de chaque univers
 * (/women/comment-ca-marche, /40plus/comment-ca-marche).
 */

import Header from "@/components/Header";
import { brandSerif } from "@/components/site/serif";

import { BODY, CrossLinks, MAIN, MaskIcon, UniverseAccessCard, UniverseHero } from "./shared";

const STEPS = [
  {
    icon: "mail",
    title: "Créez votre compte",
    text: "Une seule fois, avec votre e-mail, Google ou Apple. Ce compte vous sert dans tous les univers.",
  },
  {
    icon: "compass",
    title: "Choisissez votre univers",
    text: "SferaLuna Women, pour les femmes qui aiment les femmes, dès 18 ans. SferaLuna 40+, dès 40 ans, tous genres et orientations.",
  },
  {
    icon: "shield-check",
    title: "Vérifiez votre identité",
    text: "Pièce d’identité et selfie en direct. Votre date de naissance confirme votre âge ; elle n’est jamais affichée.",
  },
  {
    icon: "user-circle",
    title: "Composez votre profil",
    text: "Un profil propre à cet univers, avec ses photos, ses réglages et ses conversations.",
  },
];

const PRINCIPLES = [
  { icon: "user-circle", title: "Un seul compte", text: "Vous vous connectez une fois. Votre identité est vérifiée une fois, pour tous vos univers." },
  { icon: "home", title: "Un profil par univers", text: "Chaque univers a son propre profil, ses propres conversations et ses propres réglages." },
  { icon: "lock", title: "Rien n’est partagé sans vous", text: "Rejoindre un second univers est un choix. Vos photos et vos échanges n’y sont jamais copiés." },
];

export default function HowItWorksOverview() {
  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="portal"
          title="Comment ça marche"
          eyebrow="SferaLuna"
          subtitle="Un compte, deux univers, un profil dans chacun."
          intro="SferaLuna réunit deux univers de rencontre. Voici ce qui est commun à tous, puis le parcours propre à chaque univers."
          photo={null}
        >
          <CrossLinks
            links={[
              { href: "/women/comment-ca-marche", label: "Le parcours Women", tone: "women" },
              { href: "/40plus/comment-ca-marche", label: "Le parcours 40+", tone: "40plus" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          {/* ───────────── Fonctionnement général ───────────── */}
          <section aria-labelledby="general-titre">
            <h2 id="general-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Le fonctionnement général
            </h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
              {STEPS.map((step, i) => (
                <li
                  key={step.title}
                  className="flex flex-col rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] p-5 shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)]"
                >
                  <div className="flex items-center justify-between">
                    <span className={`${brandSerif.className} text-[44px] font-semibold leading-none text-[#7a3b6c]`} aria-hidden>
                      {i + 1}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1E2EA]">
                      <MaskIcon name={step.icon} color="#7a3b6c" />
                    </span>
                  </div>
                  <h3 className={`${brandSerif.className} mt-4 text-[22px] font-semibold leading-tight`}>
                    <span className="sr-only">Étape {i + 1} : </span>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-snug text-[#5b4658]">{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ───────────── Parcours de chaque univers ───────────── */}
          <section aria-labelledby="parcours-titre" className="mt-12">
            <h2 id="parcours-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Le parcours de chaque univers
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:gap-6">
              <UniverseAccessCard
                universe="women"
                headingLevel="h3"
                title="parcours"
                text="Cinq étapes, du compte à la rencontre, à votre rythme."
                points={[
                  { label: "Composer son profil et choisir qui le voit", icon: "user-circle" },
                  { label: "Découvrir ses affinités", icon: "affinites" },
                  { label: "Échanger après un intérêt réciproque", icon: "message" },
                  { label: "Se rencontrer : VibePlanner, LunaGather", icon: "lunagather" },
                ]}
                link={{ href: "/women/comment-ca-marche", label: "Le parcours Women" }}
              />
              <UniverseAccessCard
                universe="40plus"
                headingLevel="h3"
                title="parcours"
                text="Un compte, une vérification, un profil ; les rencontres ouvrent ensuite, progressivement."
                points={[
                  { label: "Vérifier son identité et ses 40 ans", icon: "shield-check" },
                  { label: "Composer un profil complet", icon: "user-circle" },
                  { label: "Choisir ce que l’on montre", icon: "lock" },
                  { label: "Rencontrer à son rythme", icon: "progression", soon: true },
                ]}
                link={{ href: "/40plus/comment-ca-marche", label: "Le parcours 40+" }}
              />
            </div>
          </section>

          {/* ───────────── Commun aux deux univers ───────────── */}
          <section
            aria-labelledby="maison-titre"
            className="mt-12 rounded-[26px] bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_45%,#3c1736_100%)] px-6 py-8 text-[#F7EAF2] sm:px-10 lg:py-10"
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
        </div>
      </main>
    </>
  );
}
