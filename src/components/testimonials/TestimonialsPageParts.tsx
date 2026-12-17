"use client";

/**
 * Éléments interactifs de la page /women/temoignages (rendue côté serveur) :
 * bouton « Retour » et bandeau final adapté à la session.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { useIsLoggedIn } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-temoignages";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#482451] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7EAF2]";
const BTN_ROSE = `inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[linear-gradient(90deg,#DEA5E1_0%,#C08FB8_100%)] px-6 font-semibold text-[#321740] shadow-[0_10px_24px_-14px_rgba(72,36,81,0.9)] transition hover:brightness-105 ${FOCUS}`;
const BTN_LINE = `inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#482451]/60 bg-white/60 px-6 font-semibold text-[#321740] transition hover:border-[#482451] hover:bg-white/85 ${FOCUS}`;

export function BackPill() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/women"))}
      className={`inline-flex h-9 items-center gap-2 rounded-full border border-[#482451]/35 bg-white/60 px-4 text-[14px] font-medium text-[#321740] transition hover:bg-white/85 ${FOCUS}`}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden /> Retour
    </button>
  );
}

export function TestimonialsFinalCta() {
  const loggedIn = useIsLoggedIn();
  return (
    <section aria-labelledby="rejoindre-vibe" className="relative isolate overflow-hidden rounded-[24px] bg-[#F7EAF2] shadow-[0_22px_50px_-34px_rgba(72,36,81,0.8)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/fond-coucher-soleil.webp`} alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_88%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(247,234,242,0.25)_0%,rgba(247,234,242,0.55)_45%,rgba(247,234,242,0.2)_100%)]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/branche-coin.webp`} alt="" aria-hidden loading="lazy" className="absolute bottom-0 left-0 -z-10 hidden w-[170px] sm:block" />
      <div className="flex min-h-[170px] flex-col gap-5 px-6 py-8 sm:pl-44 lg:flex-row lg:items-center lg:pr-8">
        <div className="flex-1">
          <h2 id="rejoindre-vibe" className={`${brandSerif.className} text-[30px] font-bold leading-tight text-[#321740] sm:text-[34px]`}>
            Prête à rejoindre la vibe ?
          </h2>
          <p className="mt-1 text-[16px] text-[#321740]">Des rencontres plus vraies, dans un espace bienveillant et sécurisé.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/women/fonctionnalites" className={BTN_LINE}>
            Découvrir les fonctionnalités
          </Link>
          {loggedIn ? (
            <Link href="/explorer" className={BTN_ROSE}>
              Explorer les profils <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <Link href="/auth?mode=register&univers=women" className={BTN_ROSE}>
              Créer mon profil gratuit <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
