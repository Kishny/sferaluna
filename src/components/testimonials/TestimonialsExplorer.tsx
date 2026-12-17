"use client";

import { useMemo, useState } from "react";
import { Heart } from "lucide-react";

import { brandSerif } from "@/components/site/serif";
import TestimonialCard, { PublicTestimonial } from "./TestimonialCard";

type SortKey = "recent" | "rating";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "recent", label: "Plus récents" },
  { key: "rating", label: "Mieux notés" },
];

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-temoignages";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#482451] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7EAF2]";

/**
 * Explorateur de témoignages (page /women/temoignages, fond ivoire).
 *
 * - Tri : plus récents / mieux notés.
 * - Pagination progressive via « Charger plus » (par paquets de `pageSize`).
 *
 * Reçoit la liste complète (rendue côté serveur pour le SEO) et gère
 * l'affichage côté client. Jamais de faux avis : sans témoignage, une
 * invitation à partager le sien.
 */
export default function TestimonialsExplorer({ testimonials, pageSize = 12 }: { testimonials: PublicTestimonial[]; pageSize?: number }) {
  const [sort, setSort] = useState<SortKey>("recent");
  const [visible, setVisible] = useState(pageSize);

  const sorted = useMemo(() => {
    const byRecent = (a: PublicTestimonial, b: PublicTestimonial) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();

    const byRating = (a: PublicTestimonial, b: PublicTestimonial) => {
      const diff = (b.rating || 0) - (a.rating || 0);
      return diff !== 0 ? diff : byRecent(a, b);
    };

    const compare = sort === "rating" ? byRating : byRecent;

    // Les témoignages "À la une" restent toujours en tête, puis on applique
    // le tri choisi à l'intérieur de chaque groupe.
    return [...testimonials].sort((a, b) => {
      const fa = a.featured ? 1 : 0;
      const fb = b.featured ? 1 : 0;
      if (fa !== fb) return fb - fa;
      return compare(a, b);
    });
  }, [testimonials, sort]);

  const shown = sorted.slice(0, visible);
  const hasMore = visible < sorted.length;
  const empty = sorted.length === 0;

  return (
    <section aria-labelledby="temoignages-membres">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-4">
          <Heart className="mt-1.5 h-8 w-8 shrink-0 fill-[#C08FB8] text-[#C08FB8]" aria-hidden />
          <div>
            <h2 id="temoignages-membres" className={`${brandSerif.className} text-[30px] font-bold leading-tight text-[#321740] sm:text-[36px]`}>
              Témoignages des membres
            </h2>
            <p className="mt-0.5 text-[15px] text-[#482451]">Des expériences authentiques partagées par les femmes de SferaLuna.</p>
          </div>
        </div>

        {sorted.length > 1 && (
          <div className="flex items-center gap-2" role="group" aria-label="Trier les témoignages">
            <span className="text-[14px] text-[#482451]">Trier par</span>
            {SORTS.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={sort === option.key}
                onClick={() => {
                  setSort(option.key);
                  setVisible(pageSize);
                }}
                className={`h-10 rounded-full px-4 text-[14px] font-medium transition ${FOCUS} ${
                  sort === option.key ? "bg-[#482451] text-[#F7EAF2]" : "border border-[#C08FB8]/60 bg-white/60 text-[#321740] hover:border-[#482451]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {empty ? (
        <div className="relative mt-6 overflow-hidden rounded-[24px] border-2 border-dashed border-[#C08FB8]/55 bg-white/40 px-6 pb-12 pt-6 text-center">
          {/* Vagues décoratives du bas */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-20 bg-[radial-gradient(60%_100%_at_15%_100%,rgba(222,165,225,0.35),transparent_70%),radial-gradient(55%_100%_at_90%_100%,rgba(222,165,225,0.4),transparent_70%)]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/livre-fleurs.webp`} alt="" aria-hidden className="relative mx-auto h-[118px] w-auto sm:h-[130px]" />
          <p className={`${brandSerif.className} relative mt-1 text-[24px] font-bold leading-tight text-[#321740] sm:text-[28px]`}>
            Les premiers témoignages arrivent bientôt{" "}
            <span aria-hidden className="font-sans text-[0.8em]">
              💜
            </span>
          </p>
          <p className="relative mt-2 text-[16px] text-[#482451]">Soyez parmi les premières à partager votre expérience.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {shown.map((testimonial) => (
            <TestimonialCard key={testimonial._id} testimonial={testimonial} tone="ivory" />
          ))}

          {/* Nombre impair : la grille reste équilibrée, sans faux avis. */}
          {shown.length % 2 === 1 && !hasMore && (
            <div className="hidden min-h-[200px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#C08FB8]/55 bg-white/40 p-6 text-center lg:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/livre-fleurs.webp`} alt="" aria-hidden className="h-[84px] w-auto" />
              <p className="mt-3 text-[18px] font-semibold text-[#321740]">Bientôt plus de témoignages</p>
              <p className="mt-1.5 max-w-sm text-[14.5px] leading-relaxed text-[#482451]">D’autres membres partageront bientôt leur expérience. Revenez découvrir leurs témoignages.</p>
            </div>
          )}
        </div>
      )}

      {hasMore && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className={`inline-flex h-11 items-center gap-2 rounded-full border border-[#C08FB8] bg-white/60 px-6 text-[14.5px] font-semibold text-[#482451] transition hover:border-[#482451] ${FOCUS}`}
          >
            Charger plus
            <span className="text-[13px] font-normal">
              ({sorted.length - visible} restant{sorted.length - visible > 1 ? "s" : ""})
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
