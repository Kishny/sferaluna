'use client';

/**
 * Accueil SferaLuna Women (/women), dans la direction « prune et rose
 * champagne » du portail, de /fonctionnalites et de /comment-ca-marche.
 *
 * Héros → L'essentiel de Women (4 fonctionnalités, lien vers toutes) →
 * Comment ça marche (3 étapes, lien vers le parcours complet) → Formules →
 * Preuve sociale (données réelles uniquement, masquée s'il n'y en a pas) →
 * bannière finale.
 *
 * Ton : vouvoiement, comme le reste du site public.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Crown, Quote } from 'lucide-react';

import Header from '@/components/Header';
import { FK, MaskIcon, THEME, UniverseCta } from '@/components/features/shared';
import { PUBLIC_PLANS } from '@/components/site/plans';
import { formatCount, useIsLoggedIn, useSiteStats } from '@/components/site/sections';
import { brandSerif } from '@/components/site/serif';

type Testimonial = {
  _id: string;
  authorName: string;
  age?: number;
  city?: string;
  content: string;
  rating: number;
};

const T = THEME.women;
const HERO_PHOTO = '/SferaLuna_Assets_Web_Kit/photos/hero-women.webp';

const PROMISES = [
  { icon: 'heart', title: 'Bienveillance', text: 'au cœur de la communauté' },
  { icon: 'sparkles', title: 'Rencontres', text: 'sérieuses ou spontanées' },
  { icon: 'shield-check', title: 'Identité vérifiée', text: 'à l’inscription' },
];

/** Les quatre fonctionnalités mises en avant ; les autres sont sur /women/fonctionnalites. */
const HIGHLIGHTS = [
  {
    key: 'explorer',
    icon: 'search',
    title: 'Explorer',
    text: 'Parcourez des profils authentiques près de chez vous et ailleurs.',
    photo: `${FK}/02_photos/explorer-portrait-femme.webp`,
    position: '46% 30%',
  },
  {
    key: 'circle',
    icon: 'affinites',
    title: 'Affinités de la semaine',
    text: 'Chaque semaine, jusqu’à six profils compatibles avec vous.',
    photo: `${FK}/02_photos/affinites-femmes-cafe.webp`,
    position: '50% 30%',
  },
  {
    key: 'messages',
    icon: 'message',
    title: 'Messages',
    text: 'Un intérêt réciproque ouvre une conversation privée.',
    photo: `${FK}/02_photos/messages-telephone.webp`,
    position: '52% 35%',
  },
  {
    key: 'lunagather',
    icon: 'lunagather',
    title: 'LunaGather',
    text: 'Des sorties et événements pour se rencontrer en vrai.',
    photo: `${FK}/02_photos/lunagather-rencontre-femmes-compact.webp`,
    position: '40% 40%',
  },
];

const STEPS = [
  { icon: 'user-circle', title: 'Créez votre profil', text: 'En quelques minutes, partagez qui vous êtes et ce que vous recherchez.' },
  { icon: 'affinites', title: 'Découvrez vos affinités', text: 'Explorez les profils et recevez vos Affinités de la semaine.' },
  { icon: 'message', title: 'Échangez en confiance', text: 'Faites connaissance dans un espace sûr et bienveillant.' },
];

const CARD = 'rounded-[22px] border border-[#EAD9E1] bg-[#FCF7F8] shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)]';
const H2 = `${brandSerif.className} text-[32px] font-semibold leading-tight text-[#3a1634] sm:text-[40px]`;
const MORE_LINK =
  'inline-flex items-center gap-1.5 rounded text-[15px] font-semibold text-[#A24C8E] underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A24C8E] focus-visible:ring-offset-2';

