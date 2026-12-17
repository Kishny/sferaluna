// src/app/women/temoignages/page.tsx

import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { brandSerif } from "@/components/site/serif";
import { PublicTestimonial } from "@/components/testimonials/TestimonialCard";
import TestimonialsExplorer from "@/components/testimonials/TestimonialsExplorer";
import TestimonialSubmitSection from "@/components/testimonials/TestimonialSubmitSection";
import { BackPill, TestimonialsFinalCta } from "@/components/testimonials/TestimonialsPageParts";
import { MessageCircle } from "lucide-react";
import { buildMeta } from "@/app/layout-meta";
import { connectDB } from "@/lib/db";
import { Testimonial } from "@/models/Testimonial";

export const metadata = buildMeta(
  "Témoignages SferaLuna Women — Elles en parlent",
  "Les témoignages des membres de SferaLuna Women : des femmes qui ont trouvé des rencontres sincères, sûres et bienveillantes.",
  "/women/temoignages",
  { image: "/og-women.jpg" }
);

// Revalidation toutes les 5 minutes (les témoignages changent peu).
export const revalidate = 300;

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-temoignages";
const WRAP = "relative mx-auto w-full max-w-[1240px] px-5 sm:px-8";

const baseUrl = (
  process.env.NEXT_PUBLIC_APP_URL || "https://sferaluna.com"
).replace(/\/$/, "");

/**
 * Récupère les témoignages approuvés directement en base (rendu serveur),
 * pour un bon référencement (contenu présent dans le HTML).
 */
async function getApprovedTestimonials(): Promise<PublicTestimonial[]> {
  try {
    await connectDB();

    const docs = await Testimonial.find({ status: "approved", universe: { $ne: "40plus" } })
      .sort({ featured: -1, createdAt: -1 })
      .limit(300)
      .select(
        "authorName age city content rating avatar showAvatar featured createdAt"
      )
      .lean();

    return docs.map((t: any) => ({
      _id: String(t._id),
      authorName: t.authorName,
      age: t.age,
      city: t.city,
      content: t.content,
      rating: t.rating ?? 5,
      avatar: t.showAvatar ? t.avatar || null : null,
      featured: Boolean(t.featured),
      createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : undefined,
    }));
  } catch (error) {
    console.error("[/women/temoignages] getApprovedTestimonials", error);
    return [];
  }
}

