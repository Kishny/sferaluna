// src/components/portal/Portal.tsx

"use client";

/**
 * Portail SferaLuna (/) — maquette « SferaLuna, rencontres sous la lune ».
 *
 * Héros prune + photo, deux cartes d'univers (Women, 40+), quatre engagements,
 * puis fonctionnement, sécurité et questions fréquentes au même style.
 * Connectée, la personne voit « Accéder à mon espace » pour ses univers.
 * Photos : kit public/SferaLuna_Assets_Web_Kit (personnes fictives, à
 * remplacer par des versions HD autorisées).
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, EyeOff, Flag, Heart, Layers, Lock, Moon, ShieldCheck, UserRound, Users } from "lucide-react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";
import { cn } from "@/components/site/ui";

const KIT = "/SferaLuna_Assets_Web_Kit";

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

const CHAMPAGNE_BTN =
  "inline-flex h-[52px] items-center justify-center gap-3 rounded-full bg-gradient-to-b from-[#EDCB98] to-[#D9AE77] px-8 text-[16px] font-semibold text-[#3a1634] shadow-[0_10px_26px_-12px_rgba(226,189,138,0.9)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4a1d41]";

const ENGAGEMENTS = [
  { icon: Heart, text: ["Des rencontres", "qui vous ressemblent"] },
  { icon: Users, text: ["Des espaces bienveillants", "et inclusifs"] },
  { icon: ShieldCheck, text: ["Un cadre sécurisé", "et respectueux"] },
  { icon: Moon, text: ["Une communauté", "authentique et active"] },
];

const PRINCIPLES = [
  { icon: UserRound, title: "Un seul compte", text: "Vous vous connectez une fois. Votre identité est vérifiée une fois, pour tous vos univers." },
  { icon: Layers, title: "Un profil par univers", text: "Chaque univers a son propre profil, ses propres conversations et ses propres réglages." },
  { icon: EyeOff, title: "Rien n’est partagé sans vous", text: "Rejoindre un second univers est un choix. Vos photos et vos échanges n’y sont jamais copiés." },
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

function UniverseCard({
  photo,
  alt,
  name,
  tagline,
  age,
  cta,
  accent,
}: {
  photo: string;
  alt: string;
  name: string;
  tagline: [string, string];
  age: string;
  cta: { href: string; label: string };
  accent: "women" | "forty";
}) {
  const women = accent === "women";
  return (
    <article className="relative flex flex-col overflow-hidden rounded-[22px] bg-[#4d1e45] shadow-[0_18px_40px_-24px_rgba(58,22,52,0.55)] sm:flex-row sm:h-[337px]">
      <div className="relative h-64 shrink-0 sm:h-auto sm:w-[48%]">
        <Image src={photo} alt={alt} fill sizes="(min-width: 1024px) 330px, (min-width: 640px) 48vw, 100vw" className="object-cover" />
      </div>
      <div className="relative flex flex-1 flex-col justify-start overflow-hidden bg-[linear-gradient(140deg,#4f1f47_0%,#5c2752_55%,#4a1c43_100%)] px-7 py-8 sm:px-10 sm:pb-6 sm:pt-7">
        {/* Lune décorative */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${KIT}/backgrounds/moon-halo.svg`} alt="" aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-[300px] w-[300px] opacity-30" />
        <h3 className={cn(brandSerif.className, "relative leading-[0.95]")}>
          <span className="block text-[34px] font-medium text-[#F8EEE8] sm:text-[38px]">SferaLuna</span>
          <span className={cn("block text-[46px] font-semibold italic sm:text-[54px]", women ? "text-[#D99BC7]" : "text-[#E2BD8A]")}>{name}</span>
        </h3>
        <span className={cn("relative mt-4 block h-px w-12", women ? "bg-[#D99BC7]/80" : "bg-[#E2BD8A]/80")} aria-hidden />
        <p className="relative mt-4 text-[18px] leading-snug text-[#F8EEE8]">
          {tagline[0]}
          <br />
          {tagline[1]}
        </p>
        <p className="relative mt-6 flex items-center gap-3 text-[15px] text-[#F8EEE8]/90 sm:mt-auto">
          <Users className={cn("h-6 w-6", women ? "text-[#D99BC7]" : "text-[#E2BD8A]")} strokeWidth={1.5} aria-hidden />
          {age}
        </p>
        <Link
          href={cta.href}
          className={cn(
            "relative mt-4 inline-flex h-[50px] w-fit items-center gap-3 rounded-full px-8 text-[16px] font-semibold text-[#3a1634] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#5c2752]",
            women ? "bg-gradient-to-b from-[#EDB6DA] to-[#D995C3]" : "bg-gradient-to-b from-[#EDCB98] to-[#D9AE77]"
          )}
        >
          {cta.label}
          <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
        </Link>
      </div>
    </article>
  );
}

export default function Portal() {
  const loggedIn = useIsLoggedIn();
  const states = useMyUniverses(loggedIn);
  const isMember = (id: UniverseState["id"]) => Boolean(states?.find((s) => s.id === id && (s.member || s.status === "paused")));

  return (
    <>
      <Header />
      <main className="bg-[#F5EEEC] pt-16 text-[#3a1634] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section className="relative isolate overflow-hidden bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_38%,#3c1736_100%)] lg:min-h-[412px]">
          <div className="relative h-60 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[56%]">
            <Image
              src={`${KIT}/photos/scene-portal.webp`}
              alt="Deux femmes rient joue contre joue"
              fill
              priority
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover object-[60%_30%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#4f1f46_0%,rgba(79,31,70,0.55)_14%,rgba(79,31,70,0)_42%)] max-lg:bg-[linear-gradient(0deg,#4a1d41_0%,rgba(74,29,65,0)_45%)]" />
          </div>
          <div className="relative mx-auto max-w-[1536px] px-6 pb-12 pt-8 sm:px-10 lg:px-[100px] lg:pb-[50px] lg:pt-[44px]">
            {/* Croissant de lune, derrière le titre */}
            <svg viewBox="0 0 200 200" aria-hidden className="pointer-events-none absolute left-[500px] top-[8px] hidden h-[190px] w-[190px] lg:block">
              <defs>
                <radialGradient id="pt-halo">
                  <stop offset="0.55" stopColor="#E9BBA7" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#E9BBA7" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="pt-lit" x1="0" x2="1" y1="0.15" y2="0.35">
                  <stop offset="0.45" stopColor="#EFDBD0" stopOpacity="0" />
                  <stop offset="0.82" stopColor="#E9CFC4" stopOpacity="0.5" />
                  <stop offset="1" stopColor="#F3E2D8" stopOpacity="0.78" />
                </linearGradient>
              </defs>
              <circle cx="100" cy="100" r="99" fill="url(#pt-halo)" />
              <circle cx="100" cy="100" r="74" fill="url(#pt-lit)" />
              <circle cx="146" cy="82" r="9" fill="#6E485E" opacity="0.14" />
              <circle cx="152" cy="122" r="6" fill="#6E485E" opacity="0.12" />
              <circle cx="128" cy="146" r="5" fill="#6E485E" opacity="0.1" />
            </svg>
            <div className="relative max-w-[560px]">
              <p className="flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.14em] text-[#E2BD8A] sm:text-[15px] sm:tracking-[0.18em]">
                Les rencontres, à votre image
                <span className="hidden h-px w-11 bg-[#E2BD8A]/70 sm:block" aria-hidden />
              </p>
              <h1 className={cn(brandSerif.className, "mt-3 text-[46px] font-medium leading-[0.95] text-[#F8EEE8] sm:text-[60px] lg:text-[66px]")}>
                Il y a mille <span className="text-[#E8C4BA]">façons</span>
                <br />
                <span className="text-[#E8C4BA]">de se</span> rencontrer.
              </h1>
              <p className="mt-4 max-w-[460px] text-[17px] leading-[1.38] text-[#F8EEE8]/90 sm:text-[19px]">
                Certaines histoires commencent par un regard. D’autres par une conversation. Trouvez l’espace qui vous ressemble.
              </p>
              <div className="mt-7 flex flex-col gap-4 sm:flex-row">
                <a href="#univers" className={CHAMPAGNE_BTN}>
                  Choisir mon univers
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
                </a>
                <a
                  href="#comment-ca-marche"
                  className="inline-flex h-[52px] items-center justify-center rounded-full border border-[#F8EEE8]/70 px-10 text-[16px] font-medium text-[#F8EEE8] transition hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2BD8A]"
                >
                  Découvrir SferaLuna
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── Les deux univers ───────────── */}
        <section id="univers" aria-label="Les univers SferaLuna" className="scroll-mt-24 px-5 pt-7 sm:px-10 lg:px-[86px]">
          <div className="mx-auto grid max-w-[1364px] gap-6 lg:grid-cols-2">
            <UniverseCard
              photo={`${KIT}/photos/card-women.webp`}
              alt="Deux femmes complices, front contre front"
              name="Women"
              tagline={["Des rencontres entre femmes,", "tout simplement."]}
              age="À partir de 18 ans"
              cta={isMember("women") ? { href: "/mon-compte", label: "Mon espace Women" } : { href: "/women", label: "Découvrir Women" }}
              accent="women"
            />
            <UniverseCard
              photo={`${KIT}/photos/card-40plus.webp`}
              alt="Un homme et une femme d’une cinquantaine d’années rient ensemble"
              name="40+"
              tagline={["De nouvelles histoires,", "à votre rythme."]}
              age="À partir de 40 ans"
              cta={isMember("40plus") ? { href: "/40plus/app", label: "Mon espace 40+" } : { href: "/40plus", label: "Découvrir 40+" }}
              accent="forty"
            />
          </div>
        </section>

        {/* ───────────── Engagements ───────────── */}
        <section aria-label="Nos engagements" className="px-5 py-12 sm:px-10 lg:px-[86px]">
          <ul className="mx-auto grid max-w-[1364px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#3a1634]/10">
            {ENGAGEMENTS.map((e) => (
              <li key={e.text[0]} className="flex items-center gap-5 lg:justify-center lg:px-6">
                <e.icon className="h-11 w-11 shrink-0 text-[#6e2a5a]" strokeWidth={1.3} aria-hidden />
                <p className={cn(brandSerif.className, "text-[21px] font-medium leading-[1.2] text-[#3a1634]")}>
                  {e.text[0]}
                  <br />
                  {e.text[1]}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── Comment ça marche ───────────── */}
        <section id="comment-ca-marche" aria-labelledby="ccm-titre" className="scroll-mt-24 border-t border-[#3a1634]/10 px-5 py-16 sm:px-10 lg:px-[86px]">
          <div className="mx-auto max-w-[1364px]">
            <h2 id="ccm-titre" className={cn(brandSerif.className, "max-w-2xl text-[40px] font-medium leading-[1.05] sm:text-[48px]")}>
              Deux univers, deux expériences, une seule maison.
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {PRINCIPLES.map((p) => (
                <div key={p.title} className="border-t border-[#3a1634]/15 pt-6">
                  <p.icon className="h-7 w-7 text-[#6e2a5a]" strokeWidth={1.4} aria-hidden />
                  <h3 className={cn(brandSerif.className, "mt-3 text-[26px] font-semibold")}>{p.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[#3a1634]/80">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Sécurité ───────────── */}
        <section aria-labelledby="securite-titre" className="px-5 pb-16 sm:px-10 lg:px-[86px]">
          <div className="relative mx-auto max-w-[1364px] overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,#4f1f47_0%,#5c2752_55%,#4a1c43_100%)] p-7 text-[#F8EEE8] sm:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${KIT}/backgrounds/moon-halo.svg`} alt="" aria-hidden className="pointer-events-none absolute -right-28 -top-28 h-[340px] w-[340px] opacity-40" />
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="securite-titre" className={cn(brandSerif.className, "text-[36px] font-medium leading-tight sm:text-[42px]")}>
                Nos engagements de sécurité
              </h2>
              <Link href="/securite" className="w-fit rounded text-[15px] font-medium text-[#E2BD8A] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2BD8A]">
                Tout savoir sur la sécurité
              </Link>
            </div>
            <div className="relative mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {SAFETY.map((s) => (
                <div key={s.title} className="flex gap-3">
                  <s.icon className="mt-0.5 h-5 w-5 shrink-0 text-[#E2BD8A]" strokeWidth={1.6} aria-hidden />
                  <div>
                    <p className="text-[15px] font-semibold">{s.title}</p>
                    <p className="mt-1 text-[15px] leading-snug text-[#F8EEE8]/75">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="relative mt-8 text-sm text-[#F8EEE8]/60">
              Aucune vérification ne garantit une sécurité absolue. Restez prudente ou prudent lors de vos rencontres.
            </p>
          </div>
        </section>

        {/* ───────────── Questions fréquentes ───────────── */}
        <section aria-labelledby="faq-titre" className="px-5 pb-24 sm:px-10 lg:px-[86px]">
          <div className="mx-auto max-w-3xl">
            <h2 id="faq-titre" className={cn(brandSerif.className, "text-[36px] font-medium sm:text-[42px]")}>
              Questions fréquentes
            </h2>
            <div className="mt-6 divide-y divide-[#3a1634]/10 border-y border-[#3a1634]/10">
              {FAQ.map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded text-[17px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e2a5a]">
                    {item.q}
                    <span className="text-2xl leading-none text-[#6e2a5a] transition group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[16px] leading-relaxed text-[#3a1634]/80">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
