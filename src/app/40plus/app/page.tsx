// src/app/40plus/app/page.tsx

"use client";

/**
 * Tableau de bord SferaLuna 40+ (provisoire).
 * N'affiche que ce qui existe : le profil, ses réglages, et l'état réel des
 * fonctions en préparation. Aucun profil ni aucune activité simulés.
 */

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarHeart, Eye, EyeOff, HeartHandshake, MessageCircleHeart, ShieldCheck, Sparkles, Users } from "lucide-react";

import { fortyDisplay } from "@/components/forty/fonts";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL, cx } from "@/components/forty/theme";
import { Alert, Heading } from "@/components/forty/ui";
import { useFortyProfile } from "@/components/forty/useFortyProfile";
import { CONTACT_POLICIES, GENDERS, INTENTIONS, ORIENTATIONS, SEEKING, SITUATIONS, STRUCTURES, labelOf } from "@/lib/universe/forty-plus-options";
import { getDepartementNom } from "@/lib/locations";

const COMING = [
  { icon: Sparkles, title: "Découverte LifeMatch", text: "Des profils proposés selon vos intentions, votre mode de vie et vos valeurs, avec l’explication de chaque suggestion." },
  { icon: HeartHandshake, title: "Affinités de la semaine", text: "Jusqu’à six profils compatibles chaque semaine, jamais de faux profils pour compléter." },
  { icon: MessageCircleHeart, title: "Messagerie et rencontres progressives", text: "Premier message, échange, puis proposition de rendez-vous, avec l’accord des deux personnes à chaque étape." },
  { icon: Users, title: "Luna Cercles", text: "Des groupes d’intérêts modérés : voyages, culture, gastronomie, nouvelles étapes de vie…" },
  { icon: CalendarHeart, title: "Luna Moments", text: "Des événements entre membres : dîners, balades culturelles, ateliers." },
];

/** Part des rubriques facultatives remplies (les rubriques obligatoires le sont toujours). */
function completion(p: NonNullable<ReturnType<typeof useFortyProfile>["profile"]>) {
  const items = [p.bio.trim().length > 0, p.activites.length > 0, p.sorties.length > 0, p.disponibilites.length > 0, Boolean(p.rythmeCommunication), p.valeurs.length > 0, p.interets.length > 0];
  return Math.round(((items.filter(Boolean).length + 4) / (items.length + 4)) * 100);
}