export default async function TemoignagesPage() {
  const testimonials = await getApprovedTestimonials();

  const count = testimonials.length;
  const avgRating =
    count > 0
      ? Math.round(
          (testimonials.reduce((sum, t) => sum + (t.rating || 5), 0) / count) *
            10
        ) / 10
      : null;

  // JSON-LD : Organisation + note moyenne + avis (SEO "rich results").
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SferaLuna",
    url: baseUrl,
    description:
      "Site de rencontre premium français pensé pour les femmes qui aiment les femmes.",
    ...(avgRating && count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    review: testimonials.slice(0, 20).map((t) => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: t.rating || 5,
        bestRating: 5,
        worstRating: 1,
      },
      author: {
        "@type": "Person",
        name: t.authorName,
      },
      reviewBody: t.content,
      ...(t.createdAt ? { datePublished: t.createdAt.slice(0, 10) } : {}),
    })),
  };

  const facts = [
    {
      icon: "repere-note",
      title: avgRating ? `${String(avgRating).replace(".", ",")}/5` : "—",
      line: "Note moyenne",
      hint: "Basée sur les témoignages publiés",
    },
    {
      icon: "repere-temoignages",
      title: String(count),
      line: `Témoignage${count > 1 ? "s" : ""} publié${count > 1 ? "s" : ""}`,
      hint: "Relus avant publication",
    },
    { icon: "repere-verification", title: "Vérification d’identité", line: "Pièce d’identité et selfie", hint: "Facultative, badge visible" },
    { icon: "repere-moderation", title: "Modération active", line: "Un espace respectueux", hint: "et bienveillant" },
  ];

  const WHY = [
    { icon: "pourquoi-aider", title: "Aider d’autres femmes", text: "Votre retour d’expérience peut guider, rassurer et inspirer celles qui découvrent SferaLuna." },
    { icon: "pourquoi-celebrer", title: "Célébrer des rencontres respectueuses", text: "Mettez en lumière la qualité des échanges et des connexions vécues sur la plateforme." },
    { icon: "pourquoi-ameliorer", title: "Améliorer la communauté", text: "Vos partages nous aident à faire grandir un espace toujours plus bienveillant, sûr et authentique." },
  ];

  return (
    <>
      <Header />
      <main className="bg-[#F7EAF2] pt-16 text-[#321740] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section aria-labelledby="temoignages-titre" className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-10" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/hero-trois-femmes.webp`}
              srcSet={`${IMG}/hero-trois-femmes-960.webp 960w, ${IMG}/hero-trois-femmes.webp 1672w`}
              sizes="100vw"
              alt=""
              className="h-full w-full object-cover object-[70%_35%] md:object-[60%_38%]"
            />
            <div className="absolute inset-0 bg-[#F7EAF2]/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(247,234,242,0.97)_0%,rgba(247,234,242,0.85)_28%,rgba(247,234,242,0.15)_52%,rgba(247,234,242,0)_70%)]" />
          </div>
          <div className={`${WRAP} pb-24 pt-4 sm:pb-28`}>
            <BackPill />
            <p className="mt-6 flex h-8 w-fit items-center gap-2 rounded-full bg-[#DEA5E1]/55 px-3.5 text-[14px] font-medium text-[#321740]">
              <MessageCircle className="h-4 w-4" aria-hidden /> Paroles de membres
            </p>
            <h1 id="temoignages-titre" className={`${brandSerif.className} mt-4 text-[44px] font-bold leading-[1] text-[#321740] sm:text-[56px] lg:text-[64px]`}>
              Elles parlent de
              <br />
              <em className="text-[#482451]">SferaLuna</em>
            </h1>
            <p className="mt-4 max-w-[430px] text-[16px] leading-relaxed text-[#321740]">
              Des mots sincères, des expériences réelles. Découvrez ce que les femmes de notre communauté pensent de SferaLuna.
            </p>
          </div>
        </section>

        <div className={`${WRAP} pb-12`}>
          {/* ───────────── Repères ───────────── */}
          <ul
            aria-label="Repères"
            className="relative z-10 -mt-14 grid gap-5 rounded-[22px] border border-[#C08FB8]/30 bg-white/85 p-5 shadow-[0_20px_44px_-30px_rgba(72,36,81,0.6)] backdrop-blur sm:grid-cols-2 sm:p-6 xl:grid-cols-4 xl:divide-x xl:divide-[#C08FB8]/35"
          >
            {facts.map(({ icon, title, line, hint }) => (
              <li key={icon} className="flex items-center gap-4 xl:pl-6 xl:first:pl-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${IMG}/${icon}.webp`} alt="" aria-hidden className="h-14 w-14 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[19px] font-bold leading-tight text-[#321740]">{title}</p>
                  <p className="text-[14px] text-[#321740]">{line}</p>
                  <p className="text-[12.5px] text-[#482451]">{hint}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* ───────────── Témoignages ───────────── */}
          <div className="mt-12">
            <TestimonialsExplorer testimonials={testimonials} pageSize={12} />
          </div>

          {/* ───────────── Pourquoi partager ───────────── */}
          <section aria-labelledby="pourquoi-partager" className="relative mt-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/branche-droite.webp`} alt="" aria-hidden loading="lazy" className="pointer-events-none absolute right-0 -top-10 hidden w-[200px] md:block xl:-right-12 xl:w-[230px]" />
            <h2 id="pourquoi-partager" className={`${brandSerif.className} text-[30px] font-bold leading-tight text-[#321740] sm:text-[36px]`}>
              Pourquoi partager son expérience ?
            </h2>
            <span aria-hidden className="mt-2 block h-[3px] w-12 rounded-full bg-[#C08FB8]" />
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {WHY.map(({ icon, title, text }) => (
                <li key={icon} className="flex gap-4 rounded-[20px] border border-[#C08FB8]/35 bg-white/70 p-5 shadow-[0_18px_40px_-32px_rgba(72,36,81,0.55)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${IMG}/${icon}.webp`} alt="" aria-hidden loading="lazy" className="h-14 w-14 shrink-0" />
                  <div>
                    <h3 className={`${brandSerif.className} text-[21px] font-bold leading-tight text-[#321740]`}>{title}</h3>
                    <p className="mt-2 text-[14.5px] leading-snug text-[#482451]">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────────── Témoigner ───────────── */}
          <div className="mt-8">
            <TestimonialSubmitSection />
          </div>

          {/* ───────────── Bandeau final ───────────── */}
          <div className="mt-8">
            <TestimonialsFinalCta />
          </div>
        </div>
      </main>

      <JsonLd data={jsonLd} />
    </>
  );
}
