// src/app/40plus/inscription/page.tsx

"use client";

/**
 * Inscription SferaLuna 40+ (web).
 *
 * 1. Vérification d'identité (Stripe Identity, retour sur cette page) ;
 * 2. Éligibilité : date de naissance vérifiée, 40 ans ou plus ;
 * 3. Profil 40+ en six étapes, puis accès à l'espace membre.
 *
 * Un membre de Women passe directement à l'étape 2 (identité déjà vérifiée).
 * Rien n'est repris de son profil Women.
 */

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";

import ProfileForm, { type FortyProfile } from "@/components/forty/ProfileForm";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL, cx } from "@/components/forty/theme";
import { Alert, FortyShell, Heading, LogoutButton } from "@/components/forty/ui";

type Phase =
  | { kind: "loading" }
  | { kind: "identity"; error?: string }
  | { kind: "pending"; timedOut?: boolean }
  | { kind: "ineligible"; message: string }
  | { kind: "paused" }
  | { kind: "suspended" }
  | { kind: "error"; message: string }
  | { kind: "form"; profile: FortyProfile };

function formatDate(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

function Inscription() {
  const router = useRouter();
  const params = useSearchParams();
  const returning = params.get("verification") === "retour";
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [starting, setStarting] = useState(false);
  const polls = useRef(0);

  const loadProfile = useCallback(async () => {
    const res = await fetch("/api/40plus/profile", { cache: "no-store" });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.profile) {
      setPhase({ kind: "error", message: data?.error || "Votre profil 40+ n’a pas pu être chargé." });
      return;
    }
    if (data.profile.status === "complete") router.replace("/40plus/app");
    else setPhase({ kind: "form", profile: data.profile });
  }, [router]);

  const join = useCallback(async () => {
    const res = await fetch("/api/40plus/membership", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return loadProfile();
    if (data?.code === "too_young") {
      const from = formatDate(data.eligibleFrom);
      setPhase({
        kind: "ineligible",
        message: from
          ? `SferaLuna 40+ est réservé aux personnes de 40 ans et plus. Il vous sera ouvert à partir du ${from}.`
          : "SferaLuna 40+ est réservé aux personnes de 40 ans et plus.",
      });
      return;
    }
    if (data?.code === "identity_required") return setPhase({ kind: "identity" });
    if (data?.code === "suspended" || data?.code === "banned") return setPhase({ kind: "suspended" });
    setPhase({ kind: "error", message: data?.error || "L’accès à SferaLuna 40+ n’a pas pu être ouvert." });
  }, [loadProfile]);

  const check = useCallback(async () => {
    try {
      const [uRes, iRes] = await Promise.all([
        fetch("/api/universes", { cache: "no-store" }),
        fetch("/api/identity-verification", { cache: "no-store" }),
      ]);
      if (uRes.status === 401) {
        router.replace("/auth?mode=register&univers=40plus");
        return;
      }
      const u = await uRes.json();
      const i = iRes.ok ? await iRes.json() : {};
      const forty = u?.universes?.find((x: { id: string }) => x.id === "40plus");

      if (forty?.status === "active") return loadProfile();
      if (forty?.status === "paused") return setPhase({ kind: "paused" });
      if (forty?.status === "suspended") return setPhase({ kind: "suspended" });

      if (i?.identityVerified) return join();
      if (i?.identityVerificationStatus === "pending" || returning) {
        polls.current += 1;
        setPhase({ kind: "pending", timedOut: polls.current > 30 });
        return;
      }
      setPhase({ kind: "identity", error: i?.identityVerificationStatus === "failed" ? "La dernière vérification n’a pas abouti. Vous pouvez la recommencer." : undefined });
    } catch {
      setPhase({ kind: "error", message: "Connexion impossible. Vérifiez votre réseau et rechargez la page." });
    }
  }, [join, loadProfile, returning, router]);

  useEffect(() => {
    check();
  }, [check]);

  // Retour de Stripe : la confirmation arrive par webhook, quelques secondes plus tard.
  useEffect(() => {
    if (phase.kind !== "pending" || phase.timedOut) return;
    const t = setTimeout(check, 4000);
    return () => clearTimeout(t);
  }, [phase, check]);

  const startVerification = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/40plus/identity-verification", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      if (data?.code === "already_verified") return join();
      setPhase({ kind: "identity", error: data?.error || "La vérification n’a pas pu démarrer. Réessayez." });
    } finally {
      setStarting(false);
    }
  };

  return (
    <FortyShell aside={<LogoutButton />}>
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        {phase.kind === "form" ? (
          <>
            <Heading>Composez votre profil 40+</Heading>
            <p className="mb-8 mt-3 max-w-2xl text-[16px] text-[#F4EAE3]/75">
              Six étapes, enregistrées au fur et à mesure. Vous pourrez tout modifier ensuite depuis votre espace.
            </p>
            <ProfileForm mode="onboarding" initial={phase.profile} onDone={() => router.push("/40plus/app?bienvenue=1")} />
          </>
        ) : (
          <div className={cx(PANEL, "mx-auto max-w-2xl p-6 sm:p-10")}>
            {phase.kind === "loading" && (
              <p className="flex items-center gap-3 text-[16px]" aria-busy="true">
                <Loader2 className="h-5 w-5 animate-spin" /> Préparation de votre inscription…
              </p>
            )}

            {phase.kind === "identity" && (
              <>
                <ShieldCheck className="h-8 w-8 text-[#E2C29F]" aria-hidden />
                <Heading className="mt-4">Vérifions votre identité</Heading>
                <p className="mt-4 text-[16px] leading-relaxed text-[#F4EAE3]/80">
                  Chaque membre de SferaLuna 40+ est vérifié : une photo de votre pièce d’identité, puis un selfie en
                  direct. La vérification est réalisée par Stripe et prend environ deux minutes.
                </p>
                <ul className="mt-4 space-y-1.5 text-[15px] text-[#F4EAE3]/70">
                  <li>Nous retenons uniquement votre date de naissance, pour confirmer vos 40 ans.</li>
                  <li>Elle n’est jamais affichée sur votre profil.</li>
                  <li>Votre pièce d’identité n’est pas conservée par SferaLuna.</li>
                </ul>
                {phase.error && (
                  <div className="mt-6">
                    <Alert>{phase.error}</Alert>
                  </div>
                )}
                <button type="button" onClick={startVerification} disabled={starting} className={cx(BTN_PRIMARY, "mt-8 w-full sm:w-auto")}>
                  {starting && <Loader2 className="h-4 w-4 animate-spin" />} Vérifier mon identité
                </button>
              </>
            )}

            {phase.kind === "pending" && (
              <>
                <Heading>Vérification en cours</Heading>
                {phase.timedOut ? (
                  <>
                    <p className="mt-4 text-[16px] leading-relaxed text-[#F4EAE3]/80">
                      La confirmation prend plus de temps que prévu. Rechargez cette page dans quelques minutes ; si la
                      vérification a échoué, vous pourrez la recommencer.
                    </p>
                    <button type="button" onClick={() => { polls.current = 0; check(); }} className={cx(BTN_SECONDARY, "mt-6")}>
                      Vérifier à nouveau
                    </button>
                  </>
                ) : (
                  <p className="mt-4 flex items-center gap-3 text-[16px] text-[#F4EAE3]/80" aria-live="polite">
                    <Loader2 className="h-5 w-5 animate-spin" /> Nous attendons la confirmation de Stripe. Cela prend généralement quelques secondes.
                  </p>
                )}
              </>
            )}

            {phase.kind === "ineligible" && (
              <>
                <Heading>Pas encore</Heading>
                <p className="mt-4 text-[16px] leading-relaxed text-[#F4EAE3]/80">{phase.message}</p>
                <p className="mt-3 text-[15px] text-[#F4EAE3]/65">Votre compte SferaLuna reste actif. Vous pouvez découvrir nos autres univers.</p>
                <Link href="/" className={cx(BTN_SECONDARY, "mt-6")}>
                  Voir les univers SferaLuna
                </Link>
              </>
            )}

            {phase.kind === "paused" && (
              <>
                <Heading>Votre espace 40+ est en pause</Heading>
                <p className="mt-4 text-[16px] text-[#F4EAE3]/80">Reprenez quand vous le souhaitez depuis vos paramètres.</p>
                <Link href="/40plus/app/parametres" className={cx(BTN_PRIMARY, "mt-6")}>
                  Ouvrir mes paramètres
                </Link>
              </>
            )}

            {phase.kind === "suspended" && (
              <>
                <Heading>Accès suspendu</Heading>
                <p className="mt-4 text-[16px] text-[#F4EAE3]/80">
                  Votre accès à SferaLuna 40+ est suspendu. <Link href="/contact" className="text-[#E2C29F] underline-offset-4 hover:underline">Contactez-nous</Link> pour en savoir plus.
                </p>
              </>
            )}

            {phase.kind === "error" && (
              <>
                <Heading>Un instant</Heading>
                <div className="mt-5">
                  <Alert>{phase.message}</Alert>
                </div>
                <button type="button" onClick={() => { setPhase({ kind: "loading" }); check(); }} className={cx(BTN_SECONDARY, "mt-6")}>
                  Réessayer
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </FortyShell>
  );
}

export default function FortyPlusInscriptionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#291529]" />}>
      <Inscription />
    </Suspense>
  );
}
