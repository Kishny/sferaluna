"use client";

/**
 * Pages d'aide de SferaLuna 40+ :
 * - /40plus/faq      : questions propres à 40+ (accès, vie privée,
 *                      fonctionnement) ;
 * - /40plus/securite : vérification, vie privée (#vie-privee), et ce qui
 *                      ouvrira avec les échanges, marqué « En préparation ».
 *
 * Rien n'est présenté comme disponible s'il ne l'est pas : la messagerie,
 * le signalement et le blocage ouvrent avec les échanges.
 */

import type { ReactNode } from "react";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

import { BODY, CrossLinks, FK, FaqItem, MAIN, MaskIcon, SoonPill, THEME, TextLink, UniverseCta, UniverseHero } from "./shared";

const ACCENT = THEME["40plus"].iconColor;

function useCta() {
  const loggedIn = useIsLoggedIn();
  return loggedIn
    ? { label: "Mon espace 40+", href: "/40plus/app" }
    : { label: "Rejoindre 40+", href: "/auth?mode=register&univers=40plus" };
}

/* ───────────────────────── FAQ 40+ ───────────────────────── */

const GROUPS: { id: string; title: string; items: { id: string; question: string; answer: ReactNode }[] }[] = [
  {
    id: "acces",
    title: "Accès",
    items: [
      {
        id: "qui",
        question: "Qui peut rejoindre SferaLuna 40+ ?",
        answer:
          "Toute personne majeure âgée de 40 ans ou plus, quels que soient son genre et son orientation. L’âge est contrôlé par la vérification d’identité.",
      },
      {
        id: "age",
        question: "Comment mon âge est-il vérifié ?",
        answer:
          "Par la vérification d’identité : une pièce d’identité et un selfie en direct. Nous en retenons votre date de naissance, qui confirme vos 40 ans et n’est jamais affichée.",
      },
      {
        id: "membre-women",
        question: "Je suis déjà membre de SferaLuna Women. Que se passe-t-il ?",
        answer:
          "Rien ne change pour vous. Si vous le souhaitez, vous pouvez rejoindre 40+ depuis Mon compte, onglet « Mes univers », et y créer un profil distinct.",
      },
      {
        id: "payant",
        question: "SferaLuna 40+ est-il payant ?",
        answer: "Non. SferaLuna 40+ ne propose pas d’offre payante pour le moment.",
      },
    ],
  },
  {
    id: "vie-privee",
    title: "Vie privée",
    items: [
      {
        id: "visible",
        question: "Quelles informations sont visibles sur mon profil ?",
        answer:
          "Celles que vous choisissez. Genre, orientation et situation sont facultatifs, et restent masqués tant que vous ne décidez pas de les afficher. Votre date de naissance n’est jamais affichée.",
      },
      {
        id: "ecrire",
        question: "Qui pourra m’écrire ?",
        answer:
          "Vous le décidez dans votre profil : les personnes dont les intentions sont compatibles avec les vôtres, ou seulement après un intérêt réciproque. Ce choix s’appliquera dès l’ouverture de la messagerie.",
      },
      {
        id: "women",
        question: "Mon profil Women est-il visible dans 40+ ?",
        answer: "Non. Votre profil 40+ est distinct : ni photos, ni conversations, ni préférences ne viennent d’un autre univers.",
      },
      {
        id: "non-exclusive",
        question: "Puis-je avoir une relation non exclusive ?",
        answer:
          "Oui, si elle est consentie. Vous l’indiquez dans vos intentions, et vous choisissez si cela apparaît sur votre profil.",
      },
    ],
  },
  {
    id: "fonctionnement",
    title: "Fonctionnement",
    items: [
      {
        id: "quand",
        question: "Quand pourrai-je rencontrer d’autres membres ?",
        answer: (
          <>
            Les fonctions de découverte et de messagerie ouvrent progressivement, chacune une fois testée. Votre tableau de bord indique ce
            qui est disponible ; rien n’y est simulé.{" "}
            <TextLink href="/40plus/fonctionnalites#ouverture" tone="40plus">
              Ce qui ouvre progressivement
            </TextLink>
          </>
        ),
      },
      {
        id: "pause",
        question: "Puis-je faire une pause ou quitter SferaLuna 40+ ?",
        answer:
          "Oui, depuis les paramètres de votre espace 40+. En pause, votre profil n’est proposé à personne et vos réglages sont conservés. Quitter 40+ supprime votre profil 40+ ; votre compte SferaLuna reste actif.",
      },
    ],
  },
];

