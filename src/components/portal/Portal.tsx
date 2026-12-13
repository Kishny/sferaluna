// src/components/portal/Portal.tsx

"use client";

/**
 * Portail SferaLuna (/) : présente les deux univers.
 *
 * - SferaLuna Women : l'univers historique, accueil complet sur /women.
 * - SferaLuna 40+   : univers web, accueil sur /40plus.
 *
 * Connectée, la personne voit pour chaque univers « Accéder à mon espace »
 * si elle en est membre. Aucune bascule automatique d'un univers à l'autre.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, EyeOff, Flag, Layers, Lock, ShieldCheck, UserRound } from "lucide-react";

import { Container, SiteShell, useIsLoggedIn } from "@/components/site/sections";
import { GLASS, cn } from "@/components/site/ui";
import { ArchFrame, FortyMark } from "@/components/forty/art";
import { fortyDisplay } from "@/components/forty/fonts";
import { BTN_PRIMARY as FORTY_PRIMARY } from "@/components/forty/theme";

type UniverseState = { id: "women" | "40plus"; member: boolean; status: string | null };

function useMyUniverses(loggedIn: boolean) {
  const [states, setStates] = useState<UniverseState[] | null>(null);
  useEffect(() => {
    if (!loggedIn) return;
    fetch("/api/universes", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.universes && setStates(data.universes))
      .catch(() => {});
  }, [loggedIn]);
  return states;
}

/** Les deux lunes : violette (Women) et champagne (40+), en éclipse partielle. */
function TwinMoons() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 360 200" className="mx-auto h-[150px] w-auto sm:h-[190px]" aria-hidden>
      <defs>
        <radialGradient id="pt-women" cx="38%" cy="34%" r="70%">
          <stop offset="0%" stopColor="#fff5ff" />
          <stop offset="45%" stopColor="#f0c6ff" />
          <stop offset="100%" stopColor="#b86cf0" />
        </radialGradient>
        <radialGradient id="pt-forty" cx="40%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#F4EAE3" />
          <stop offset="48%" stopColor="#E2C29F" />
          <stop offset="100%" stopColor="#B78A63" />
        </radialGradient>
        <radialGradient id="pt-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5d7ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f5d7ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="180" cy="100" r="98" fill="url(#pt-halo)" />
      <motion.circle
        cy="100"
        r="62"
        fill="url(#pt-women)"
        initial={reduce ? { cx: 146 } : { cx: 110 }}
        animate={{ cx: 146 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.circle
        cy="100"
        r="62"
        fill="url(#pt-forty)"
        style={{ mixBlendMode: "screen" }}
        initial={reduce ? { cx: 214 } : { cx: 250 }}
        animate={{ cx: 214 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

const PRINCIPLES = [
  {
    icon: UserRound,
    title: "Un seul compte",
    text: "Vous vous connectez une fois. Votre identité est vérifiée une fois, pour tous vos univers.",
  },
  {
    icon: Layers,
    title: "Un profil par univers",
    text: "Chaque univers a son propre profil, ses propres conversations et ses propres réglages.",
  },
  {
    icon: EyeOff,
    title: "Rien n’est partagé sans vous",
    text: "Rejoindre un second univers est un choix. Vos photos et vos échanges n’y sont jamais copiés.",
  },
];

const SAFETY = [
  { icon: BadgeCheck, title: "Identité vérifiée", text: "Pièce d’identité et selfie en direct pour chaque membre." },
  { icon: ShieldCheck, title: "Âge contrôlé", text: "18 ans minimum ; 40 ans vérifiés pour SferaLuna 40+." },
  { icon: Flag, title: "Signalement et blocage", text: "Un signalement est traité par notre équipe de modération." },
  { icon: Lock, title: "Données sensibles protégées", text: "Orientation et situation restent privées tant que vous ne choisissez pas de les montrer." },
];

const FAQ = [
  {
    q: "Puis-je rejoindre les deux univers ?",
    a: "Oui, si vous remplissez les conditions de chacun. Depuis Mon compte, l’onglet « Mes univers » vous permet de rejoindre le second univers. Vous y créez un profil distinct.",
  },
  {
    q: "Mon profil Women apparaît-il dans 40+ ?",
    a: "Non. Aucun profil, aucune photo et aucune conversation ne passe d’un univers à l’autre. Les membres d’un univers ne voient pas les profils de l’autre.",
  },
  {
    q: "Comment mon âge est-il vérifié pour 40+ ?",
    a: "Par la vérification d’identité que vous réalisez à l’inscription. Nous en retenons uniquement la date de naissance, qui n’est jamais affichée.",
  },
  {
    q: "Les abonnements sont-ils communs ?",
    a: "Non, pour l’instant chaque univers a ses propres offres. Les abonnements SferaLuna Women existants ne changent pas.",
  },
];

export default function Portal() {
  const loggedIn = useIsLoggedIn();
  const states = useMyUniverses(loggedIn);
  const isMember = (id: UniverseState["id"]) => Boolean(states?.find((s) => s.id === id && (s.member || s.status === "paused")));

  return (
    <SiteShell moon={false}>
      {/* ───────────── Hero ───────────── */}
      <section className="relative pb-14 pt-28 sm:pt-32 lg:pb-20">
        <Container className="text-center">
          <TwinMoons />
          <h1 className="mx-auto mt-6 max-w-3xl text-[40px] font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-[68px]">
            Chaque rencontre a son univers.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
            Découvrez des espaces de rencontres pensés pour vos envies, vos affinités et votre histoire.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#univers" className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-6 text-[15px] font-medium text-white transition hover:border-white/50 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300">
              Choisir mon univers
            </a>
          </div>
        </Container>
      </section>

      {/* ───────────── Les deux univers ───────────── */}
      <section id="univers" aria-labelledby="univers-titre" className="relative scroll-mt-24 pb-16 lg:pb-24">
        <Container>
          <h2 id="univers-titre" className="sr-only">
            Les univers SferaLuna
          </h2>
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Women */}
            <article className="relative flex min-h-[560px] flex-col overflow-hidden rounded-[32px] border border-violet-300/20 bg-[#1b0d38]">
              <div className="relative h-[260px] sm:h-[300px]">
                <Image
                  src="/images/home-bg.webp"
                  alt="Deux femmes complices sous un ciel de nuit, illustration SferaLuna Women"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover object-[80%_25%]"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#1b0d38]" />
              </div>
              <div className="flex flex-1 flex-col px-6 pb-7 sm:px-8">
                <p className="text-sm font-medium text-fuchsia-200">Entre femmes, des liens qui comptent.</p>
                <h3 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">SferaLuna Women</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">
                  Rencontres amoureuses, amitiés et communauté entre femmes : lesbiennes, bisexuelles, pansexuelles,
                  femmes trans incluses.
                </p>
                <ul className="mt-5 space-y-1.5 text-sm text-white/70">
                  <li>Dès 18 ans, sans limite d’âge</li>
                  <li>Affinités de la semaine, événements, communauté</li>
                  <li>Disponible sur le web et sur iPhone</li>
                </ul>
                <div className="mt-auto flex flex-col gap-3 pt-7 sm:flex-row">
                  {isMember("women") ? (
                    <Link href="/mon-compte" className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 via-purple-600 to-violet-600 px-6 text-[15px] font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-200">
                      Accéder à mon espace Women
                    </Link>
                  ) : (
                    <Link href="/women" className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-500 via-purple-600 to-violet-600 px-6 text-[15px] font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-200">
                      Découvrir Women
                    </Link>
                  )}
                  {!loggedIn && (
                    <Link href="/auth?mode=register&univers=women" className="inline-flex h-12 items-center justify-center rounded-full border border-violet-200/30 px-6 text-[15px] font-medium text-white/90 transition hover:border-fuchsia-300/60 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-200">
                      Créer mon compte Women
                    </Link>
                  )}
                </div>
              </div>
            </article>

            {/* 40+ */}
            <article className="relative flex min-h-[560px] flex-col overflow-hidden rounded-[32px] border border-[#B78A63]/30 bg-[#291529]">
              <div className="relative grid h-[260px] grid-cols-3 items-end gap-3 px-6 pt-6 sm:h-[300px] sm:px-8">
                <ArchFrame tone="amber" className="h-[78%]" />
                <ArchFrame tone="dusk" className="h-full" />
                <ArchFrame tone="night" className="h-[86%]" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-[#291529]" />
              </div>
              <div className="flex flex-1 flex-col px-6 pb-7 sm:px-8">
                <p className="text-sm font-medium text-[#E2C29F]">Après 40 ans, tout reste à vivre.</p>
                <h3 className={cn(fortyDisplay.className, "mt-2 flex items-center gap-3 text-[34px] font-medium tracking-tight text-[#F4EAE3] sm:text-[42px]")}>
                  SferaLuna 40+
                  <FortyMark className="h-7 w-7" />
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#F4EAE3]/80">
                  Rencontres sérieuses, amitiés, relations libres et consenties : pour les femmes, les hommes et les
                  personnes non binaires de 40 ans et plus, toutes orientations.
                </p>
                <ul className="mt-5 space-y-1.5 text-sm text-[#F4EAE3]/70">
                  <li>40 ans vérifiés, sans limite d’âge</li>
                  <li>Un profil pensé pour vos intentions et votre mode de vie</li>
                  <li>Sur le web ; la découverte ouvre progressivement</li>
                </ul>
                <div className="mt-auto flex flex-col gap-3 pt-7 sm:flex-row">
                  {isMember("40plus") ? (
                    <Link href="/40plus/app" className={FORTY_PRIMARY}>
                      Accéder à mon espace 40+
                    </Link>
                  ) : (
                    <Link href="/40plus" className={FORTY_PRIMARY}>
                      Découvrir 40+
                    </Link>
                  )}
                  {!loggedIn && (
                    <Link href="/auth?mode=register&univers=40plus" className="inline-flex h-12 items-center justify-center rounded-full border border-[#F4EAE3]/30 px-6 text-[15px] font-medium text-[#F4EAE3] transition hover:border-[#F4EAE3]/60 hover:bg-[#F4EAE3]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
                      Créer mon compte 40+
                    </Link>
                  )}
                </div>
              </div>
            </article>
          </div>
        </Container>
      </section>

      {/* ───────────── Fonctionnement ───────────── */}
      <section aria-labelledby="fonctionnement" className="relative py-14 lg:py-16">
        <Container>
          <h2 id="fonctionnement" className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Deux univers, deux expériences, une seule maison.
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="border-t border-white/15 pt-5">
                <p.icon className="h-6 w-6 text-amber-200" aria-hidden />
                <h3 className="mt-3 text-lg font-semibold text-white">{p.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-white/70">{p.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ───────────── Sécurité ───────────── */}
      <section aria-labelledby="securite-titre" className="relative py-14 lg:py-16">
        <Container>
          <div className={cn(GLASS, "p-6 sm:p-8")}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="securite-titre" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Nos engagements de sécurité
              </h2>
              <Link href="/securite" className="text-sm font-medium text-fuchsia-200 underline-offset-4 hover:underline">
                Tout savoir sur la sécurité
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SAFETY.map((s) => (
                <div key={s.title} className="flex gap-3">
                  <s.icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-white">{s.title}</p>
                    <p className="mt-0.5 text-sm leading-snug text-white/65">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-white/50">
              Aucune vérification ne garantit une sécurité absolue. Restez prudente ou prudent lors de vos rencontres.
            </p>
          </div>
        </Container>
      </section>

      {/* ───────────── Questions ───────────── */}
      <section aria-labelledby="faq-titre" className="relative pb-24 pt-10">
        <Container className="max-w-3xl">
          <h2 id="faq-titre" className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Questions fréquentes
          </h2>
          <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[16px] font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-300">
                  {item.q}
                  <span className="text-xl leading-none text-white/50 transition group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-white/70">{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </SiteShell>
  );
}
