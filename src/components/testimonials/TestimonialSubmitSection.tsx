"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { brandSerif } from "@/components/site/serif";
import TestimonialForm, { TestimonialFormInitial } from "./TestimonialForm";

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-temoignages";
const BUTTON =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[linear-gradient(90deg,#DEA5E1_0%,#C08FB8_100%)] px-6 font-semibold text-[#321740] shadow-[0_10px_24px_-14px_rgba(22,12,42,0.9)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF90] focus-visible:ring-offset-2 focus-visible:ring-offset-[#321740]";

/**
 * Bandeau « Vous faites partie de l'aventure ? » (session-aware).
 *
 * - Visiteuse non connectée : bouton vers la connexion.
 * - Membre connectée : bouton qui révèle le formulaire, pré-rempli si elle
 *   a déjà témoigné (modification).
 */
export default function TestimonialSubmitSection() {
  const { data: session, status } = useSession();
  const sessionUser = session?.user as { id?: string } | undefined;

  const [open, setOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [initial, setInitial] = useState<TestimonialFormInitial | undefined>();
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;

    fetch("/api/users/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.user?.image) setProfileImage(d.user.image);
      })
      .catch(() => {});

    fetch("/api/testimonials/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.success && d.testimonial) {
          setAlreadySubmitted(true);
          setInitial({
            content: d.testimonial.content,
            age: d.testimonial.age,
            city: d.testimonial.city,
            rating: d.testimonial.rating,
            showAvatar: d.testimonial.showAvatar,
          });
        }
      })
      .catch(() => {});
  }, [status]);

  const loggedIn = Boolean(sessionUser?.id);

  return (
    <section aria-labelledby="aventure" className="relative isolate overflow-hidden rounded-[24px] bg-[#321740] p-5 text-[#F7EAF2] shadow-[0_22px_50px_-30px_rgba(22,12,42,0.9)] sm:p-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/fond-prune.webp`} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/icone-envoyer.webp`} alt="" aria-hidden className="h-14 w-14 shrink-0 rounded-2xl sm:h-[60px] sm:w-[60px]" />
          <span aria-hidden className="hidden h-14 w-px shrink-0 bg-[#F7EAF2]/30 sm:block" />
          <div>
            <h2 id="aventure" className={`${brandSerif.className} text-[24px] font-bold leading-tight sm:text-[28px]`}>
              Vous faites partie de l’aventure ?
            </h2>
            <p className="mt-1 max-w-[560px] text-[15px] leading-relaxed text-[#F7EAF2]/90">
              Votre avis compte ! Partagez votre expérience pour aider d’autres femmes à découvrir un espace de rencontres plus sûr, plus respectueux et plus authentique.
            </p>
          </div>
        </div>

        {!open &&
          status !== "loading" &&
          (loggedIn ? (
            <button type="button" onClick={() => setOpen(true)} className={BUTTON}>
              {alreadySubmitted ? "Modifier mon témoignage" : "Partager mon expérience"} <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <Link href="/auth?mode=login&callbackUrl=%2Fwomen%2Ftemoignages" className={BUTTON}>
              Me connecter pour témoigner <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ))}
      </div>

      {open && loggedIn && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-5 max-w-2xl">
          <TestimonialForm profileImage={profileImage} initial={initial} onCancel={() => setOpen(false)} tone="ivory" />
        </motion.div>
      )}
    </section>
  );
}