export function FortyFaq() {
  const cta = useCta();
  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="40plus"
          title="Questions fréquentes"
          eyebrow="SferaLuna 40+"
          subtitle="Accès, vie privée et ouverture des fonctions."
          intro="Les réponses propres à SferaLuna 40+. Pour le compte, la connexion et la vérification communes à tous les univers, voyez les questions générales."
          photo={{ src: `${FK}/02_photos/01-profil-40plus.webp`, position: "50% 30%" }}
          moon={false}
        >
          <CrossLinks
            links={[
              { href: "/women/faq", label: "FAQ SferaLuna Women", tone: "women" },
              { href: "/faq", label: "Questions générales", tone: "portal" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          <div className="max-w-[880px] space-y-10">
            {GROUPS.map((g) => (
              <section key={g.id} aria-labelledby={`groupe-${g.id}`}>
                <h2 id={`groupe-${g.id}`} className={`${brandSerif.className} text-[28px] font-semibold leading-tight sm:text-[32px]`}>
                  {g.title}
                </h2>
                <div className="mt-4 space-y-3">
                  {g.items.map((item) => (
                    <FaqItem key={item.id} id={item.id} question={item.question}>
                      {item.answer}
                    </FaqItem>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-10 text-[15.5px] text-[#5b4658]">
            Une autre question ? <TextLink href="/contact" tone="40plus">Écrivez-nous</TextLink>, nous répondons sous 24 à 48 h.
          </p>

          <UniverseCta
            tab="40plus"
            id="cta-faq-40"
            title="Envie de rejoindre SferaLuna 40+ ?"
            text="Créez votre compte, vérifiez votre identité et composez votre profil."
            cta={cta}
            image={`${FK}/01_hero/hero-lune-terrasse-1280.webp`}
            className="mt-8 lg:mt-10"
          />
        </div>
      </main>
    </>
  );
}

/* ───────────────────────── Sécurité 40+ ───────────────────────── */

const AVAILABLE = [
  {
    icon: "shield-check",
    title: "Identité et âge vérifiés",
    text: "Chaque membre vérifie son identité avec une pièce d’identité et un selfie en direct. Sa date de naissance confirme ses 40 ans ; elle n’est jamais affichée.",
  },
  {
    icon: "lock",
    title: "Informations sensibles masquées",
    text: "Genre, orientation et situation sont facultatifs. Ils restent masqués tant que vous ne choisissez pas de les afficher, et vous pouvez retirer votre accord à tout moment.",
  },
  {
    icon: "home",
    title: "Un profil séparé",
    text: "Rien ne vient d’un autre univers SferaLuna : ni photos, ni conversations, ni préférences.",
  },
  {
    icon: "message",
    title: "Qui pourra vous écrire",
    text: "Vous choisissez dès maintenant : les profils compatibles avec vos intentions, ou seulement après un intérêt réciproque.",
  },
];

const OPENING = [
  {
    icon: "users",
    title: "Modération des échanges",
    text: "Un filtre contre les messages abusifs et un examen humain de chaque signalement, comme dans SferaLuna Women.",
  },
  {
    icon: "filter",
    title: "Signaler et bloquer",
    text: "Signaler un comportement en toute confidentialité, bloquer un profil pour qu’il disparaisse de votre expérience.",
  },
];

export function FortySecurity() {
  const cta = useCta();
  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="40plus"
          title="Sécurité"
          eyebrow="SferaLuna 40+"
          subtitle="Votre vie privée, vos règles."
          intro="Ce qui vous protège dès aujourd’hui dans SferaLuna 40+, et ce qui arrivera avec l’ouverture des échanges."
          photo={{ src: `${FK}/02_photos/03-confidentialite-40plus.webp`, position: "50% 30%" }}
          moon={false}
        >
          <CrossLinks
            links={[
              { href: "/women/securite", label: "Sécurité SferaLuna Women", tone: "women" },
              { href: "/securite", label: "Sécurité, pour tous", tone: "portal" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          <section id="vie-privee" aria-labelledby="disponible-titre" className="scroll-mt-28">
            <h2 id="disponible-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Dès aujourd’hui
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:gap-5">
              {AVAILABLE.map((b) => (
                <div key={b.title} className="flex gap-4 rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] p-5 sm:p-6">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${THEME["40plus"].iconBg}`}>
                    <MaskIcon name={b.icon} color={ACCENT} />
                  </span>
                  <div>
                    <h3 className={`${brandSerif.className} text-[23px] font-semibold leading-tight`}>{b.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#5b4658]">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="echanges" aria-labelledby="echanges-titre" className="mt-10 scroll-mt-28">
            <h2 id="echanges-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>
              Avec l’ouverture des échanges
            </h2>
            <p className="mt-2 max-w-[720px] text-[15.5px] leading-relaxed text-[#5b4658]">
              La messagerie de SferaLuna 40+ n’est pas encore ouverte. Ces protections arriveront avec elle.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:gap-5">
              {OPENING.map((b) => (
                <div key={b.title} className="flex gap-4 rounded-[22px] border border-dashed border-[#D9C3A8] bg-white/50 p-5 sm:p-6">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${THEME["40plus"].iconBg}`}>
                    <MaskIcon name={b.icon} color={ACCENT} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <h3 className={`${brandSerif.className} text-[23px] font-semibold leading-tight`}>{b.title}</h3>
                      <SoonPill />
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#5b4658]">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <p className="mt-10 text-[15.5px] leading-relaxed text-[#5b4658]">
            Les bons réflexes pour vos rencontres, communs à tous les univers :{" "}
            <TextLink href="/securite#conseils" tone="40plus">
              conseils de sécurité
            </TextLink>
            . Le traitement de vos données : <TextLink href="/confidentialite" tone="40plus">politique de confidentialité</TextLink>.
          </p>

          <UniverseCta
            tab="40plus"
            id="cta-securite-40"
            title="Envie de rejoindre SferaLuna 40+ ?"
            text="Créez votre compte, vérifiez votre identité et composez votre profil."
            cta={cta}
            image={`${FK}/01_hero/hero-lune-terrasse-1280.webp`}
            className="mt-8 lg:mt-10"
          />
        </div>
      </main>
    </>
  );
}
