import { MapPin, Star } from "lucide-react";

import StarRating from "./StarRating";

/**
 * Témoignage public tel qu'exposé par GET /api/testimonials.
 * L'avatar n'est présent que si la membre a consenti à l'afficher.
 */
export interface PublicTestimonial {
  _id: string;
  authorName: string;
  age?: number;
  city?: string;
  content: string;
  rating: number;
  avatar?: string | null;
  featured?: boolean;
  createdAt?: string;
}

function formatDate(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}

/**
 * Carte de témoignage SferaLuna, utilisée sur /women/temoignages (tone="ivory")
 * et dans le carrousel (thème nuit par défaut).
 * N'affiche que ce que la membre a écrit : aucune étiquette ajoutée.
 */
export default function TestimonialCard({
  testimonial,
  className = "",
  tone = "night",
}: {
  testimonial: PublicTestimonial;
  className?: string;
  tone?: "night" | "ivory";
}) {
  const { authorName, age, city, content, rating, avatar, featured, createdAt } = testimonial;
  const initial = authorName?.[0]?.toUpperCase() ?? "L";
  const date = formatDate(createdAt);
  const ivory = tone === "ivory";

  return (
    <figure
      className={`relative flex h-full flex-col rounded-3xl border p-5 sm:p-7 ${
        ivory
          ? `bg-white/70 shadow-[0_18px_40px_-30px_rgba(72,36,81,0.55)] ${featured ? "border-[#C08FB8]" : "border-[#C08FB8]/35"}`
          : `bg-[#1b0d38]/80 backdrop-blur-xl ${
              featured ? "border-fuchsia-400/70 shadow-[0_0_0_1px_rgba(232,121,249,0.3),0_20px_60px_-20px_rgba(192,38,211,0.6)]" : "border-violet-300/[0.16]"
            }`
      } ${className}`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-xl font-bold ${
            ivory ? "bg-[linear-gradient(135deg,#C08FB8,#482451)] text-[#F7EAF2] ring-2 ring-white" : "bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white"
          }`}
        >
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt={authorName} className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </div>

        <figcaption className="min-w-0 flex-1">
          <p className={`truncate text-lg ${ivory ? "text-[#321740]" : "text-white"}`}>
            <span className="font-semibold">{authorName}</span>
            {age ? `, ${age} ans` : ""}
          </p>
          {city && (
            <p className={`mt-0.5 flex items-center gap-1.5 text-sm ${ivory ? "text-[#482451]" : "text-white/70"}`}>
              <MapPin className={`h-3.5 w-3.5 ${ivory ? "text-[#C08FB8]" : "text-fuchsia-300"}`} aria-hidden /> {city}
            </p>
          )}
          <StarRating value={rating} readOnly size={18} className="mt-2" tone={tone} />
        </figcaption>

        {featured && (
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              ivory ? "bg-[#482451] text-[#F7EAF2]" : "bg-fuchsia-500/25 text-white ring-1 ring-fuchsia-300/40"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${ivory ? "fill-[#E8BF90] text-[#E8BF90]" : "fill-amber-300 text-amber-300"}`} aria-hidden /> À la une
          </span>
        )}
      </div>

      <blockquote className={`mt-4 flex-1 text-base italic leading-relaxed sm:text-lg ${ivory ? "text-[#321740]" : "text-white/90"}`}>« {content} »</blockquote>

      {date && <p className={`mt-4 border-t pt-3 text-right text-sm ${ivory ? "border-[#C08FB8]/30 text-[#482451]" : "border-white/10 text-white/55"}`}>{date}</p>}
    </figure>
  );
}
