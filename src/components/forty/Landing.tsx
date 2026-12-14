// src/components/forty/Landing.tsx

"use client";

/**
 * Accueil SferaLuna 40+ (/40plus).
 * Tout ce qui est annoncé ici existe, ou est présenté comme « en préparation ».
 * Chaque section résume, puis renvoie vers sa page dédiée de l'univers :
 * /40plus/comment-ca-marche, /40plus/securite, /40plus/fonctionnalites,
 * /40plus/faq. Les ancres #fonctionnement, #vie-privee, #ouverture et
 * #faq-40 sont conservées (liens existants).
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, EyeOff, HeartHandshake, Lock, MessageCircleHeart, ShieldCheck, Sparkles, Users } from "lucide-react";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { INTENTIONS } from "@/lib/universe/forty-plus-options";

import { ArchFrame, FortyMark } from "./art";
import { fortyDisplay } from "./fonts";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL, cx } from "./theme";

const STEPS = [
  { title: "Créez votre compte", text: "Avec votre e-mail, Google ou Apple. Un seul compte pour tous les univers SferaLuna." },
  { title: "Vérifiez votre identité", text: "Pièce d’identité et selfie en direct. Nous en retenons votre date de naissance, jamais affichée." },
  { title: "Composez votre profil", text: "Vos intentions, votre mode de vie, vos valeurs et ce que vous acceptez de montrer." },
  { title: "Rencontrez à votre rythme", text: "La découverte des profils compatibles ouvre progressivement, une fonction après l’autre." },
];

const PRIVACY = [
  { icon: EyeOff, title: "Genre, orientation, situation", text: "Facultatifs, et masqués tant que vous ne choisissez pas de les afficher." },
  { icon: Lock, title: "Un profil séparé", text: "Rien ne vient d’un autre univers SferaLuna : ni photos, ni conversations, ni préférences." },
  { icon: ShieldCheck, title: "Qui peut vous écrire", text: "Vous décidez : les profils compatibles, ou seulement après un intérêt réciproque." },
  { icon: BadgeCheck, title: "Des membres vérifiés", text: "Identité et âge contrôlés pour chaque membre de SferaLuna 40+." },
];

const OPENING = [
  { icon: Sparkles, title: "LifeMatch et découverte", text: "Des profils proposés selon vos intentions, votre mode de vie et vos valeurs, avec l’explication de chaque suggestion." },
  { icon: HeartHandshake, title: "Affinités de la semaine", text: "Jusqu’à six profils compatibles chaque semaine. S’il y en a moins, vous en verrez moins : jamais de faux profils." },
  { icon: MessageCircleHeart, title: "Messagerie et rencontres progressives", text: "Premier message, échange, puis proposition de rendez-vous dans un lieu public, à chaque étape avec votre accord." },
  { icon: Users, title: "Luna Cercles et Luna Moments", text: "Des groupes d’intérêts modérés et des événements entre membres : dîners, balades, ateliers." },
];

/** Deux questions ici ; toutes les autres sur /40plus/faq. */
const FAQ = [
  {
    q: "Qui peut rejoindre SferaLuna 40+ ?",
    a: "Toute personne majeure âgée de 40 ans ou plus, quels que soient son genre et son orientation. L’âge est contrôlé par la vérification d’identité.",
  },
  {
    q: "Je suis déjà membre de SferaLuna Women. Que se passe-t-il ?",
    a: "Rien ne change pour vous. Si vous le souhaitez, vous pouvez rejoindre 40+ depuis Mon compte, onglet « Mes univers », et y créer un profil distinct.",
  },
];

/** Lien « en savoir plus » vers la page dédiée d'une section. */
const MORE =
  "mt-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#B78A63]/60 px-5 text-[15px] font-medium text-[#F4EAE3] transition hover:border-[#E2C29F] hover:bg-[#B78A63]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C29F]";

function useFortyMember(loggedIn: boolean) {
  const [member, setMember] = useState(false);
  useEffect(() => {
    if (!loggedIn) return;
    fetch("/api/universes", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const s = d?.universes?.find((u: { id: string }) => u.id === "40plus");
        setMember(Boolean(s && (s.status === "active" || s.status === "paused")));
      })
      .catch(() => {});
  }, [loggedIn]);
  return member;
}

