// src/components/account/UniversesPanel.tsx

"use client";

/**
 * Mon compte › Mes univers.
 *
 * Affiche les univers SferaLuna, l'état de l'adhésion du compte à chacun
 * et permet de rejoindre, mettre en pause ou quitter SferaLuna 40+.
 * Rien n'est publié automatiquement dans 40+ : le profil 40+ part vide.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, Globe, Loader2, Lock, Moon, PauseCircle, PlayCircle, ShieldCheck, Sparkles } from "lucide-react";

import { AccountHeader, BTN_DANGER, BTN_GRADIENT, BTN_OUTLINE, CARD, CardHead } from "@/components/account/kit";
import { useConfirm } from "@/components/ConfirmDialog";
import { cn } from "@/components/site/ui";

type UniverseState = {
  id: "women" | "40plus";
  name: string;
  signature: string;
  member: boolean;
  status: "active" | "paused" | "left" | "suspended" | null;
  profileStatus: "draft" | "complete" | null;
  eligibility: { eligible: boolean; reason: string; eligibleFrom: string | null };
};

function formatDate(date: string | null) {
  if (!date) return null;
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

const PRIVACY_POINTS = [
  "Votre profil, vos photos et vos conversations Women ne sont pas copiés dans 40+.",
  "Vous créez un profil propre à 40+ et choisissez ce que vous y affichez.",
  "Votre âge est contrôlé à partir de votre vérification d'identité, sans être affiché.",
  "Vous pouvez mettre 40+ en pause ou le quitter à tout moment, sans toucher à Women.",
];

export default function UniversesPanel({ onHome }: { onHome: () => void }) {
  const [universes, setUniverses] = useState<UniverseState[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "join" | "pause" | "resume" | "leave">(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch("/api/universes", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Chargement impossible");
      setUniverses(data.universes);
    } catch (error) {
      setLoadError((error as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (action: "join" | "pause" | "resume" | "leave") => {
    if (action === "leave") {
      const ok = await confirm({
        title: "Quitter SferaLuna 40+ ?",
        text: "Votre profil 40+ sera supprimé. Votre compte et votre espace Women ne changent pas.",
        confirmLabel: "Quitter 40+",
      });
      if (!ok) return;
    }
    setBusy(action);
    setMessage(null);
    try {
      const res = await fetch("/api/40plus/membership", {
        method: action === "join" ? "POST" : action === "leave" ? "DELETE" : "PATCH",
        headers: action === "pause" || action === "resume" ? { "Content-Type": "application/json" } : undefined,
        body: action === "pause" || action === "resume" ? JSON.stringify({ action }) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const from = formatDate(data?.eligibleFrom ?? null);
        setMessage({ kind: "error", text: from ? `${data.error} Vous pourrez nous rejoindre à partir du ${from}.` : data?.error || "Action impossible." });
      } else {
        const texts = {
          join: "Bienvenue dans SferaLuna 40+. Votre profil 40+ est créé en brouillon : il n'est visible par personne.",
          pause: "SferaLuna 40+ est en pause. Votre profil n'apparaît plus.",
          resume: "SferaLuna 40+ est de nouveau actif.",
          leave: "Vous avez quitté SferaLuna 40+. Votre profil 40+ a été supprimé.",
        } as const;
        setMessage({ kind: "ok", text: texts[action] });
      }
      await load();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="pb-4">
      <AccountHeader icon={Globe} title="Mes univers" subtitle="Chaque rencontre a son univers. Choisissez ceux que vous rejoignez." onHome={onHome} />

      {message && (
        <div
          role="status"
          className={cn(
            "mb-4 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm",
            message.kind === "ok" ? "border-emerald-300/30 bg-emerald-500/10 text-emerald-100" : "border-red-400/30 bg-red-500/10 text-red-100"
          )}
        >
          {message.kind === "ok" ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {loadError ? (
        <section className={CARD}>
          <p className="text-sm text-red-200">{loadError}</p>
          <button type="button" onClick={load} className={cn(BTN_OUTLINE, "mt-3 px-4 py-2 text-sm")}>
            Réessayer
          </button>
        </section>
      ) : !universes ? (
        <section className={cn(CARD, "flex items-center gap-3 text-sm text-white/70")} aria-busy="true">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement de vos univers…
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {universes.map((u) => (
            <section key={u.id} className={cn(CARD, "flex flex-col sm:p-6")} aria-labelledby={`univers-${u.id}`}>
              <CardHead
                icon={u.id === "women" ? Moon : Sparkles}
                iconClass={u.id === "women" ? "text-fuchsia-300" : "text-amber-200"}
                title={u.name}
                subtitle={u.signature}
                aside={<StatusBadge state={u} />}
              />
              <h2 id={`univers-${u.id}`} className="sr-only">
                {u.name}
              </h2>

              {u.id === "women" ? (
                <p className="text-sm text-white/70">
                  {u.member
                    ? "Votre espace historique. Profil, échanges, abonnement et réglages restent inchangés."
                    : "Complétez votre profil pour accéder à SferaLuna Women."}
                </p>
              ) : (
                <FortyPlusBody state={u} busy={busy} onAct={act} />
              )}
            </section>
          ))}
        </div>
      )}

      {confirmDialog}
    </div>
  );
}

function StatusBadge({ state }: { state: UniverseState }) {
  const map: Record<string, { label: string; className: string }> = {
    active: { label: "Membre", className: "border-emerald-300/30 bg-emerald-500/10 text-emerald-200" },
    paused: { label: "En pause", className: "border-amber-300/30 bg-amber-500/10 text-amber-100" },
    suspended: { label: "Suspendu", className: "border-red-400/30 bg-red-500/10 text-red-200" },
  };
  const s = state.status ? map[state.status] : undefined;
  if (!s) return null;
  return <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium", s.className)}>{s.label}</span>;
}

function FortyPlusBody({
  state,
  busy,
  onAct,
}: {
  state: UniverseState;
  busy: null | "join" | "pause" | "resume" | "leave";
  onAct: (action: "join" | "pause" | "resume" | "leave") => void;
}) {
  const tooYoung = state.eligibility.reason === "too_young";
  const from = formatDate(state.eligibility.eligibleFrom);

  if (state.status === "suspended") {
    return <p className="text-sm text-white/70">Votre accès à cet univers est suspendu. Contactez-nous pour en savoir plus.</p>;
  }

  if (state.status === "active" || state.status === "paused") {
    return (
      <div className="flex flex-1 flex-col">
        <p className="text-sm text-white/70">
          {state.status === "paused"
            ? "Votre profil 40+ n'apparaît plus. Reprenez quand vous voulez."
            : state.profileStatus === "complete"
              ? "Votre profil 40+ est complet. Il est distinct de votre profil Women."
              : "Votre profil 40+ est en brouillon et n'est visible par personne."}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          {state.status === "active" && (
            <Link
              href={state.profileStatus === "complete" ? "/40plus/app" : "/40plus/inscription"}
              className={cn(BTN_GRADIENT, "w-full px-4 py-2.5 text-sm sm:w-auto")}
            >
              {state.profileStatus === "complete" ? "Accéder à mon espace 40+" : "Composer mon profil 40+"}
            </Link>
          )}
          {state.status === "active" ? (
            <button type="button" disabled={busy !== null} onClick={() => onAct("pause")} className={cn(BTN_OUTLINE, "w-full px-4 py-2.5 text-sm sm:w-auto")}>
              {busy === "pause" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PauseCircle className="h-4 w-4" />} Mettre en pause
            </button>
          ) : (
            <button type="button" disabled={busy !== null} onClick={() => onAct("resume")} className={cn(BTN_OUTLINE, "w-full px-4 py-2.5 text-sm sm:w-auto")}>
              {busy === "resume" ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />} Reprendre
            </button>
          )}
          <button type="button" disabled={busy !== null} onClick={() => onAct("leave")} className={cn(BTN_DANGER, "w-full px-4 py-2.5 text-sm sm:w-auto")}>
            {busy === "leave" && <Loader2 className="h-4 w-4 animate-spin" />} Quitter 40+
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <p className="text-sm text-white/70">
        Des rencontres sérieuses, des amitiés et des moments partagés entre adultes de 40 ans et plus, toutes orientations confondues.
      </p>
      <ul className="mt-4 space-y-2">
        {PRIVACY_POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2 text-sm text-white/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        {tooYoung ? (
          <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/70">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {from ? `SferaLuna 40+ vous sera ouvert à partir du ${from}.` : "SferaLuna 40+ est réservé aux personnes de 40 ans et plus."}
          </p>
        ) : (
          <Link href="/40plus/inscription" className={cn(BTN_GRADIENT, "w-full px-5 py-3 text-sm sm:w-auto")}>
            {state.status === "left" ? "Rejoindre à nouveau SferaLuna 40+" : "Rejoindre SferaLuna 40+"}
          </Link>
        )}
      </div>
    </div>
  );
}
