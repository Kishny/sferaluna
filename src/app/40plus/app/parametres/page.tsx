// src/app/40plus/app/parametres/page.tsx

"use client";

/**
 * Paramètres SferaLuna 40+ : pause, départ de l'univers, suppression du compte.
 * Quitter 40+ supprime le profil 40+ sans toucher au compte ni à Women.
 * Supprimer le compte utilise la route existante DELETE /api/users/me.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useConfirm } from "@/components/ConfirmDialog";
import { fortyDisplay } from "@/components/forty/fonts";
import { BTN_PRIMARY, BTN_SECONDARY, PANEL, cx } from "@/components/forty/theme";
import { Alert, Heading } from "@/components/forty/ui";

type Busy = null | "pause" | "resume" | "leave" | "delete";

export default function FortySettingsPage() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const [womenMember, setWomenMember] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  const load = useCallback(async () => {
    const res = await fetch("/api/universes", { cache: "no-store" });
    const data = await res.json().catch(() => null);
    const forty = data?.universes?.find((u: { id: string }) => u.id === "40plus");
    const women = data?.universes?.find((u: { id: string }) => u.id === "women");
    setStatus(forty?.status ?? null);
    setWomenMember(Boolean(women?.member));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const membership = async (action: "pause" | "resume" | "leave") => {
    if (action === "leave") {
      const ok = await confirm({
        title: "Quitter SferaLuna 40+ ?",
        text: "Votre profil 40+ sera supprimé. Votre compte SferaLuna reste actif" + (womenMember ? ", ainsi que votre espace Women." : "."),
        confirmLabel: "Quitter 40+",
      });
      if (!ok) return;
    }
    setBusy(action);
    setMessage(null);
    try {
      const res = await fetch("/api/40plus/membership", {
        method: action === "leave" ? "DELETE" : "PATCH",
        headers: action === "leave" ? undefined : { "Content-Type": "application/json" },
        body: action === "leave" ? undefined : JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ kind: "error", text: data?.error || "Action impossible. Réessayez." });
        return;
      }
      if (action === "leave") {
        router.replace(womenMember ? "/mon-compte?tab=univers" : "/");
        return;
      }
      setMessage({ kind: "ok", text: action === "pause" ? "SferaLuna 40+ est en pause. Votre profil ne sera pas proposé." : "SferaLuna 40+ est de nouveau actif." });
      await load();
    } finally {
      setBusy(null);
    }
  };

  const deleteAccount = async () => {
    const ok = await confirm({
      title: "Supprimer définitivement votre compte ?",
      text:
        "Votre compte SferaLuna et toutes ses données seront supprimés" +
        (womenMember ? ", y compris votre espace SferaLuna Women, vos conversations et votre abonnement (résilié en fin de période)." : ".") +
        " Cette action est irréversible.",
      confirmLabel: "Supprimer mon compte",
    });
    if (!ok) return;
    setBusy("delete");
    try {
      const res = await fetch("/api/users/me", { method: "DELETE" });
      if (!res.ok) {
        setMessage({ kind: "error", text: "La suppression n’a pas abouti. Réessayez ou contactez-nous." });
        return;
      }
      await signOut({ callbackUrl: "/" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Heading>Paramètres</Heading>
      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      <section className={cx(PANEL, "p-6")} aria-labelledby="pause-titre">
        <h2 id="pause-titre" className={cx(fortyDisplay.className, "text-2xl font-medium")}>Faire une pause</h2>
        <p className="mt-2 text-[15px] text-[#F4EAE3]/75">
          En pause, votre profil n’est proposé à personne. Vos réglages sont conservés.
        </p>
        {status === "paused" ? (
          <button type="button" className={cx(BTN_PRIMARY, "mt-5")} disabled={busy !== null} onClick={() => membership("resume")}>
            {busy === "resume" && <Loader2 className="h-4 w-4 animate-spin" />} Reprendre SferaLuna 40+
          </button>
        ) : (
          <button type="button" className={cx(BTN_SECONDARY, "mt-5")} disabled={busy !== null || status !== "active"} onClick={() => membership("pause")}>
            {busy === "pause" && <Loader2 className="h-4 w-4 animate-spin" />} Mettre en pause
          </button>
        )}
      </section>

      <section className={cx(PANEL, "p-6")} aria-labelledby="quitter-titre">
        <h2 id="quitter-titre" className={cx(fortyDisplay.className, "text-2xl font-medium")}>Quitter SferaLuna 40+</h2>
        <p className="mt-2 text-[15px] text-[#F4EAE3]/75">
          Votre profil 40+ est supprimé. Votre compte SferaLuna reste actif{womenMember ? ", ainsi que votre espace Women" : ""}, et vous pourrez revenir plus tard.
        </p>
        <button type="button" className={cx(BTN_SECONDARY, "mt-5 border-rose-300/40 text-rose-100 hover:border-rose-300/70")} disabled={busy !== null} onClick={() => membership("leave")}>
          {busy === "leave" && <Loader2 className="h-4 w-4 animate-spin" />} Quitter 40+
        </button>
      </section>

      <section className={cx(PANEL, "p-6")} aria-labelledby="compte-titre">
        <h2 id="compte-titre" className={cx(fortyDisplay.className, "text-2xl font-medium")}>Votre compte SferaLuna</h2>
        <p className="mt-2 text-[15px] text-[#F4EAE3]/75">
          Votre compte est commun à tous les univers.{" "}
          {womenMember && (
            <>
              Gérez vos univers depuis{" "}
              <Link href="/mon-compte?tab=univers" className="text-[#E2C29F] underline-offset-4 hover:underline">
                Mon compte
              </Link>
              .
            </>
          )}
        </p>
        <button type="button" className={cx(BTN_SECONDARY, "mt-5 border-rose-300/40 text-rose-100 hover:border-rose-300/70")} disabled={busy !== null} onClick={deleteAccount}>
          {busy === "delete" && <Loader2 className="h-4 w-4 animate-spin" />} Supprimer mon compte
        </button>
      </section>

      {confirmDialog}
    </div>
  );
}