export default function FortyLanding() {
  const loggedIn = useIsLoggedIn();
  const member = useFortyMember(loggedIn);
  const primary = member
    ? { href: "/40plus/app", label: "Accéder à mon espace 40+" }
    : loggedIn
      ? { href: "/40plus/inscription", label: "Rejoindre SferaLuna 40+" }
      : { href: "/auth?mode=register&univers=40plus", label: "Créer mon compte 40+" };

  return (
    <>
      <Header />
      <main className="relative isolate overflow-hidden bg-[#291529] text-[#F4EAE3]">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] bg-[radial-gradient(70%_55%_at_78%_8%,rgba(183,138,99,0.28)_0%,rgba(101,59,85,0.35)_38%,transparent_72%)]" aria-hidden />

        {/* ───────────── Hero ───────────── */}
        <section className="pb-16 pt-28 sm:pt-32 lg:pb-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8">
            <div>
              <p className="flex items-center gap-2 text-[15px] text-[#E2C29F]">
                <FortyMark className="h-5 w-5" /> SferaLuna 40+
              </p>
              <h1 className={cx(fortyDisplay.className, "mt-4 text-[44px] font-medium leading-[1.04] tracking-tight sm:text-6xl lg:text-[72px]")}>
                Après 40 ans, tout reste à vivre.
              </h1>
              <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[#F4EAE3]/80">
                Un espace de rencontres pour les femmes, les hommes et les personnes non binaires de 40 ans et plus,
                toutes orientations. Pour une histoire sérieuse, une amitié ou une relation libre et consentie : vous
                choisissez.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={primary.href} className={BTN_PRIMARY}>
                  {primary.label}
                </Link>
                <a href="#fonctionnement" className={BTN_SECONDARY}>
                  Comment ça marche
                </a>
              </div>
              {!loggedIn && (
                <p className="mt-5 text-sm text-[#F4EAE3]/60">
                  Déjà un compte SferaLuna ?{" "}
                  <Link href="/auth?mode=login" className="text-[#E2C29F] underline-offset-4 hover:underline">
                    Connectez-vous
                  </Link>
                  , puis rejoignez 40+ depuis « Mes univers ».
                </p>
              )}
            </div>

            <div className="grid h-[360px] grid-cols-3 items-end gap-3 sm:h-[440px] lg:h-[520px]">
              <ArchFrame tone="amber" className="h-[72%]" priority />
              <ArchFrame tone="dusk" className="h-full" priority />
              <ArchFrame tone="night" className="h-[84%]" />
            </div>
          </div>
        </section>

        {/* ───────────── Intentions ───────────── */}
        <section aria-labelledby="intentions" className="border-y border-[#653B55]/60 bg-[#241E21]/40 py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="intentions" className={cx(fortyDisplay.className, "max-w-2xl text-3xl font-medium sm:text-[40px] sm:leading-tight")}>
              Dites ce que vous cherchez, vraiment.
            </h2>
            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#F4EAE3]/75">
              Vos intentions font partie de votre profil. Elles guideront les profils qui vous seront proposés dès
              l’ouverture de la découverte.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2.5">
              {INTENTIONS.map((i) => (
                <li key={i.value} className="rounded-full border border-[#B78A63]/45 px-4 py-2 text-[15px] text-[#F4EAE3]/90">
                  {i.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───────────── Fonctionnement ───────────── */}
        <section id="fonctionnement" aria-labelledby="etapes" className="scroll-mt-24 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="etapes" className={cx(fortyDisplay.className, "text-3xl font-medium sm:text-[40px]")}>
              Comment ça marche
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="border-t border-[#B78A63]/40 pt-5">
                  <span className={cx(fortyDisplay.className, "text-[28px] text-[#B78A63]")}>{i + 1}</span>
                  <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#F4EAE3]/70">{s.text}</p>
                </li>
              ))}
            </ol>
            <Link href="/40plus/comment-ca-marche" className={MORE}>
              Le parcours en détail <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        {/* ───────────── Confidentialité ───────────── */}
        <section aria-labelledby="vie-privee" className="pb-16 lg:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className={cx(PANEL, "p-6 sm:p-9")}>
              <h2 id="vie-privee" className={cx(fortyDisplay.className, "text-3xl font-medium sm:text-[38px]")}>
                Votre vie privée, vos règles
              </h2>
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                {PRIVACY.map((p) => (
                  <div key={p.title} className="flex gap-4">
                    <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-[#E2C29F]" aria-hidden />
                    <div>
                      <h3 className="font-semibold">{p.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-[#F4EAE3]/70">{p.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/40plus/securite" className={MORE}>
                Sécurité et vie privée <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ───────────── Ouverture progressive ───────────── */}
        <section aria-labelledby="ouverture" className="pb-16 lg:pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="ouverture" className={cx(fortyDisplay.className, "text-3xl font-medium sm:text-[40px]")}>
              Ce qui ouvre progressivement
            </h2>
            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#F4EAE3]/75">
              Dès aujourd’hui, vous créez votre compte et votre profil. Les fonctions ci-dessous sont en préparation ;
              chacune ouvrira lorsqu’elle aura été testée.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {OPENING.map((o) => (
                <div key={o.title} className="flex gap-4 rounded-[24px] border border-[#653B55]/70 p-5">
                  <o.icon className="mt-0.5 h-5 w-5 shrink-0 text-[#E2C29F]" aria-hidden />
                  <div>
                    <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                      {o.title}
                      <span className="rounded-full bg-[#653B55]/70 px-2.5 py-0.5 text-xs font-medium text-[#F4EAE3]/85">En préparation</span>
                    </h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[#F4EAE3]/70">{o.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/40plus/fonctionnalites" className={MORE}>
              Toutes les fonctionnalités 40+ <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        {/* ───────────── FAQ ───────────── */}
        <section aria-labelledby="faq-40" className="pb-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-40" className={cx(fortyDisplay.className, "text-3xl font-medium")}>
              Questions fréquentes
            </h2>
            <div className="mt-6 divide-y divide-[#653B55] border-y border-[#653B55]">
              {FAQ.map((item) => (
                <details key={item.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[16px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
                    {item.q}
                    <span className="text-xl leading-none text-[#E2C29F] transition group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#F4EAE3]/75">{item.a}</p>
                </details>
              ))}
            </div>
            <Link href="/40plus/faq" className={MORE}>
              Toutes les questions <span aria-hidden>→</span>
            </Link>
          </div>
        </section>

        {/* ───────────── CTA ───────────── */}
        <section className="pb-24 pt-6 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <FortyMark className="mx-auto h-9 w-9" />
            <h2 className={cx(fortyDisplay.className, "mt-4 text-3xl font-medium sm:text-[40px]")}>Votre prochaine histoire commence ici.</h2>
            <Link href={primary.href} className={cx(BTN_PRIMARY, "mt-7")}>
              {primary.label}
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