export default function WomenHome() {
  const loggedIn = useIsLoggedIn();
  const stats = useSiteStats();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(() => {
    fetch('/api/testimonials')
      .then((res) => res.json())
      .then((data) => data?.success && setTestimonials((data.testimonials ?? []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const statItems = stats
    ? [
        { value: stats.membres, label: 'membres inscrites' },
        { value: stats.matchs, label: 'affinités créées' },
        { value: stats.evenements, label: 'événements LunaGather' },
      ].filter((item) => item.value > 0)
    : [];

  const primary = loggedIn
    ? { label: 'Explorer les profils', href: '/explorer' }
    : { label: 'Créer mon profil', href: '/auth?mode=register&univers=women' };

  return (
    <>
      <Header />
      <main className="bg-[#F5EEEC] pt-16 text-[#3a1634] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section className="relative isolate overflow-hidden bg-[linear-gradient(100deg,#4a1d41_0%,#56244b_40%,#3c1736_100%)]">
          <div className="absolute inset-y-0 right-0 hidden w-[56%] md:block" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_PHOTO}
              alt=""
              className="h-full w-full object-cover object-[60%_30%] [mask-image:linear-gradient(90deg,transparent_0%,#000_36%)]"
            />
          </div>

          <div className="relative mx-auto max-w-[1536px] px-5 pb-10 pt-10 sm:px-8 md:pr-[56%] lg:px-[90px] lg:pb-14 lg:pr-[56%] lg:pt-14">
            <p className="flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em] text-[#E7A9D6]">
              SferaLuna Women
              <span className="hidden h-px w-16 bg-[#E7A9D6] sm:block" aria-hidden />
            </p>
            <h1 className={`${brandSerif.className} mt-3 text-[46px] font-semibold leading-[0.98] text-[#FBF3F6] sm:text-[60px] lg:text-[68px]`}>
              Rencontrer au féminin,
              <br />
              <em className="font-medium text-[#E7A9D6]">librement.</em>
            </h1>
            <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-[#F7EAF2]/90">
              La plateforme de rencontres pensée par et pour les femmes qui aiment les femmes, dès 18 ans. Des connexions authentiques et sûres, dans un espace bienveillant.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={primary.href}
                className={`inline-flex h-[52px] items-center justify-center gap-3 rounded-full px-7 text-[16px] font-semibold shadow-[0_10px_26px_-12px_rgba(0,0,0,0.6)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4a1d41] ${T.ctaBtn}`}
              >
                {primary.label} <span aria-hidden>→</span>
              </Link>
              <Link
                href="/women/fonctionnalites"
                className="inline-flex h-[52px] items-center justify-center rounded-full border border-[#F7EAF2]/45 px-7 text-[16px] font-medium text-[#F7EAF2] transition hover:border-[#F7EAF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EEE8]"
              >
                Les fonctionnalités
              </Link>
            </div>

            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {PROMISES.map((p) => (
                <li key={p.title} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7A9D6]/40 bg-white/[0.06]">
                    <MaskIcon name={p.icon} color="#E7A9D6" className="h-[18px] w-[18px]" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold text-[#FBF3F6]">{p.title}</span>
                    <span className="text-xs text-[#F7EAF2]/70">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Téléphone : photo sous le texte */}
          <div className="relative h-[220px] md:hidden" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_PHOTO} alt="" className="h-full w-full object-cover object-[60%_30%]" />
            <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#4a1d41] to-transparent" />
          </div>
        </section>

        <div className="mx-auto max-w-[1536px] px-4 pb-10 pt-12 sm:px-6 lg:pb-12 xl:px-8">
          {/* ───────────── L'essentiel ───────────── */}
          <section id="decouvrir" aria-labelledby="essentiel-titre" className="scroll-mt-28">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="essentiel-titre" className={H2}>
                L’essentiel de SferaLuna Women
              </h2>
              <Link href="/women/fonctionnalites" className={MORE_LINK}>
                Toutes les fonctionnalités <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-4">
              {HIGHLIGHTS.map((h) => (
                <Link
                  key={h.key}
                  href={`/women/fonctionnalites#${h.key}`}
                  className={`${CARD} group flex flex-col overflow-hidden transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A24C8E] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={h.photo} alt="" loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: h.position }} />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="flex items-center gap-2.5">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${T.iconBg}`}>
                        <MaskIcon name={h.icon} color={T.iconColor} />
                      </span>
                      <span className={`${brandSerif.className} text-[22px] font-semibold leading-tight`}>{h.title}</span>
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-snug text-[#5b4658]">{h.text}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* ───────────── Comment ça marche ───────────── */}
          <section id="comment-ca-marche" aria-labelledby="ccm-titre" className="mt-14 scroll-mt-28">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="ccm-titre" className={H2}>
                Comment ça marche ?
              </h2>
              <Link href="/women/comment-ca-marche" className={MORE_LINK}>
                Le parcours complet <span aria-hidden>→</span>
              </Link>
            </div>
            <ol className="mt-6 grid gap-4 md:grid-cols-3 lg:gap-5">
              {STEPS.map((s, i) => (
                <li key={s.title} className={`${CARD} p-5`}>
                  <div className="flex items-center justify-between">
                    <span className={`${brandSerif.className} text-[44px] font-semibold leading-none text-[#A24C8E]`} aria-hidden>
                      {i + 1}
                    </span>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${T.iconBg}`}>
                      <MaskIcon name={s.icon} color={T.iconColor} />
                    </span>
                  </div>
                  <h3 className={`${brandSerif.className} mt-4 text-[22px] font-semibold leading-tight`}>
                    <span className="sr-only">Étape {i + 1} : </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-snug text-[#5b4658]">{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ───────────── Formules ───────────── */}
          <section aria-labelledby="formules-titre" className="mt-14">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="formules-titre" className={H2}>
                  Commencez librement
                </h2>
                <p className="mt-2 text-[15.5px] text-[#5b4658]">Un profil gratuit pour découvrir, des formules pour aller plus loin.</p>
              </div>
              <Link href="/women/tarifs" className={MORE_LINK}>
                Comparer les formules <span aria-hidden>→</span>
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {PUBLIC_PLANS.map((plan) => (
                <Link
                  key={plan.id}
                  href="/women/tarifs"
                  className={`relative flex flex-col rounded-[22px] border p-4 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A24C8E] focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5 ${
                    plan.recommended
                      ? 'border-[#A24C8E]/50 bg-[#4a1d41] text-[#FBF3F6] shadow-[0_18px_40px_-22px_rgba(74,29,65,0.9)]'
                      : 'border-[#EAD9E1] bg-[#FCF7F8] shadow-[0_14px_34px_-24px_rgba(72,36,81,0.55)]'
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute -top-3 left-4 inline-flex items-center gap-1 rounded-full bg-[#E7A9D6] px-2.5 py-1 text-[11px] font-semibold text-[#3a1634]">
                      <Crown className="h-3 w-3" aria-hidden /> Recommandée
                    </span>
                  )}
                  <p className={`${brandSerif.className} text-[24px] font-semibold leading-none`}>{plan.name}</p>
                  <p className={`mt-1 hidden text-[13px] sm:block ${plan.recommended ? 'text-[#F7EAF2]/75' : 'text-[#5b4658]'}`}>{plan.tagline}</p>
                  <p className="mt-4 whitespace-nowrap text-[26px] font-semibold sm:text-[30px]">
                    {plan.price}
                    <span className={`ml-1 text-xs font-normal sm:text-sm ${plan.recommended ? 'text-[#F7EAF2]/70' : 'text-[#5b4658]'}`}>/ mois</span>
                  </p>
                  <p className={`mt-2 text-[13px] leading-snug sm:text-sm ${plan.recommended ? 'text-[#F7EAF2]/85' : 'text-[#5b4658]'}`}>{plan.highlight}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* ───────────── Preuve sociale (uniquement des données réelles) ───────────── */}
          {(statItems.length > 0 || testimonials.length > 0) && (
            <section aria-labelledby="communaute-titre" className="mt-14">
              <h2 id="communaute-titre" className={H2}>
                Elles vivent SferaLuna
              </h2>
              {statItems.length > 0 && (
                <dl className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                  {statItems.map((item) => (
                    <div key={item.label} className={`${CARD} p-4 sm:p-5`}>
                      <dd className={`${brandSerif.className} text-[34px] font-semibold leading-none text-[#A24C8E] sm:text-[44px]`}>{formatCount(item.value)}</dd>
                      <dt className="mt-2 text-xs leading-snug text-[#5b4658] sm:text-sm">{item.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
              {testimonials.length > 0 && (
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  {testimonials.map((t) => (
                    <figure key={t._id} className={`${CARD} flex flex-col p-6`}>
                      <Quote className="h-6 w-6 text-[#A24C8E]" aria-hidden />
                      <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-[#3a1634]">“{t.content}”</blockquote>
                      <figcaption className="mt-4 flex items-center justify-between text-xs text-[#5b4658]">
                        <span className="font-semibold text-[#3a1634]">
                          {t.authorName}
                          {t.age ? `, ${t.age} ans` : ''}
                          {t.city ? ` · ${t.city}` : ''}
                        </span>
                        <span className="text-[#B9802F]" aria-label={`${Math.max(1, Math.min(5, t.rating || 5))} sur 5`}>
                          {'★'.repeat(Math.max(1, Math.min(5, t.rating || 5)))}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
              <Link href="/women/temoignages" className={`${MORE_LINK} mt-5`}>
                Tous les témoignages <span aria-hidden>→</span>
              </Link>
            </section>
          )}

          <UniverseCta
            tab="women"
            id="cta-women"
            title="Prête à écrire votre propre histoire ?"
            text="Rejoignez SferaLuna Women et vivez des rencontres qui ont du sens."
            cta={loggedIn ? { label: 'Mon espace Women', href: '/mon-compte' } : { label: 'Créer mon profil', href: '/auth?mode=register&univers=women' }}
            image={`${FK}/01_hero/hero-lune-fleurs-1280.webp`}
            className="mt-14"
          />
        </div>
      </main>
    </>
  );
}
