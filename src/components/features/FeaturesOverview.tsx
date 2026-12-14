"use client";

/**
 * /fonctionnalites — vue d'ensemble commune du portail SferaLuna.
 *
 * L'essentiel de chaque univers, avec un accès vers sa page détaillée
 * (/women/fonctionnalites, /40plus/fonctionnalites). Le détail n'est pas
 * repris ici, pour éviter les contenus en double.
 *
 * Anciennes ancres (/fonctionnalites#circle, #explorer…) : elles visaient
 * les fonctionnalités Women. Le navigateur ne transmet pas l'ancre au
 * serveur, donc le renvoi se fait ici, côté navigateur.
 */

import { useEffect } from "react";

import Header from "@/components/Header";
import { brandSerif } from "@/components/site/serif";

import { BODY, CrossLinks, FK, MAIN, MaskIcon, TextLink, UniverseAccessCard, UniverseHero } from "./shared";

const LEGACY_WOMEN_ANCHORS = new Set(["explorer", "circle", "messages", "lunagather", "vibeplanner", "vibementor", "vibesphere"]);

export default function FeaturesOverview() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (LEGACY_WOMEN_ANCHORS.has(anchor)) window.location.replace(`/women/fonctionnalites#${anchor}`);
  }, []);

  return (
    <>
      <Header />
      <main className={MAIN}>
        <UniverseHero
          tone="portal"
          title="Fonctionnalités"
          eyebrow="SferaLuna"
          subtitle="Deux univers, des outils pensés pour chacun."
          intro="Chaque univers a ses propres fonctionnalités. Voici l’essentiel de chacun ; le détail se trouve sur sa page."
          photo={{ src: `${FK}/01_hero/banniere-nuit-violette-1280.webp`, position: "60% 50%" }}
        >
          <CrossLinks
            links={[
              { href: "/women/fonctionnalites", label: "Fonctionnalités Women", tone: "women" },
              { href: "/40plus/fonctionnalites", label: "Fonctionnalités 40+", tone: "40plus" },
            ]}
          />
        </UniverseHero>

        <div className={BODY}>
          <h2 className={`${brandSerif.className} text-[30px] font-semibold leading-tight sm:text-[36px]`}>Ce que propose chaque univers</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:gap-6">
            <UniverseAccessCard
              universe="women"
              headingLevel="h3"
              title="fonctionnalités"
              text="Tout est ouvert : découvrir des profils, échanger après un intérêt réciproque, sortir ensemble et partager."
              points={[
                { label: "Explorer les profils", icon: "search" },
                { label: "Affinités de la semaine", icon: "affinites" },
                { label: "Messagerie privée", icon: "message" },
                { label: "Événements LunaGather", icon: "lunagather" },
                { label: "VibePlanner, VibeMentor et VibeSphere", icon: "vibesphere" },
              ]}
              link={{ href: "/women/fonctionnalites", label: "Toutes les fonctionnalités Women" }}
            />
            <UniverseAccessCard
              universe="40plus"
              headingLevel="h3"
              title="fonctionnalités"
              text="L’essentiel est prêt pour vous accueillir. Les fonctions de rencontre ouvrent une à une, une fois testées."
              points={[
                { label: "Un profil complet, distinct des autres univers", icon: "user-circle" },
                { label: "Vérification d’identité", icon: "shield-check" },
                { label: "Confidentialité choisie", icon: "lock" },
                { label: "LifeMatch et découverte", icon: "life-match", soon: true },
                { label: "Affinités de la semaine", icon: "affinites", soon: true },
                { label: "Rencontres progressives", icon: "message", soon: true },
              ]}
              link={{ href: "/40plus/fonctionnalites", label: "Toutes les fonctionnalités 40+" }}
            />
          </div>

          <p className="mt-8 flex items-start gap-2.5 text-[15.5px] leading-relaxed text-[#5b4658]">
            <MaskIcon name="home" color="#7a3b6c" className="mt-0.5 h-5 w-5" />
            <span>
              Un seul compte suffit pour les deux univers ; chaque univers a son propre profil et ses propres conversations.{" "}
              <TextLink href="/comment-ca-marche">Comment ça marche</TextLink>
            </span>
          </p>
        </div>
      </main>
    </>
  );
}
