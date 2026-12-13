// src/components/forty/ProfileForm.tsx

"use client";

/**
 * Formulaire du profil SferaLuna 40+, en six étapes.
 * - mode "onboarding" : fin de l'inscription, la dernière étape termine le profil ;
 * - mode "edit"       : modification depuis l'espace membre, toutes les étapes accessibles.
 * Chaque étape est enregistrée à « Continuer » (PUT /api/40plus/profile).
 */

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { DEPARTEMENTS } from "@/lib/locations";
import {
  ACTIVITES,
  CONTACT_POLICIES,
  DISPONIBILITES,
  GENDERS,
  INTENTIONS,
  ORIENTATIONS,
  RYTHMES,
  SEEKING,
  SITUATIONS,
  SORTIES,
  STRUCTURES,
  VALEURS,
  labelOf,
} from "@/lib/universe/forty-plus-options";

import { fortyDisplay } from "./fonts";
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, PANEL, cx } from "./theme";
import { Alert, ChipGroup, FieldLabel, RadioGroup, TagInput, VisibleToggle } from "./ui";

export type FortyProfile = {
  status: "draft" | "complete";
  discoverable: boolean;
  pseudonyme: string;
  bio: string;
  departement: string;
  rayon: string;
  gender: string;
  genderVisible: boolean;
  orientation: string;
  orientationVisible: boolean;
  situation: string;
  situationVisible: boolean;
  relationshipStructure: string;
  relationshipStructureVisible: boolean;
  sensitiveDataConsent: boolean;
  intentions: string[];
  seekingGenders: string[];
  searchAgeMin: number;
  searchAgeMax: number;
  limites: string[];
  activites: string[];
  sorties: string[];
  disponibilites: string[];
  rythmeCommunication: string;
  valeurs: string[];
  interets: string[];
  contactPolicy: string;
};

type Key = keyof FortyProfile;

const STEPS: { title: string; intro: string; keys: Key[] }[] = [
  { title: "Vous", intro: "Ce que les autres membres verront en premier.", keys: ["pseudonyme", "bio", "departement", "rayon"] },
  {
    title: "Identité et situation",
    intro: "Toutes ces informations sont facultatives. Elles restent privées tant que vous ne cochez pas « Afficher sur mon profil ».",
    keys: ["gender", "genderVisible", "orientation", "orientationVisible", "situation", "situationVisible", "relationshipStructure", "relationshipStructureVisible", "sensitiveDataConsent"],
  },
  { title: "Ce que vous cherchez", intro: "Vos intentions et vos critères guideront les profils proposés.", keys: ["intentions", "seekingGenders", "searchAgeMin", "searchAgeMax", "limites"] },
  { title: "Mode de vie", intro: "Ce que vous aimez faire, et à quel rythme.", keys: ["activites", "sorties", "disponibilites", "rythmeCommunication"] },
  { title: "Valeurs et centres d’intérêt", intro: "Ce qui compte pour vous.", keys: ["valeurs", "interets"] },
  { title: "Confidentialité", intro: "Qui peut vous écrire, et quand vous apparaissez.", keys: ["contactPolicy", "discoverable"] },
];

const SENSITIVE: { key: "gender" | "orientation" | "situation" | "relationshipStructure"; label: string; options: typeof GENDERS }[] = [
  { key: "gender", label: "Genre", options: GENDERS },
  { key: "orientation", label: "Orientation", options: ORIENTATIONS },
  { key: "situation", label: "Situation", options: SITUATIONS },
  { key: "relationshipStructure", label: "Type de relation que vous vivez", options: STRUCTURES },
];

