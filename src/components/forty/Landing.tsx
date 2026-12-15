// src/components/forty/Landing.tsx

"use client";

/**
 * Accueil SferaLuna 40+ (/40plus) — maquette « L'amour n'a pas d'âge.
 * Il a une histoire. » (déc. 2026).
 *
 * Écarts volontaires avec la maquette, décidés avec Jeyko.dev :
 * - pas de bloc « SferaLuna 40+ en chiffres » (aucune donnée réelle) ;
 * - témoignages affichés seulement s'il existe de vrais témoignages 40+
 *   validés en admin (prop `testimonials`, vide = section absente) ;
 * - « Découvrir en vidéo » remplacé par « Comment ça marche » (pas de vidéo) ;
 * - icônes 3D du kit devant chaque engagement de « Votre vie privée » ;
 * - header et footer communs du site.
 *
 * Tout ce qui n'est pas ouvert est marqué « En préparation ». Ancres
 * conservées : #intentions, #ouverture, #fonctionnement, #vie-privee.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CircleChevronRight,
  Feather,
  Heart,
  HeartHandshake,
  Infinity as InfinityIcon,
  Lock,
  Martini,
  MessageCircleHeart,
  PenLine,
  Search,
  ShieldCheck,
  Star,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

import Header from "@/components/Header";
import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

/** Témoignage réel et validé de l'univers 40+. */
export type FortyTestimonial = {
  id: string;
  authorName: string;
  age?: number;
  content: string;
  rating: number;
  avatar: string | null;
};

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/40plus-accueil";
const FK = "/SferaLuna_Fonctionnalites_Assets_Individuels";

/** Conteneur commun (largeur de la maquette). */
const WRAP = "mx-auto w-full max-w-[1280px] px-5 sm:px-8";
const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF90] focus-visible:ring-offset-2 focus-visible:ring-offset-[#321740]";
const BTN_GOLD = `inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#EFCB9E] to-[#E8BF90] px-6 text-[15.5px] font-semibold text-[#321740] shadow-[0_10px_26px_-12px_rgba(0,0,0,0.65)] transition hover:brightness-105 ${FOCUS}`;
const BTN_OUTLINE = `inline-flex h-12 items-center justify-center gap-2.5 rounded-full border border-[#F7EAF2]/60 px-6 text-[15.5px] font-medium text-[#F7EAF2] transition hover:border-[#F7EAF2] hover:bg-[#F7EAF2]/[0.06] ${FOCUS}`;

const TRUST: { icon: LucideIcon; label: string }[] = [
  { icon: ShieldCheck, label: "Profils vérifiés" },
  { icon: Lock, label: "Confidentialité assurée" },
  { icon: Users, label: "Communauté bienveillante" },
  { icon: Heart, label: "Rencontres authentiques" },
];

/** Intentions du profil 40+ (mêmes choix que le formulaire, libellés de la maquette). */
const INTENTIONS: { icon: LucideIcon; label: string }[] = [
  { icon: Heart, label: "Une relation sérieuse" },
  { icon: Martini, label: "Une relation occasionnelle" },
  { icon: Users, label: "De l’amitié" },
  { icon: InfinityIcon, label: "Une relation non exclusive" },
  { icon: Heart, label: "Une relation polyamoureuse" },
  { icon: Feather, label: "Je découvre, sans objectif défini" },
];

const FEATURES = [
  {
    key: "lifematch",
    icon: Search,
    title: "LifeMatch et découverte",
    text: "Des profils proposés selon vos intentions, votre mode de vie et vos valeurs.",
    image: `${IMG}/lifematch-40plus.webp`,
    position: "50% 30%",
  },
  {
    key: "affinites",
    icon: HeartHandshake,
    title: "Affinités de la semaine",
    text: "Jusqu’à six profils compatibles chaque semaine, pour des rencontres qui vous ressemblent.",
    image: `${IMG}/affinites-40plus.webp`,
    position: "50% 25%",
  },
  {
    key: "rencontres",
    icon: MessageCircleHeart,
    title: "Messagerie & rencontres",
    text: "Échangez, faites connaissance et avancez à votre rythme, en toute simplicité.",
    image: `${IMG}/messagerie-40plus.webp`,
    position: "50% 30%",
  },
  {
    key: "cercles",
    icon: Users,
    title: "Luna Cercles & Moments",
    text: "Des groupes d’intérêts et des événements entre membres : dîners, balades, ateliers, voyages…",
    image: `${IMG}/cercles-moments-40plus.webp`,
    position: "50% 35%",
  },
];

const STEPS: { icon: LucideIcon; title: string; text: string; soon?: boolean }[] = [
  { icon: UserRound, title: "Créez votre compte", text: "Avec votre e-mail, Google ou Apple. Un seul compte pour tous les univers SferaLuna." },
  { icon: ShieldCheck, title: "Vérifiez votre identité", text: "Pièce d’identité et selfie en direct. Nous en retenons votre date de naissance, jamais affichée." },
  { icon: PenLine, title: "Composez votre profil", text: "Vos intentions, votre mode de vie, vos valeurs et ce que vous acceptez de montrer." },
  {
    icon: HeartHandshake,
    title: "Rencontrez à votre rythme",
    text: "Découvrez des profils compatibles et créez des liens authentiques, sans pression.",
    soon: true,
  },
];

const PRIVACY = [
  { icon: "icone-confidentialite", title: "Genre, orientation, situation", text: "entièrement à votre choix." },
  { icon: "icone-messages", title: "Qui peut vous écrire", text: "vous gardez le contrôle." },
  { icon: "icone-profil", title: "Un profil séparé", text: "rien ne se mélange avec les autres univers." },
  { icon: "icone-verification", title: "Des membres vérifiés", text: "identité et âge contrôlés." },
];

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

/** Badge « En préparation » de la maquette (lien vers le détail de la fonction). */
function SoonLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={`${label} : en préparation, en savoir plus`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#E8BF90]/55 px-3.5 text-[13px] font-semibold text-[#321740] transition hover:bg-[#E8BF90]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#482451] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7EAF2]"
    >
      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      En préparation
    </Link>
  );
}

