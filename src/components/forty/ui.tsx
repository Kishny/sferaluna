// src/components/forty/ui.tsx

"use client";

/** Briques d'interface de l'espace SferaLuna 40+. */

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { signOut } from "next-auth/react";
import { X } from "lucide-react";

import type { Option } from "@/lib/universe/forty-plus-options";

import { FortyMark } from "./art";
import { fortyDisplay } from "./fonts";
import { INPUT, cx } from "./theme";

/** Coquille des pages 40+ hors espace membre (inscription). */
export function FortyShell({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#291529] text-[#F4EAE3]">
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(60%_60%_at_85%_0%,rgba(183,138,99,0.22)_0%,transparent_70%)]" aria-hidden />
      <header className="relative z-10 border-b border-[#653B55]/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/40plus" className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
            <FortyMark className="h-6 w-6" />
            <span className={cx(fortyDisplay.className, "text-xl font-medium")}>SferaLuna 40+</span>
          </Link>
          {aside ?? (
            <Link href="/" className="text-sm text-[#F4EAE3]/70 hover:text-[#F4EAE3]">
              Tous les univers
            </Link>
          )}
        </div>
      </header>
      <main className="relative z-10">{children}</main>
    </div>
  );
}

export function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/40plus" })}
      className={cx("text-sm text-[#F4EAE3]/70 hover:text-[#F4EAE3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63] rounded", className)}
    >
      Se déconnecter
    </button>
  );
}

export function Heading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h1 className={cx(fortyDisplay.className, "text-[34px] font-medium leading-tight tracking-tight sm:text-[42px]", className)}>{children}</h1>;
}

export function FieldLabel({ htmlFor, children, hint, required }: { htmlFor?: string; children: ReactNode; hint?: ReactNode; required?: boolean }) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="text-[15px] font-medium">
        {children}
        {required && <span className="ml-1 text-[#E2C29F]" aria-hidden>*</span>}
        {required && <span className="sr-only"> (obligatoire)</span>}
      </label>
      {hint && <p className="mt-0.5 text-sm text-[#F4EAE3]/60">{hint}</p>}
    </div>
  );
}

/** Choix multiples sous forme de puces (boutons à bascule). */
export function ChipGroup({
  label,
  hint,
  options,
  value,
  onChange,
  max,
  required,
}: {
  label: string;
  hint?: ReactNode;
  options: Option[];
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  required?: boolean;
}) {
  const id = useId();
  const toggle = (v: string) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else if (!max || value.length < max) onChange([...value, v]);
  };
  return (
    <fieldset aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="text-[15px] font-medium">
        {label}
        {required && <span className="ml-1 text-[#E2C29F]" aria-hidden>*</span>}
        {required && <span className="sr-only"> (obligatoire)</span>}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-[#F4EAE3]/60">
          {hint}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          const disabled = !on && Boolean(max) && value.length >= (max ?? 0);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => toggle(o.value)}
              className={cx(
                "min-h-[44px] rounded-full border px-4 py-2 text-[15px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]",
                on ? "border-[#B78A63] bg-[#B78A63] font-medium text-[#241E21]" : "border-[#653B55] text-[#F4EAE3]/85 hover:border-[#B78A63]/70",
                disabled && "cursor-not-allowed opacity-40"
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Choix unique (boutons radio) ; une option vide permet « ne pas préciser ». */
export function RadioGroup({
  label,
  hint,
  options,
  value,
  onChange,
  emptyLabel,
}: {
  label: string;
  hint?: ReactNode;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
  emptyLabel?: string;
}) {
  const name = useId();
  const all = emptyLabel ? [{ value: "", label: emptyLabel }, ...options] : options;
  return (
    <fieldset>
      <legend className="text-[15px] font-medium">{label}</legend>
      {hint && <p className="mt-0.5 text-sm text-[#F4EAE3]/60">{hint}</p>}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {all.map((o) => (
          <label
            key={o.value || "vide"}
            className={cx(
              "flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2.5 text-[15px] transition focus-within:ring-2 focus-within:ring-[#B78A63]",
              value === o.value ? "border-[#B78A63] bg-[#B78A63]/10" : "border-[#653B55] hover:border-[#B78A63]/60"
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="h-4 w-4 accent-[#B78A63]" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Case « afficher sur mon profil ». */
export function VisibleToggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cx("mt-3 inline-flex cursor-pointer items-center gap-2.5 text-sm", disabled && "cursor-not-allowed opacity-50")}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded accent-[#B78A63]" />
      Afficher sur mon profil
    </label>
  );
}

/** Mots libres (centres d'intérêt). */
export function TagInput({ label, hint, value, onChange, max = 20 }: { label: string; hint?: ReactNode; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  const id = useId();
  const [text, setText] = useState("");
  const add = () => {
    const t = text.trim().slice(0, 40);
    if (!t || value.some((v) => v.toLowerCase() === t.toLowerCase()) || value.length >= max) return;
    onChange([...value, t]);
    setText("");
  };
  return (
    <div>
      <FieldLabel htmlFor={id} hint={hint}>
        {label}
      </FieldLabel>
      <div className="flex gap-2">
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          className={INPUT}
          placeholder="Ex. photographie, jazz, voile"
          maxLength={40}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-2xl border border-[#653B55] px-4 text-[15px] hover:border-[#B78A63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
          Ajouter
        </button>
      </div>
      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((v) => (
            <li key={v} className="inline-flex items-center gap-1.5 rounded-full border border-[#B78A63]/50 py-1.5 pl-3.5 pr-2 text-sm">
              {v}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} aria-label={`Retirer ${v}`} className="rounded-full p-0.5 hover:bg-[#F4EAE3]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "info" | "ok"; children: ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cx(
        "rounded-2xl border px-4 py-3 text-[15px]",
        kind === "error" && "border-rose-300/40 bg-rose-500/10 text-rose-50",
        kind === "info" && "border-[#B78A63]/40 bg-[#B78A63]/10",
        kind === "ok" && "border-emerald-300/40 bg-emerald-500/10 text-emerald-50"
      )}
    >
      {children}
    </div>
  );
}
