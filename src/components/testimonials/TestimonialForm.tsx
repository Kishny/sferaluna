"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, MessageSquarePlus } from "lucide-react";
import StarRating from "./StarRating";
import { WOMEN_MIN_AGE } from "@/lib/universe/config";

export interface TestimonialFormInitial {
  content?: string;
  age?: number;
  city?: string;
  rating?: number;
  showAvatar?: boolean;
}

/**
 * Formulaire de témoignage partagé SferaLuna.
 *
 * Réutilisé sur :
 * - /temoignages ;
 * - la bannière d'incitation dans Mon Compte (en modal).
 *
 * Gère : contenu, note en étoiles, ville, âge, consentement photo.
 */
export default function TestimonialForm({
  profileImage,
  initial,
  onSuccess,
  onCancel,
  tone = "night",
}: {
  /** Photo de profil de la membre, pour l'aperçu de l'opt-in. */
  profileImage?: string | null;
  /** Valeurs pré-remplies (modification d'un témoignage existant). */
  initial?: TestimonialFormInitial;
  onSuccess?: () => void;
  onCancel?: () => void;
  /** "night" (défaut, Mon Compte) ou "ivory" (page publique claire, vouvoiement). */
  tone?: "night" | "ivory";
}) {
  const ivory = tone === "ivory";
  const t = ivory
    ? {
        success: "flex items-center justify-center gap-2 rounded-2xl border border-[#C08FB8]/50 bg-[#F7EAF2] p-4 text-sm font-medium text-[#321740]",
        successText: "Merci ! Votre témoignage sera visible après validation. 💜",
        form: "rounded-3xl border border-[#C08FB8]/40 bg-[#F7EAF2] p-4 text-left text-[#321740] shadow-2xl sm:p-6",
        title: "mb-3 flex items-center gap-2 text-sm font-semibold text-[#321740] sm:mb-4 sm:text-base",
        titleText: "Partagez votre expérience",
        label: "text-xs font-medium text-[#482451]",
        labelText: "Votre note",
        field:
          "border border-[#C08FB8]/55 bg-white/85 text-[#321740] placeholder:text-[#482451]/55 outline-none focus:border-[#482451] focus:ring-2 focus:ring-[#DEA5E1]/60",
        placeholder: "Racontez-nous votre expérience… 20 à 500 caractères.",
        counter: "text-[#482451]",
        consent: "border border-[#C08FB8]/40 bg-white/60",
        consentText: "text-xs leading-snug text-[#321740]",
        consentHint: "block text-[#482451]",
        consentHintText: "(ajoutez d’abord une photo de profil pour l’activer)",
        accent: "accent-[#482451]",
        error: "text-[#482451] font-semibold",
        submit:
          "rounded-full bg-[linear-gradient(90deg,#DEA5E1_0%,#C08FB8_100%)] px-5 py-2.5 text-sm font-semibold text-[#321740] transition hover:brightness-105 disabled:opacity-50 sm:px-6",
        cancel: "rounded-full border border-[#C08FB8] px-5 py-2.5 text-sm font-semibold text-[#482451] transition hover:border-[#482451] sm:px-6",
      }
    : {
        success: "flex items-center justify-center gap-2 rounded-2xl border border-emerald-300/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-200",
        successText: "Merci ! Ton témoignage sera visible après validation. 💜",
        form: "rounded-3xl border border-violet-300/20 bg-[#1b0d38] p-4 text-left shadow-2xl sm:p-6",
        title: "mb-3 flex items-center gap-2 text-sm font-semibold text-white sm:mb-4 sm:text-base",
        titleText: "Partage ton expérience",
        label: "text-xs font-medium text-white/70",
        labelText: "Ta note",
        field: "border border-violet-300/20 bg-white/[0.05] text-white placeholder:text-white/40 outline-none focus:border-fuchsia-300/60",
        placeholder: "Raconte-nous ton expérience… 20 à 500 caractères.",
        counter: "text-white/50",
        consent: "border border-violet-300/15 bg-white/[0.03]",
        consentText: "text-xs leading-snug text-white/80",
        consentHint: "block text-white/50",
        consentHintText: "(ajoute d'abord une photo de profil pour l'activer)",
        accent: "accent-fuchsia-500",
        error: "text-red-300",
        submit: "rounded-full bg-gradient-to-r from-fuchsia-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50 sm:px-6",
        cancel: "rounded-full border border-violet-300/30 px-5 py-2.5 text-sm text-white/80 transition hover:border-fuchsia-300/60 sm:px-6",
      };
  const [content, setContent] = useState(initial?.content ?? "");
  const [rating, setRating] = useState(initial?.rating ?? 5);
  const [city, setCity] = useState(initial?.city ?? "");
  const [age, setAge] = useState(initial?.age ? String(initial.age) : "");
  const [showAvatar, setShowAvatar] = useState(initial?.showAvatar ?? false);

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          rating,
          city: city.trim() || undefined,
          age: age ? Number(age) : undefined,
          showAvatar,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        setError(data?.error ?? "Une erreur est survenue.");
        setStatus("error");
        return;
      }

      setStatus("success");
      onSuccess?.();
    } catch {
      setError("Erreur de connexion au serveur.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        role="status"
        className={t.success}
      >
        <CheckCircle size={18} aria-hidden />
        {t.successText}
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={t.form}
    >
      <h3 className={t.title}>
        <MessageSquarePlus size={18} aria-hidden />
        {t.titleText}
      </h3>

      {/* Note en étoiles */}
      <div className="mb-3 flex items-center gap-3">
        <span className={t.label}>{t.labelText}</span>
        <StarRating value={rating} onChange={setRating} size={24} tone={tone} />
      </div>

      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder={t.placeholder}
        aria-label="Témoignage"
        rows={3}
        maxLength={500}
        className={`mb-1 w-full resize-none rounded-xl px-3 py-2.5 text-sm transition sm:px-4 sm:py-3 ${t.field} ${ivory ? "" : "focus:ring-2 focus:ring-fuchsia-500/20"}`}
      />

      <p className={`mb-3 text-right text-xs sm:mb-4 ${t.counter}`}>
        {content.length}/500
      </p>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:gap-3">
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Ville (optionnel)"
          aria-label="Ville (optionnel)"
          maxLength={60}
          className={`h-11 w-full rounded-xl px-3 text-sm sm:px-4 ${t.field}`}
        />

        <input
          type="number"
          value={age}
          onChange={(event) => setAge(event.target.value)}
          placeholder="Âge (optionnel)"
          aria-label="Âge (optionnel)"
          min={WOMEN_MIN_AGE}
          max={99}
          className={`h-11 w-full rounded-xl px-3 text-sm sm:w-52 sm:px-4 ${t.field}`}
        />
      </div>

      {/* Consentement photo */}
      <label className={`mb-4 flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${t.consent}`}>
        <input
          type="checkbox"
          checked={showAvatar}
          onChange={(event) => setShowAvatar(event.target.checked)}
          className={`h-4 w-4 shrink-0 ${t.accent}`}
        />

        {showAvatar && profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profileImage}
            alt="Aperçu"
            className="h-8 w-8 shrink-0 rounded-full object-cover"
          />
        ) : null}

        <span className={t.consentText}>
          Afficher ma photo de profil avec mon témoignage
          {!profileImage && (
            <span className={t.consentHint}>{t.consentHintText}</span>
          )}
        </span>
      </label>

      {status === "error" && (
        <p role="alert" className={`mb-3 text-sm ${t.error}`}>{error}</p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
        <button
          type="submit"
          disabled={status === "loading" || content.trim().length < 20}
          className={t.submit}
        >
          {status === "loading" ? "Envoi…" : "Envoyer"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={t.cancel}
          >
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}
