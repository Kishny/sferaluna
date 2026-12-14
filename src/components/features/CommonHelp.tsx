"use client";

/**
 * Pages d'aide communes du portail SferaLuna :
 * - /faq      : questions qui concernent les deux univers, puis accès aux
 *               FAQ de chaque univers (/women/faq, /40plus/faq) ;
 * - /securite : ce qui protège tous les membres, puis accès aux pages
 *               Sécurité de chaque univers (/women/securite, /40plus/securite).
 *
 * Les réponses décrivent le fonctionnement réel. Ce qui n'est pas encore
 * ouvert dans 40+ (messagerie, signalement) est dit comme tel.
 *
 * Anciennes ancres : #moderation et #signalement existent toujours sur
 * /securite (liens des CGU). Les anciennes ancres de questions (#faq-…)
 * renvoient vers /women/faq, où ces questions se trouvent désormais.
 */

import { useEffect, type ReactNode } from "react";

import Header from "@/components/Header";
import { brandSerif } from "@/components/site/serif";

import { BODY, CrossLinks, FaqItem, MAIN, MaskIcon, SoonPill, TextLink, UniverseAccessCard, UniverseHero } from "./shared";

/* ───────────────────────── FAQ commune ───────────────────────── */

const GENERAL_FAQ: { id: string; question: string; answer: ReactNode }[] = [
  {
    id: "univers",
    question: "Quelle différence entre SferaLuna Women et SferaLuna 40+ ?",
    answer:
      "SferaLuna Women réunit les femmes qui aiment les femmes, dès 18 ans. SferaLuna 40+ s’adresse aux adultes de 40 ans et plus, quels que soient leur genre et leur orientation. Chaque univers a ses fonctionnalités, ses conditions d’accès et ses profils.",
  },
  {
    id: "deux-univers",
    question: "Puis-je être membre des deux univers ?",
    answer:
      "Oui, si vous remplissez les conditions de chacun. Vous gardez un seul compte et créez un profil distinct dans chaque univers. Membre de Women, vous pouvez rejoindre 40+ depuis Mon compte, onglet « Mes univers ».",
  },
  {
    id: "separation",
    question: "Mes photos et mes conversations passent-elles d’un univers à l’autre ?",
    answer:
      "Non. Profils, photos, conversations et réglages restent propres à chaque univers. Rien n’est copié d’un univers à l’autre.",
  },
  {
    id: "verification",
    question: "Pourquoi dois-je vérifier mon identité ?",
    answer:
      "Pour que chaque membre soit une vraie personne et ait l’âge requis par son univers. La vérification se fait avec une pièce d’identité et un selfie en direct, par notre prestataire Stripe Identity. Nous en retenons votre date de naissance, qui n’est jamais affichée.",
  },
  {
    id: "connexion",
    question: "Comment me connecter ?",
    answer: "Avec votre e-mail et votre mot de passe, ou avec Google ou Apple. Le même compte vous connecte à tous vos univers.",
  },
  {
    id: "tarifs",
    question: "SferaLuna est-il payant ?",
    answer: (
      <>
        Vous pouvez commencer gratuitement. Les offres payantes (Essentiel, Premium et Elite) concernent SferaLuna Women :{" "}
        <TextLink href="/women/tarifs" tone="women">
          voir les tarifs
        </TextLink>
        . SferaLuna 40+ ne propose pas d’offre payante pour le moment.
      </>
    ),
  },
  {
    id: "quitter",
    question: "Comment quitter un univers ou supprimer mon compte ?",
    answer:
      "Vous pouvez quitter SferaLuna 40+ depuis les paramètres de votre espace 40+ : votre profil 40+ est supprimé et votre compte reste actif. Pour supprimer tout votre compte : Mon compte → Sécurité → Supprimer mon compte, ou depuis les paramètres de votre espace 40+. Cette suppression est définitive.",
  },
  {
    id: "contact",
    question: "Comment contacter l’équipe ?",
    answer: (
      <>
        Par le <TextLink href="/contact">formulaire de contact</TextLink> ou à{" "}
        <a href="mailto:contact@sferaluna.com" className="font-semibold text-[#7a3b6c] underline underline-offset-4">
          contact@sferaluna.com
        </a>
        . Nous répondons sous 24 à 48 h.
      </>
    ),
  },
];