function Dashboard() {
  const params = useSearchParams();
  const { profile, error } = useFortyProfile();

  if (error) return <Alert>{error}</Alert>;
  if (!profile) return null;

  if (profile.status !== "complete") {
    return (
      <div className={cx(PANEL, "max-w-2xl p-6 sm:p-10")}>
        <Heading>Terminez votre profil</Heading>
        <p className="mt-4 text-[16px] text-[#F4EAE3]/80">Votre profil 40+ est en brouillon. Il vous reste quelques étapes.</p>
        <Link href="/40plus/inscription" className={cx(BTN_PRIMARY, "mt-6")}>
          Reprendre mon profil
        </Link>
      </div>
    );
  }

  const pct = completion(profile);
  const visible = [
    { label: "Genre", value: labelOf(GENDERS, profile.gender), shown: profile.genderVisible },
    { label: "Orientation", value: labelOf(ORIENTATIONS, profile.orientation), shown: profile.orientationVisible },
    { label: "Situation", value: labelOf(SITUATIONS, profile.situation), shown: profile.situationVisible },
    { label: "Type de relation", value: labelOf(STRUCTURES, profile.relationshipStructure), shown: profile.relationshipStructureVisible },
  ].filter((v) => v.value);

  return (
    <div className="space-y-8">
      {params.get("bienvenue") && (
        <Alert kind="ok">Votre profil SferaLuna 40+ est prêt. Bienvenue.</Alert>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <Heading>Bienvenue, {profile.pseudonyme}</Heading>
        <p className="text-[15px] text-[#F4EAE3]/65">{getDepartementNom(profile.departement) || profile.departement}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Profil */}
        <section className={cx(PANEL, "p-6 lg:col-span-2")} aria-labelledby="profil-titre">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="profil-titre" className={cx(fortyDisplay.className, "text-2xl font-medium")}>Votre profil</h2>
              <p className="mt-1 text-[15px] text-[#F4EAE3]/70">Rempli à {pct} %. Un profil détaillé rendra les suggestions plus justes.</p>
            </div>
            <Link href="/40plus/app/profil" className={cx(BTN_SECONDARY, "h-10 shrink-0 px-4 text-sm")}>
              Modifier
            </Link>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#F4EAE3]/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Profil rempli">
            <div className="h-full rounded-full bg-[#B78A63]" style={{ width: `${pct}%` }} />
          </div>
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-[#F4EAE3]/60">Vos intentions</dt>
              <dd className="mt-1 text-[15px]">{profile.intentions.map((v) => labelOf(INTENTIONS, v)).join(", ")}</dd>
            </div>
            <div>
              <dt className="text-sm text-[#F4EAE3]/60">Vous souhaitez rencontrer</dt>
              <dd className="mt-1 text-[15px]">
                {profile.seekingGenders.map((v) => labelOf(SEEKING, v).toLowerCase()).join(", ")}, de {profile.searchAgeMin} à {profile.searchAgeMax} ans
              </dd>
            </div>
          </dl>
        </section>

        {/* Confidentialité */}
        <section className={cx(PANEL, "p-6")} aria-labelledby="visibilite-titre">
          <h2 id="visibilite-titre" className={cx(fortyDisplay.className, "text-2xl font-medium")}>Votre visibilité</h2>
          <p className="mt-2 flex items-start gap-2 text-[15px] text-[#F4EAE3]/80">
            <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-[#E2C29F]" aria-hidden />
            Aujourd’hui, personne ne voit votre profil : la découverte n’est pas encore ouverte.
          </p>
          <p className="mt-3 text-[15px] text-[#F4EAE3]/80">
            {profile.discoverable ? "Vous apparaîtrez dans la découverte dès son ouverture." : "Vous n’apparaîtrez pas dans la découverte à son ouverture."}
          </p>
          <p className="mt-3 text-[15px] text-[#F4EAE3]/80">Premier message : {labelOf(CONTACT_POLICIES, profile.contactPolicy).toLowerCase()}.</p>
          {visible.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-[#653B55]/60 pt-4 text-sm">
              {visible.map((v) => (
                <li key={v.label} className="flex items-center gap-2 text-[#F4EAE3]/75">
                  {v.shown ? <Eye className="h-4 w-4 text-[#E2C29F]" aria-hidden /> : <EyeOff className="h-4 w-4" aria-hidden />}
                  {v.label} : {v.shown ? "affiché" : "masqué"}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Ouverture progressive */}
      <section aria-labelledby="bientot-titre">
        <h2 id="bientot-titre" className={cx(fortyDisplay.className, "text-[28px] font-medium")}>Ce qui ouvre progressivement</h2>
        <p className="mt-2 max-w-2xl text-[15px] text-[#F4EAE3]/70">
          Chaque fonction apparaîtra ici dès qu’elle aura été testée. D’ici là, rien n’est simulé dans votre espace.
        </p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {COMING.map((c) => (
            <li key={c.title} className="flex gap-4 rounded-[24px] border border-[#653B55]/70 p-5">
              <c.icon className="mt-0.5 h-5 w-5 shrink-0 text-[#E2C29F]" aria-hidden />
              <div>
                <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                  {c.title}
                  <span className="rounded-full bg-[#653B55]/70 px-2.5 py-0.5 text-xs font-medium">En préparation</span>
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#F4EAE3]/70">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Sécurité */}
      <section className="flex gap-4 rounded-[24px] border border-[#B78A63]/40 p-5" aria-labelledby="securite-titre">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#E2C29F]" aria-hidden />
        <div>
          <h2 id="securite-titre" className="font-semibold">Avant une première rencontre</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-[#F4EAE3]/75">
            Choisissez un lieu public, prévenez un proche, gardez votre propre moyen de transport, et ne partagez jamais
            d’argent ni de coordonnées bancaires. <Link href="/40plus/securite" className="text-[#E2C29F] underline-offset-4 hover:underline">Nos conseils de sécurité</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default function FortyDashboardPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}
