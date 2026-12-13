// src/components/forty/AppShell.tsx

"use client";

/**
 * Coquille de l'espace membre SferaLuna 40+ (/40plus/app).
 * Vérifie l'adhésion côté client pour orienter la personne ; chaque API
 * 40+ refait la vérification côté serveur (requireUniverseMember).
 */

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { FortyMark } from "./art";
import { fortyDisplay } from "./fonts";
import { cx } from "./theme";
import { LogoutButton } from "./ui";

const NAV = [
  { href: "/40plus/app", label: "Tableau de bord" },
  { href: "/40plus/app/profil", label: "Mon profil" },
  { href: "/40plus/app/parametres", label: "Paramètres" },
];

export default function FortyAppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [womenMember, setWomenMember] = useState(false);

  useEffect(() => {
    fetch("/api/universes", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) return router.replace("/auth?mode=login&callbackUrl=%2F40plus%2Fapp");
        const data = await res.json();
        const forty = data?.universes?.find((u: { id: string }) => u.id === "40plus");
        const women = data?.universes?.find((u: { id: string }) => u.id === "women");
        setWomenMember(Boolean(women?.member));
        if (!forty || (forty.status !== "active" && forty.status !== "paused")) return router.replace("/40plus/inscription");
        setReady(true);
      })
      .catch(() => setReady(true));
  }, [router]);

  return (
    <div className="min-h-screen bg-[#291529] text-[#F4EAE3]">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#B78A63] focus:px-4 focus:py-2 focus:text-[#241E21]">
        Aller au contenu
      </a>
      <header className="border-b border-[#653B55]/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <Link href="/40plus/app" className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]">
            <FortyMark className="h-6 w-6" />
            <span className={cx(fortyDisplay.className, "text-xl font-medium")}>SferaLuna 40+</span>
          </Link>
          <nav aria-label="Espace 40+" className="order-3 w-full sm:order-none sm:w-auto">
            <ul className="flex gap-1 overflow-x-auto">
              {NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cx(
                        "block whitespace-nowrap rounded-full px-4 py-2 text-[15px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B78A63]",
                        active ? "bg-[#653B55]/60 text-[#F4EAE3]" : "text-[#F4EAE3]/70 hover:text-[#F4EAE3]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-4">
            {womenMember && (
              <Link href="/mon-compte" className="text-sm text-[#F4EAE3]/70 hover:text-[#F4EAE3]">
                Mon espace Women
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
        {ready ? (
          children
        ) : (
          <p className="flex items-center gap-3 text-[16px]" aria-busy="true">
            <Loader2 className="h-5 w-5 animate-spin" /> Chargement de votre espace…
          </p>
        )}
      </main>
    </div>
  );
}