export function FaqHub() {
  useEffect(() => {
    // Anciennes ancres de la FAQ (questions Women) : /faq#faq-… → /women/faq#faq-…
    const anchor = window.location.hash.slice(1);
    if (anchor.startsWith("faq-")) window.location.replace(`/women/faq#${anchor}`);
  }, []);

  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="portal"
          title="Questions fréquentes"
          eyebrow="Centre d’aide SferaLuna"
          subtitle="Les réponses communes aux deux univers."
          intro="Compte, vérification, univers et données : ce qui vaut pour tous les membres. Les questions propres à chaque univers ont leur page."
          photo={null}
        >
          <CrossLinks
            links={[
              { href: "/women/faq", label: "FAQ Women", tone: "women" },
              { href: "/40plus/faq", label: "FAQ 40+", tone: "40plus" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          <section aria-labelledby="questions-generales" className="max-w-[880px]">
            <h2 id="questions-generales" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Questions générales
            </h2>
            <div className="mt-6 space-y-3">
              {GENERAL_FAQ.map((f) => (
                <FaqItem key={f.id} id={f.id} question={f.question}>
                  {f.answer}
                </FaqItem>
              ))}
            </div>
          </section>

          <section aria-labelledby="faq-univers" className="mt-12">
            <h2 id="faq-univers" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Les questions de chaque univers
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:gap-6">
              <UniverseAccessCard
                universe="women"
                headingLevel="h3"
                title="questions fréquentes"
                text="Profil, Affinités de la semaine, abonnements, Mode Fantôme, événements et suppression du compte."
                link={{ href: "/women/faq", label: "La FAQ Women" }}
              />
              <UniverseAccessCard
                universe="40plus"
                headingLevel="h3"
                title="questions fréquentes"
                text="Accès dès 40 ans, vérification de l’âge, informations sensibles et ouverture progressive des fonctions."
                link={{ href: "/40plus/faq", label: "La FAQ 40+" }}
              />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

/* ───────────────────────── Sécurité commune ───────────────────────── */

type Block = { id: string; icon: string; title: string; body: ReactNode; soon40?: string };

const SAFETY: Block[] = [
  {
    id: "verification",
    icon: "shield-check",
    title: "Des membres vérifiés",
    body: "Chaque membre vérifie son identité avec une pièce d’identité et un selfie en direct. L’âge requis est ainsi contrôlé : 18 ans pour Women, 40 ans pour 40+. Votre date de naissance n’est jamais affichée.",
  },
  {
    id: "donnees",
    icon: "lock",
    title: "Des univers séparés",
    body: (
      <>
        Rien ne passe d’un univers à l’autre : ni profil, ni photos, ni conversations. Vous pouvez quitter un univers ou supprimer
        votre compte à tout moment. Le détail : <TextLink href="/confidentialite">politique de confidentialité</TextLink>.
      </>
    ),
  },
  {
    id: "moderation",
    icon: "users",
    title: "Une modération humaine",
    body: "Dans SferaLuna Women, un filtre bloque les messages clairement abusifs et crée un signalement. Chaque signalement est examiné par une personne de l’équipe, et un compte peut être suspendu.",
    soon40: "Dans SferaLuna 40+, la messagerie n’est pas encore ouverte : la modération s’y appliquera dès son ouverture.",
  },
  {
    id: "signalement",
    icon: "filter",
    title: "Signaler ou bloquer",
    body: "Un signalement est confidentiel : la personne signalée ne sait pas qui l’a signalée. Bloquer un profil le fait disparaître de votre expérience.",
    soon40: "Disponible dans SferaLuna Women. Dans SferaLuna 40+, avec l’ouverture des échanges.",
  },
];

const ADVICE = [
  "Pour un premier rendez-vous, choisissez un lieu public et prévenez une personne de confiance.",
  "Ne transmettez jamais d’argent ni de coordonnées bancaires à un autre membre.",
  "Gardez vos échanges sur SferaLuna tant que la confiance n’est pas installée.",
  "Signalez toute demande insistante ou suspecte : l’équipe l’examine.",
];

export function SecurityHub() {
  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="portal"
          title="Sécurité"
          eyebrow="SferaLuna"
          subtitle="Des rencontres sereines, dans chaque univers."
          intro="Ce qui protège tous les membres de SferaLuna, puis les règles et les outils propres à chaque univers."
          photo={null}
        >
          <CrossLinks
            links={[
              { href: "/women/securite", label: "Sécurité Women", tone: "women" },
              { href: "/40plus/securite", label: "Sécurité 40+", tone: "40plus" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          <h2 className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>Ce qui protège tous les membres</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:gap-5">
            {SAFETY.map((b) => (
              <section
                key={b.id}
                id={b.id}
                aria-labelledby={`${b.id}-titre`}
                className="flex scroll-mt-28 gap-4 rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] p-5 sm:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1E2EA]">
                  <MaskIcon name={b.icon} color="#7a3b6c" />
                </span>
                <div>
                  <h3 id={`${b.id}-titre`} className={`${brandSerif.className} text-[23px] font-semibold leading-tight`}>
                    {b.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#5b4658]">{b.body}</p>
                  {b.soon40 && (
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-[14.5px] leading-snug text-[#6b4a2a]">
                      <SoonPill className="h-7" />
                      <span>{b.soon40}</span>
                    </p>
                  )}
                </div>
              </section>
            ))}
          </div>

          <section aria-labelledby="conseils-titre" id="conseils" className="mt-10 scroll-mt-28 rounded-[26px] bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_45%,#3c1736_100%)] px-6 py-8 text-[#F7EAF2] sm:px-10 lg:py-10">
            <h2 id="conseils-titre" className={`${brandSerif.className} text-[28px] font-semibold leading-tight sm:text-[34px]`}>
              Les bons réflexes
            </h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {ADVICE.map((a) => (
                <li key={a} className="flex gap-3 border-t border-white/15 pt-4 text-[15.5px] leading-relaxed text-[#F7EAF2]/90">
                  <MaskIcon name="check" color="#E8BF90" className="mt-1 h-4 w-4" />
                  {a}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="securite-univers" className="mt-12">
            <h2 id="securite-univers" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              La sécurité dans chaque univers
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:gap-6">
              <UniverseAccessCard
                universe="women"
                headingLevel="h3"
                title="sécurité"
                text="Badge de vérification, quatre niveaux de visibilité, Mode Fantôme, filtre anti-harcèlement, signalement et blocage."
                link={{ href: "/women/securite", label: "La sécurité dans Women" }}
              />
              <UniverseAccessCard
                universe="40plus"
                headingLevel="h3"
                title="sécurité"
                text="Âge vérifié, informations sensibles masquées par défaut, profil séparé, choix de qui pourra vous écrire."
                link={{ href: "/40plus/securite", label: "La sécurité dans 40+" }}
              />
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
