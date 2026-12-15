// src/app/40plus/page.tsx

import { buildMeta } from "@/app/layout-meta";
import FortyLanding, { type FortyTestimonial } from "@/components/forty/Landing";
import { connectDB } from "@/lib/db";
import { Testimonial } from "@/models/Testimonial";

export const metadata = buildMeta(
  "SferaLuna 40+ — Rencontres après 40 ans",
  "SferaLuna 40+ : rencontres sérieuses, amitiés et relations libres et consenties pour les adultes de 40 ans et plus, tous genres et toutes orientations. Âge et identité vérifiés.",
  "/40plus",
  { image: "/og-40plus.jpg" }
);

/** Les témoignages validés apparaissent sans redéploiement (5 min au plus). */
export const revalidate = 300;

/**
 * Témoignages réels de l'univers 40+ (validés en admin, univers « 40plus »).
 * Aucun témoignage : la section n'est pas affichée. Jamais de témoignage fictif.
 */
async function getFortyTestimonials(): Promise<FortyTestimonial[]> {
  try {
    await connectDB();
    const docs = await Testimonial.find({ status: "approved", universe: "40plus" })
      .sort({ featured: -1, createdAt: -1 })
      .limit(9)
      .select("authorName age content rating avatar showAvatar")
      .lean();
    return docs.map((t: any) => ({
      id: String(t._id),
      authorName: t.authorName,
      age: t.age,
      content: t.content,
      rating: t.rating ?? 5,
      avatar: t.showAvatar ? t.avatar || null : null,
    }));
  } catch (error) {
    console.error("[/40plus] getFortyTestimonials", error);
    return [];
  }
}

export default async function FortyPlusPage() {
  const testimonials = await getFortyTestimonials();
  return <FortyLanding testimonials={testimonials} />;
}