function Stars({ value }: { value: number }) {
  const n = Math.max(1, Math.min(5, Math.round(value)));
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${n} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < n ? "fill-[#E8BF90] text-[#E8BF90]" : "text-[#E8BF90]/35"}`} aria-hidden />
      ))}
    </span>
  );
}

/** Carrousel des témoignages réels (trois par vue sur grand écran). */
function Testimonials({ items }: { items: FortyTestimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const count = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
      setPages(count);
      setPage(Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  const go = (to: number) => {
    const el = track.current;
    if (!el) return;
    const target = Math.max(0, Math.min(pages - 1, to));
    el.scrollTo({ left: target * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const arrow = `absolute top-1/2 z-[1] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#C08FB8]/40 bg-[#482451] text-[#F7EAF2] transition hover:bg-[#482451]/80 disabled:opacity-35 lg:flex ${FOCUS}`;

  return (
    <section aria-labelledby="temoignages-40" className={`${WRAP} pt-14`}>
      <h2 id="temoignages-40" className={`${brandSerif.className} flex items-center gap-3 text-[32px] font-semibold leading-tight text-[#F7EAF2] sm:text-[36px]`}>
        <Heart className="h-7 w-7 text-[#E8BF90]" strokeWidth={1.6} aria-hidden />
        Ils en parlent mieux que nous
      </h2>
      <div className="relative mt-6 lg:px-12">
        {pages > 1 && (
          <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Témoignages précédents" className={`${arrow} left-0`}>
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </button>
        )}
        <ul ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((t) => (
            <li
              key={t.id}
              className="flex w-[88%] shrink-0 snap-start gap-4 rounded-[14px] border border-[#C08FB8]/30 bg-[#482451]/55 p-5 sm:w-[calc(50%-10px)] lg:w-[calc((100%-40px)/3)]"
            >
              {t.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.avatar} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden className={`${brandSerif.className} flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#321740] text-[26px] text-[#E8BF90]`}>
                  {t.authorName.charAt(0).toUpperCase()}
                </span>
              )}
              <figure className="min-w-0">
                <blockquote className="text-[14.5px] leading-relaxed text-[#F7EAF2]/90">« {t.content} »</blockquote>
                <figcaption className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  <span className="text-[14.5px] font-semibold text-[#F7EAF2]">
                    {t.authorName}
                    {t.age ? `, ${t.age} ans` : ""}
                  </span>
                  <Stars value={t.rating} />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {pages > 1 && (
          <button type="button" onClick={() => go(page + 1)} disabled={page >= pages - 1} aria-label="Témoignages suivants" className={`${arrow} right-0`}>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Page ${i + 1} sur ${pages}`}
              aria-current={i === page ? "true" : undefined}
              className={`flex h-6 w-6 items-center justify-center rounded-full ${FOCUS}`}
            >
              <span className={`h-2 w-2 rounded-full ${i === page ? "bg-[#E8BF90]" : "border border-[#C08FB8]"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default function FortyLanding({ testimonials = [] }: { testimonials?: FortyTestimonial[] }) {
  const loggedIn = useIsLoggedIn();
  const member = useFortyMember(loggedIn);
  const primary = member
    ? { href: "/40plus/app", label: "Mon espace 40+" }
    : loggedIn
      ? { href: "/40plus/inscription", label: "Rejoindre SferaLuna 40+" }
      : { href: "/auth?mode=register&univers=40plus", label: "Rejoindre SferaLuna 40+" };

  return (
    <>
      <Header />
      <main className="bg-[#1B092E] bg-[linear-gradient(180deg,rgba(72,36,81,0.42)_0%,rgba(72,36,81,0.34)_100%)] pt-16 text-[#F7EAF2] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section aria-labelledby="titre-40" className="relative isolate overflow-hidden">
          <div className="absolute inset-y-0 right-0 hidden w-[68%] md:block" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/hero-couple-40plus.webp`}
              alt=""
              className="h-full w-full object-cover object-[65%_30%] [mask-image:linear-gradient(90deg,transparent_0%,#000_32%)]"
            />
          </div>
          <div className={`${WRAP} relative py-8 md:min-h-[400px] md:py-9 lg:min-h-[420px]`}>
            <div className="max-w-[540px]">
              <p className="flex items-center gap-2 text-[15px] font-medium text-[#E8BF90]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${FK}/05_decorations/moon-crescent.svg`} alt="" aria-hidden className="h-4 w-4" />
                SferaLuna 40+
              </p>
              <h1 id="titre-40" className={`${brandSerif.className} mt-2 text-[42px] font-semibold leading-[1.02] text-[#F7EAF2] sm:text-[54px] lg:text-[62px]`}>
                L’amour n’a pas d’âge.
                <br />
                Il a une histoire.
              </h1>
              <p className="mt-3 max-w-[500px] text-[15.5px] leading-relaxed text-[#F7EAF2]/90">
                L’espace de rencontres inclusif pour les femmes, les hommes et les personnes non binaires de 40 ans et plus, toutes
                orientations. Pour une relation sérieuse, une amitié complice ou une relation libre et consentie : vous choisissez.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href={primary.href} className={BTN_GOLD}>
                  {primary.label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/40plus/comment-ca-marche" className={BTN_OUTLINE}>
                  <CircleChevronRight className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                  Comment ça marche
                </Link>
              </div>
            </div>
            <ul className="mt-6 flex max-w-[780px] flex-wrap gap-x-6 gap-y-3">
                {TRUST.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2 text-[14px] text-[#F7EAF2]/90">
                    <Icon className="h-[18px] w-[18px] text-[#E8BF90]" strokeWidth={1.6} aria-hidden />
                    {label}
                  </li>
                ))}
            </ul>
          </div>
          <div className="relative h-[240px] md:hidden" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/hero-couple-40plus-960.webp`} alt="" className="h-full w-full object-cover object-[70%_30%]" />
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#2d143c] to-transparent" />
          </div>
        </section>

        {/* ───────────── Intentions ───────────── */}
        <section id="intentions" aria-labelledby="intentions-titre" className="scroll-mt-28 border-y border-[#C08FB8]/15 bg-[#482451]/35">
          <div className={`${WRAP} py-6 lg:py-7`}>
            <h2 id="intentions-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[34px]`}>
              Dites ce que vous cherchez, vraiment.
            </h2>
            <p className="mt-1.5 text-[15px] text-[#F7EAF2]/85">
              Vos intentions font partie de votre profil. Elles guident les profils qui vous seront proposés, dès l’ouverture de la découverte.
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-1.5 gap-y-2">
              {INTENTIONS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex h-9 items-center gap-2 rounded-full border border-[#DEA5E1]/45 px-3 text-[13.5px] text-[#F7EAF2]">
                  <Icon className="h-4 w-4 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ───────────── Ce qui vous attend ───────────── */}
        <section id="ouverture" aria-labelledby="attend-titre" className={`${WRAP} scroll-mt-28 pt-8 lg:pt-10`}>
          <h2 id="attend-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[34px]`}>
            Ce qui vous attend sur SferaLuna 40+
          </h2>
          <p className="mt-1.5 text-[15px] text-[#F7EAF2]/85">
            Des fonctionnalités pensées pour des rencontres plus vraies, plus libres et plus proches de vos envies.
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <li key={f.key} className="flex flex-col overflow-hidden rounded-[14px] bg-[#F7EAF2] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.7)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.image} alt="" className="aspect-[19/10] w-full object-cover" style={{ objectPosition: f.position }} loading="lazy" />
                  <div className="flex flex-1 flex-col px-4 pb-4 pt-3.5">
                    <h3 className={`${brandSerif.className} flex items-center gap-2 text-[19px] font-semibold leading-tight text-[#321740]`}>
                      <Icon className="h-5 w-5 shrink-0 text-[#C08FB8]" strokeWidth={1.8} aria-hidden />
                      {f.title}
                    </h3>
                    <p className="mt-2 flex-1 text-[14px] leading-snug text-[#482451]">{f.text}</p>
                    <div className="mt-3.5">
                      <SoonLink href={`/40plus/fonctionnalites#${f.key}`} label={f.title} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ───────────── Comment ça marche ───────────── */}
        <section id="fonctionnement" aria-labelledby="fonctionnement-titre" className={`${WRAP} scroll-mt-28 pt-10 lg:pt-12`}>
          <h2 id="fonctionnement-titre" className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[34px]`}>
            Comment ça marche
          </h2>
          <ol className="relative mt-7 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[22px] hidden h-px bg-[#C08FB8]/40 lg:block" />
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="relative">
                  <span
                    aria-hidden
                    className={`${brandSerif.className} relative mx-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#DEA5E1]/80 bg-[#C08FB8]/35 text-[22px] font-semibold text-[#F7EAF2]`}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-5 flex items-center gap-2.5 text-[16px] font-semibold text-[#F7EAF2]">
                    <Icon className="h-5 w-5 shrink-0 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
                    <span className="sr-only">Étape {i + 1} : </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 pl-[30px] text-[14.5px] leading-snug text-[#F7EAF2]/80">{s.text}</p>
                  {s.soon && (
                    <p className="mt-3 pl-[30px]">
                      <span className="inline-flex h-7 items-center rounded-full border border-[#E8BF90]/55 px-3 text-[12.5px] font-medium text-[#E8BF90]">
                        En préparation
                      </span>
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* ───────────── Vie privée ───────────── */}
        <section id="vie-privee" aria-labelledby="vie-privee-titre" className={`${WRAP} scroll-mt-28 pt-10 lg:pt-12`}>
          <div className="rounded-[18px] border border-[#C08FB8]/35 bg-[#482451]/40 p-6 sm:p-8">
            <h2 id="vie-privee-titre" className={`${brandSerif.className} flex items-center gap-3 text-[30px] font-semibold leading-tight sm:text-[34px]`}>
              <Lock className="h-7 w-7 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
              Votre vie privée, vos règles
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:gap-x-10">
              {PRIVACY.map((p) => (
                <li key={p.title} className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/${p.icon}.webp`} alt="" aria-hidden className="h-14 w-14 shrink-0" loading="lazy" />
                  <p className="text-[15.5px] leading-snug text-[#F7EAF2]/90">
                    <strong className="font-semibold text-[#F7EAF2]">{p.title}</strong> : {p.text}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14.5px] text-[#F7EAF2]/80">
              <Link href="/40plus/securite" className={`rounded font-semibold text-[#E8BF90] underline decoration-1 underline-offset-4 hover:decoration-2 ${FOCUS}`}>
                Sécurité et vie privée dans SferaLuna 40+
              </Link>
            </p>
          </div>
        </section>

        {/* ───────────── Témoignages (réels uniquement) ───────────── */}
        {testimonials.length > 0 && <Testimonials items={testimonials} />}

        {/* ───────────── Appel final ───────────── */}
        <section aria-labelledby="cta-40-titre" className="relative isolate mt-14 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${FK}/01_hero/hero-lune-terrasse-1280.webp`}
            alt=""
            aria-hidden
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_40%]"
            loading="lazy"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#2b1339_0%,rgba(43,19,57,0.3)_30%,rgba(43,19,57,0.3)_70%,#2b1339_100%)]" />
          <div className={`${WRAP} flex min-h-[400px] flex-col items-center justify-center py-14 text-center sm:min-h-[500px]`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${FK}/05_decorations/moon-crescent.svg`} alt="" aria-hidden className="h-8 w-8" />
            <h2
              id="cta-40-titre"
              className={`${brandSerif.className} mt-3 text-[38px] font-semibold leading-[1.08] text-[#F7EAF2] [text-shadow:0_2px_18px_rgba(22,12,42,0.75)] sm:text-[48px]`}
            >
              Votre prochaine histoire
              <br />
              commence ici.
            </h2>
            <Link href={primary.href} className={`${BTN_GOLD} mt-7 h-[52px] px-8`}>
              {primary.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