function stepError(step: number, d: FortyProfile): string | null {
  if (step === 0) {
    if (d.pseudonyme.trim().length < 2) return "Choisissez un pseudonyme d’au moins 2 caractères.";
    if (!d.departement) return "Indiquez votre département.";
  }
  if (step === 1) {
    const any = SENSITIVE.some((s) => d[s.key]);
    if (any && !d.sensitiveDataConsent) return "Cochez le consentement pour enregistrer ces informations, ou laissez-les vides.";
  }
  if (step === 2) {
    if (!d.intentions.length) return "Choisissez au moins une intention.";
    if (!d.seekingGenders.length) return "Indiquez qui vous souhaitez rencontrer.";
    if (d.searchAgeMax < d.searchAgeMin) return "L’âge maximum doit être supérieur ou égal à l’âge minimum.";
  }
  return null;
}

export default function ProfileForm({
  mode,
  initial,
  onDone,
}: {
  mode: "onboarding" | "edit";
  initial: FortyProfile;
  onDone: (profile: FortyProfile) => void;
}) {
  const [draft, setDraft] = useState<FortyProfile>(initial);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(mode === "edit" ? STEPS.length - 1 : 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const set = <K extends Key>(key: K, value: FortyProfile[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setSaved(false);
  };

  const last = step === STEPS.length - 1;

  const save = async (next: number | "finish") => {
    const problem = stepError(step, draft);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    const body: Record<string, unknown> = {};
    for (const k of STEPS[step].keys) body[k] = draft[k];
    if (Array.isArray(body.limites)) body.limites = (body.limites as string[]).map((l) => l.trim()).filter(Boolean);
    if (next === "finish" && mode === "onboarding") body.complete = true;
    try {
      const res = await fetch("/api/40plus/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Enregistrement impossible. Réessayez.");
        return;
      }
      setDraft(data.profile);
      if (next === "finish") {
        if (mode === "edit") setSaved(true);
        onDone(data.profile);
        return;
      }
      setStep(next);
      setReached((r) => Math.max(r, next));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setSaving(false);
    }
  };

  const current = STEPS[step];

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      {/* Étapes */}
      <nav aria-label="Étapes du profil">
        <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1">
          {STEPS.map((s, i) => {
            const done = i < step || (mode === "edit" && i !== step);
            const reachable = i <= reached;
            return (
              <li key={s.title} className="shrink-0">
                <button
                  type="button"
                  disabled={!reachable || saving}
                  onClick={() => {
                    setError(null);
                    setStep(i);
                  }}
                  aria-current={i === step ? "step" : undefined}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[15px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]",
                    i === step ? "bg-[#653B55]/50 text-[#F4EAE3]" : "text-[#F4EAE3]/65 hover:text-[#F4EAE3]",
                    !reachable && "cursor-not-allowed opacity-40"
                  )}
                >
                  <span
                    className={cx(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm",
                      i === step ? "border-[#B78A63] text-[#E2C29F]" : "border-[#653B55]"
                    )}
                  >
                    {done && i < reached + 1 && i !== step && mode === "onboarding" ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="whitespace-nowrap lg:whitespace-normal">{s.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <section className={cx(PANEL, "p-5 sm:p-8")} aria-labelledby="etape-titre">
        <p className="text-sm text-[#E2C29F]">
          Étape {step + 1} sur {STEPS.length}
        </p>
        <h2 id="etape-titre" className={cx(fortyDisplay.className, "mt-1 text-[30px] font-medium leading-tight")}>
          {current.title}
        </h2>
        <p className="mt-1.5 text-[15px] text-[#F4EAE3]/70">{current.intro}</p>

        <div className="mt-7 space-y-7">
          {step === 0 && (
            <>
              <div>
                <FieldLabel htmlFor="pseudo" required hint="Propre à SferaLuna 40+. Évitez votre nom complet.">
                  Pseudonyme
                </FieldLabel>
                <input id="pseudo" className={INPUT} value={draft.pseudonyme} maxLength={40} onChange={(e) => set("pseudonyme", e.target.value)} autoComplete="nickname" />
              </div>
              <div>
                <FieldLabel htmlFor="dep" required hint="Seul le département est affiché, jamais votre adresse.">
                  Département
                </FieldLabel>
                <select id="dep" className={INPUT} value={draft.departement} onChange={(e) => set("departement", e.target.value)}>
                  <option value="">Choisir…</option>
                  {DEPARTEMENTS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code} · {d.nom}
                    </option>
                  ))}
                </select>
              </div>
              <RadioGroup
                label="Où rencontrer ?"
                options={[
                  { value: "departement", label: "Dans mon département" },
                  { value: "region", label: "Dans ma région" },
                  { value: "france", label: "Partout en France" },
                ]}
                value={draft.rayon}
                onChange={(v) => set("rayon", v)}
              />
              <div>
                <FieldLabel htmlFor="bio" hint="Quelques lignes sur vous, ce que vous aimez, ce que vous cherchez.">
                  À propos de vous
                </FieldLabel>
                <textarea id="bio" rows={5} maxLength={600} className={cx(INPUT, "resize-y leading-relaxed")} value={draft.bio} onChange={(e) => set("bio", e.target.value)} />
                <p className="mt-1 text-right text-xs text-[#F4EAE3]/50">{draft.bio.length} / 600</p>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              {SENSITIVE.map((s) => (
                <div key={s.key} className="border-b border-[#653B55]/60 pb-6 last:border-0">
                  <RadioGroup label={s.label} options={s.options} value={draft[s.key]} onChange={(v) => set(s.key, v)} emptyLabel="Je préfère ne pas répondre" />
                  <VisibleToggle
                    checked={draft[`${s.key}Visible` as Key] as boolean}
                    disabled={!draft[s.key]}
                    onChange={(v) => set(`${s.key}Visible` as Key, v as never)}
                  />
                </div>
              ))}
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#653B55] p-4 text-[15px] leading-relaxed focus-within:ring-2 focus-within:ring-[#B78A63]">
                <input
                  type="checkbox"
                  checked={draft.sensitiveDataConsent}
                  onChange={(e) => set("sensitiveDataConsent", e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#B78A63]"
                />
                <span>
                  J’accepte que SferaLuna enregistre ces informations, qui peuvent révéler ma vie intime, pour me proposer des
                  rencontres compatibles. Je peux les modifier ou retirer mon accord à tout moment ; elles sont alors effacées.
                </span>
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <ChipGroup label="Vos intentions" required hint="Plusieurs choix possibles." options={INTENTIONS} value={draft.intentions} onChange={(v) => set("intentions", v)} />
              <ChipGroup label="Vous souhaitez rencontrer" required options={SEEKING} value={draft.seekingGenders} onChange={(v) => set("seekingGenders", v)} />
              <fieldset>
                <legend className="text-[15px] font-medium">Âge des personnes recherchées</legend>
                <div className="mt-3 flex items-center gap-3">
                  <label className="sr-only" htmlFor="age-min">Âge minimum</label>
                  <input id="age-min" type="number" inputMode="numeric" min={40} max={120} className={cx(INPUT, "w-28")} value={draft.searchAgeMin} onChange={(e) => set("searchAgeMin", Math.max(40, Number(e.target.value) || 40))} />
                  <span className="text-[#F4EAE3]/70">à</span>
                  <label className="sr-only" htmlFor="age-max">Âge maximum</label>
                  <input id="age-max" type="number" inputMode="numeric" min={40} max={120} className={cx(INPUT, "w-28")} value={draft.searchAgeMax} onChange={(e) => set("searchAgeMax", Math.min(120, Number(e.target.value) || 99))} />
                  <span className="text-[#F4EAE3]/70">ans</span>
                </div>
              </fieldset>
              <div>
                <FieldLabel htmlFor="limites" hint="Une limite par ligne, par exemple : « Pas de rencontre avant un appel vidéo ». Visible par les profils compatibles.">
                  Vos limites relationnelles
                </FieldLabel>
                <textarea
                  id="limites"
                  rows={3}
                  className={cx(INPUT, "resize-y")}
                  value={draft.limites.join("\n")}
                  onChange={(e) =>
                    set(
                      "limites",
                      e.target.value
                        .split("\n")
                        .map((l) => l.slice(0, 120))
                        .slice(0, 10)
                    )
                  }
                  onBlur={() => set("limites", draft.limites.map((l) => l.trim()).filter(Boolean))}
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <ChipGroup label="Activités que vous appréciez" options={ACTIVITES} value={draft.activites} onChange={(v) => set("activites", v)} max={15} />
              <ChipGroup label="Pour une première rencontre, vous préférez" options={SORTIES} value={draft.sorties} onChange={(v) => set("sorties", v)} />
              <ChipGroup label="Vos disponibilités" options={DISPONIBILITES} value={draft.disponibilites} onChange={(v) => set("disponibilites", v)} />
              <RadioGroup label="Votre rythme pour échanger" options={RYTHMES} value={draft.rythmeCommunication} onChange={(v) => set("rythmeCommunication", v)} emptyLabel="Pas de préférence" />
            </>
          )}

          {step === 4 && (
            <>
              <ChipGroup label="Vos valeurs" hint="Jusqu’à cinq." options={VALEURS} value={draft.valeurs} onChange={(v) => set("valeurs", v)} max={5} />
              <TagInput label="Vos centres d’intérêt" hint="Ajoutez vos passions avec vos propres mots, jusqu’à 20." value={draft.interets} onChange={(v) => set("interets", v)} />
            </>
          )}

          {step === 5 && (
            <>
              <RadioGroup label="Qui pourra vous écrire en premier ?" options={CONTACT_POLICIES} value={draft.contactPolicy} onChange={(v) => set("contactPolicy", v)} />
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#653B55] p-4 text-[15px] leading-relaxed focus-within:ring-2 focus-within:ring-[#B78A63]">
                <input type="checkbox" checked={draft.discoverable} onChange={(e) => set("discoverable", e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#B78A63]" />
                <span>
                  Apparaître dans la découverte dès son ouverture.
                  <span className="block text-sm text-[#F4EAE3]/60">La découverte n’est pas encore ouverte : aujourd’hui, personne ne voit votre profil.</span>
                </span>
              </label>
              <div className="rounded-2xl border border-[#653B55] p-4">
                <p className="text-[15px] font-medium">Sur votre profil, les autres membres verront</p>
                <ul className="mt-2 space-y-1 text-[15px] text-[#F4EAE3]/80">
                  <li>{draft.pseudonyme || "Votre pseudonyme"}, votre âge et votre département</li>
                  {draft.intentions.length > 0 && <li>Vos intentions : {draft.intentions.map((v) => labelOf(INTENTIONS, v).toLowerCase()).join(", ")}</li>}
                  {SENSITIVE.filter((s) => draft[s.key] && draft[`${s.key}Visible` as Key]).map((s) => (
                    <li key={s.key}>
                      {s.label} : {labelOf(s.options, draft[s.key]).toLowerCase()}
                    </li>
                  ))}
                  <li>Votre texte, votre mode de vie, vos valeurs et vos centres d’intérêt</li>
                </ul>
                <p className="mt-2 text-sm text-[#F4EAE3]/60">Votre date de naissance, votre nom et votre e-mail ne sont jamais affichés.</p>
              </div>
            </>
          )}
        </div>

        <div className="mt-8 space-y-4">
          {error && <Alert>{error}</Alert>}
          {saved && <Alert kind="ok">Modifications enregistrées.</Alert>}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {step > 0 ? (
              <button type="button" className={BTN_SECONDARY} disabled={saving} onClick={() => { setError(null); setStep(step - 1); }}>
                Étape précédente
              </button>
            ) : (
              <span />
            )}
            {mode === "edit" ? (
              <button type="button" className={BTN_PRIMARY} disabled={saving} onClick={() => save("finish")}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Enregistrer
              </button>
            ) : (
              <button type="button" className={BTN_PRIMARY} disabled={saving} onClick={() => save(last ? "finish" : step + 1)}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {last ? "Terminer mon profil" : "Continuer"}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
