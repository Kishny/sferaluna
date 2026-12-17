'use client';

/**
 * /women/tarifs — maquette « Tarifs SferaLuna Women » (déc. 2026).
 *
 * Contenu des offres, du comparatif et de la FAQ : src/components/site/plans.ts
 * (même source que /paiement, /women et Mon compte). Prix et droits réels :
 * src/lib/subscription/config.ts. Images : kit « Women Tarifs », copiées en
 * WebP dans public/SferaLuna_Fonctionnalites_Assets_Individuels/women-tarifs/.
 */

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  ChevronDown,
  CircleCheck,
  Crown,
  Eye,
  Gem,
  Ghost,
  Heart,
  Moon,
  SlidersHorizontal,
  Sparkle,
  Star,
  type LucideIcon,
} from 'lucide-react';

import Header from '@/components/Header';
import { useIsLoggedIn } from '@/components/site/sections';
import { brandSerif } from '@/components/site/serif';
import { COMPARISON, PRICING_FAQ, PUBLIC_PLANS, type PublicPlan } from '@/components/site/plans';

const IMG = '/SferaLuna_Fonctionnalites_Assets_Individuels/women-tarifs';
const WRAP = 'relative mx-auto w-full max-w-[1240px] px-5 sm:px-8';
const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DEA5E1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B092E]';
/** Bouton rose de la maquette (Premium, appel final), dans la palette officielle. */
const BTN_ROSE = `inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#DEA5E1] to-[#C08FB8] font-semibold text-[#321740] shadow-[0_10px_30px_-10px_rgba(222,165,225,0.75)] transition hover:brightness-105 ${FOCUS}`;
const BTN_OUTLINE = `inline-flex items-center justify-center gap-2 rounded-full border border-[#C08FB8]/55 bg-[#321740]/40 font-medium text-[#F7EAF2] transition hover:border-[#DEA5E1] hover:bg-[#482451]/50 ${FOCUS}`;

/** Icône et couleur de chaque formule (étoile en champagne : la palette ne connaît pas le jaune). */
const PLAN_ICON: Record<PublicPlan['tone'], { icon: LucideIcon; className: string }> = {
  moon: { icon: Moon, className: 'fill-[#C08FB8]/35 text-[#DEA5E1]' },
  star: { icon: Star, className: 'fill-[#E8BF90] text-[#E8BF90]' },
  heart: { icon: Heart, className: 'fill-[#DEA5E1] text-[#DEA5E1]' },
  diamond: { icon: Gem, className: 'text-[#DEA5E1]' },
};

function planHref(plan: PublicPlan, loggedIn: boolean) {
  if (!loggedIn) return '/auth?mode=register&univers=women';
  return plan.id === 'free' ? '/explorer' : `/paiement?plan=${plan.id}`;
}

function PlanCard({ plan, loggedIn }: { plan: PublicPlan; loggedIn: boolean }) {
  const { icon: Icon, className } = PLAN_ICON[plan.tone];
  const featured = Boolean(plan.recommended);
  const label = loggedIn && plan.id === 'free' ? 'Explorer librement' : plan.cta;

  return (
    <li
      className={`relative flex flex-col rounded-[20px] border p-5 backdrop-blur-[2px] lg:p-6 ${
        featured
          ? 'border-[#DEA5E1] bg-[linear-gradient(170deg,rgba(72,36,81,0.97)_0%,rgba(50,23,64,0.96)_55%,rgba(72,36,81,0.92)_100%)] shadow-[0_0_0_1px_rgba(222,165,225,0.35),0_18px_50px_-16px_rgba(222,165,225,0.45)]'
          : 'border-[#C08FB8]/30 bg-[#1B092E]/90'
      }`}
    >
      {featured && (
        <p className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#DEA5E1]/60 bg-[#1B092E] px-3.5 py-1 text-[12.5px] font-semibold text-[#F7EAF2]">
          <Crown className="h-3.5 w-3.5 text-[#E8BF90]" aria-hidden />
          Notre recommandation
        </p>
      )}
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-8 w-8 shrink-0 ${className}`} strokeWidth={1.6} aria-hidden />
        <div>
          <h2 className="text-[21px] font-bold leading-tight text-[#F7EAF2]">{plan.name}</h2>
          <p className="mt-0.5 text-[13.5px] leading-snug text-[#F7EAF2]/70">{plan.tagline}</p>
        </div>
      </div>
      <p className="mt-5 flex items-baseline gap-1.5 text-[#F7EAF2]">
        <span className="text-[34px] font-bold leading-none tracking-tight">{plan.price}</span>
        <span className="text-[13.5px] text-[#F7EAF2]/65">/ mois</span>
      </p>
      <ul className="mt-5 flex-1 space-y-2">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-[13.5px] leading-snug text-[#F7EAF2]/90">
            <CircleCheck
              className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? 'fill-[#DEA5E1] text-[#482451]' : 'text-[#F7EAF2]/75'}`}
              strokeWidth={featured ? 2.4 : 1.6}
              aria-hidden
            />
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href={planHref(plan, loggedIn)}
        className={`mt-6 h-12 w-full text-[15px] ${featured ? BTN_ROSE : BTN_OUTLINE}`}
      >
        {label}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </li>
  );
}

function ComparisonTable() {
  const premiumIndex = PUBLIC_PLANS.findIndex((p) => p.recommended);
  const last = COMPARISON.length - 1;
  return (
    <div className="overflow-x-auto rounded-[20px] border border-[#C08FB8]/30 bg-[#1B092E]/90">
      <table className="w-full min-w-[760px] border-collapse text-[14px]">
        <caption className="sr-only">Comparatif des formules SferaLuna Women</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[38%] px-5 py-4 text-left align-middle font-normal">
              <span className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6 shrink-0 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
                <span>
                  <span className="block text-[16px] font-bold text-[#F7EAF2]">Comparez les formules</span>
                  <span className="block text-[12.5px] text-[#F7EAF2]/65">L’essentiel pour vous aider à choisir</span>
                </span>
              </span>
            </th>
            {PUBLIC_PLANS.map((plan, i) => {
              const { icon: Icon, className } = PLAN_ICON[plan.tone];
              const hi = i === premiumIndex;
              return (
                <th
                  key={plan.id}
                  scope="col"
                  className={`px-3 py-4 text-center text-[15px] font-bold text-[#F7EAF2] ${
                    hi ? 'rounded-t-[14px] border-x border-t border-[#DEA5E1]/80 bg-[#DEA5E1]/[0.13]' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${className}`} strokeWidth={1.8} aria-hidden />
                    {plan.name}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row, r) => (
            <tr key={row.feature} className="border-t border-[#F7EAF2]/[0.08]">
              <th scope="row" className="px-5 py-2 text-left font-normal text-[#F7EAF2]/90">
                {row.feature}
              </th>
              {row.values.map((value, i) => {
                const hi = i === premiumIndex;
                const empty = value === '—';
                return (
                  <td
                    key={i}
                    className={`px-3 py-2 text-center ${empty ? 'text-[#F7EAF2]/45' : 'text-[#F7EAF2]/90'} ${
                      hi ? `border-x border-[#DEA5E1]/80 bg-[#DEA5E1]/[0.13] ${r === last ? 'rounded-b-[14px] border-b' : ''}` : ''
                    }`}
                  >
                    {value === '✓' ? (
                      <>
                        <span aria-hidden className="text-[17px]">✓</span>
                        <span className="sr-only">Inclus</span>
                      </>
                    ) : empty ? (
                      <>
                        <span aria-hidden>—</span>
                        <span className="sr-only">Non inclus</span>
                      </>
                    ) : (
                      value
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const ADVANTAGES = [
  {
    icon: Eye,
    title: 'Voir qui s’intéresse à vous',
    text: 'Découvrez les membres qui ont visité votre profil.',
    image: `${IMG}/avantage-visites.webp`,
    imageClass: 'w-[46%] object-[50%_30%]',
  },
  {
    icon: Ghost,
    title: 'Naviguer en toute discrétion',
    text: 'Le Mode Fantôme rend votre profil et vos visites invisibles.',
    image: `${IMG}/avantage-mode-fantome.webp`,
    imageClass: 'w-[62%] object-[80%_50%]',
  },
  {
    icon: SlidersHorizontal,
    title: 'Des filtres plus fins',
    text: 'Orientation, membres actives récemment, VibePlanner illimité.',
    image: `${IMG}/avantage-filtres.webp`,
    imageClass: 'w-[62%] object-[75%_50%]',
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
      {PRICING_FAQ.map((item, i) => {
        const isOpen = open === i;
        return (
          <li
            key={item.question}
            className={`rounded-[24px] border bg-[#321740]/55 transition-colors ${isOpen ? 'border-[#DEA5E1]/70' : 'border-[#C08FB8]/40'}`}
          >
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-tarifs-${i}`}
                className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-[24px] px-5 py-2.5 text-left text-[14px] font-medium text-[#F7EAF2] ${FOCUS}`}
              >
                {item.question}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#F7EAF2]/80 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden
                />
              </button>
            </h3>
            <div id={`faq-tarifs-${i}`} hidden={!isOpen} className="px-5 pb-4 text-[14px] leading-relaxed text-[#F7EAF2]/80">
              {item.answer}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function TarifsPage() {
  const loggedIn = useIsLoggedIn();
  const finalCta = loggedIn
    ? { href: '/explorer', label: 'Explorer librement' }
    : { href: '/auth?mode=register&univers=women', label: 'Créer mon profil' };

  return (
    <>
      <Header />
      <main className="relative isolate overflow-hidden bg-[#1B092E] pt-16 text-[#F7EAF2] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* Fond : photo du héros, prolongée sous les cartes */}
        <div aria-hidden className="absolute inset-x-0 top-16 -z-10 h-[420px] sm:h-[480px] lg:top-[84px] lg:h-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${IMG}/hero-femme-terrasse-lune.webp`}
            alt=""
            className="h-full w-full object-cover object-[62%_35%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(22,12,42,0.96)_0%,rgba(22,12,42,0.55)_45%,rgba(22,12,42,0.08)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent to-[#1B092E]" />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/branche-fleurs-gauche.webp`}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -left-16 top-[300px] -z-10 hidden w-[230px] opacity-80 lg:block"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${IMG}/branche-fleurs-centrale.webp`}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -right-20 top-[760px] -z-10 hidden w-[200px] -scale-x-100 opacity-70 xl:block"
        />

        {/* ───────────── Héros ───────────── */}
        <section aria-labelledby="tarifs-titre" className={`${WRAP} pb-8 pt-7 lg:pb-9 lg:pt-8`}>
          <p className="flex items-center gap-2.5 text-[20px] text-[#F7EAF2]">
            <Heart className="h-5 w-5 text-[#DEA5E1]" strokeWidth={1.8} aria-hidden />
            <span className={brandSerif.className}>
              SferaLuna <em className="text-[#DEA5E1]">Women</em> — Tarifs
            </span>
          </p>
          <h1
            id="tarifs-titre"
            className={`${brandSerif.className} mt-3 text-[40px] font-semibold leading-[1.02] text-[#F7EAF2] sm:text-[56px] lg:text-[60px]`}
          >
            Choisissez la <em className="text-[#DEA5E1]">formule</em>
            <br />
            qui vous ressemble.
          </h1>
          <p className="mt-4 max-w-[520px] text-[16px] leading-relaxed text-[#F7EAF2]/85">
            Commencez librement et débloquez plus de possibilités au fil de vos envies. Sans engagement, résiliable à tout moment.
          </p>
        </section>

        {/* ───────────── Formules ───────────── */}
        <section aria-label="Formules" className={WRAP}>
          <ul className="grid gap-5 pt-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {PUBLIC_PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} loggedIn={loggedIn} />
            ))}
          </ul>
        </section>

        {/* ───────────── Comparatif ───────────── */}
        <section aria-label="Comparatif des formules" className={`${WRAP} pt-5`}>
          <ComparisonTable />
        </section>

        {/* ───────────── Pourquoi passer Premium ───────────── */}
        <section aria-labelledby="pourquoi-premium" className={`${WRAP} pt-10 lg:pt-12`}>
          <h2 id="pourquoi-premium" className={`${brandSerif.className} flex items-center gap-3 text-[30px] font-semibold leading-tight sm:text-[34px]`}>
            <Heart className="h-7 w-7 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
            Pourquoi passer Premium ?
          </h2>
          <p className="mt-1 pl-10 text-[15px] text-[#F7EAF2]/75">Une expérience plus riche, plus libre et plus discrète.</p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {ADVANTAGES.map(({ icon: Icon, title, text, image, imageClass }) => (
              <li key={title} className="relative isolate flex min-h-[170px] overflow-hidden rounded-[18px] border border-[#C08FB8]/30 bg-[#321740]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" aria-hidden loading="lazy" className={`absolute inset-y-0 right-0 -z-10 h-full object-cover ${imageClass}`} />
                <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#321740_0%,#321740_38%,rgba(50,23,64,0.55)_62%,rgba(50,23,64,0)_100%)]" />
                <div className="max-w-[64%] p-5">
                  <Icon className="h-7 w-7 text-[#DEA5E1]" strokeWidth={1.6} aria-hidden />
                  <h3 className="mt-3 text-[18px] font-bold leading-tight text-[#F7EAF2]">{title}</h3>
                  <p className="mt-1.5 text-[14px] leading-snug text-[#F7EAF2]/80">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── FAQ ───────────── */}
        <section aria-labelledby="faq-tarifs" className={`${WRAP} pt-10 lg:pt-12`}>
          <h2 id="faq-tarifs" className={`${brandSerif.className} flex items-center gap-3 text-[30px] font-semibold leading-tight sm:text-[34px]`}>
            <Moon className="h-7 w-7 fill-[#E8BF90] text-[#E8BF90]" strokeWidth={1.4} aria-hidden />
            Questions fréquentes
          </h2>
          <p className="mt-1 pl-10 text-[15px] text-[#F7EAF2]/75">Tout ce que vous devez savoir sur nos formules.</p>
          <div className="mt-5">
            <Faq />
          </div>
        </section>

        {/* ───────────── Appel final ───────────── */}
        <section aria-labelledby="tarifs-cta" className="relative isolate mt-12 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${IMG}/banniere-finale.webp`}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[20%_50%]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#1B092E_0%,rgba(27,9,46,0.45)_35%,rgba(27,9,46,0.45)_70%,#1B092E_100%)]" />
          <div className={`${WRAP} flex min-h-[220px] flex-col items-center justify-center py-9 text-center`}>
            <h2
              id="tarifs-cta"
              className={`${brandSerif.className} flex items-center gap-3 text-[30px] font-semibold leading-tight text-[#F7EAF2] [text-shadow:0_2px_14px_rgba(22,12,42,0.8)] sm:text-[34px]`}
            >
              <Sparkle className="h-5 w-5 fill-[#E8BF90] text-[#E8BF90]" aria-hidden />
              Prête à vivre de belles rencontres ?
              <Sparkle className="h-5 w-5 fill-[#E8BF90] text-[#E8BF90]" aria-hidden />
            </h2>
            <p className="mt-2 text-[15.5px] text-[#F7EAF2]/85">Rejoignez SferaLuna et choisissez la formule qui vous correspond.</p>
            <Link href={finalCta.href} className={`${BTN_ROSE} mt-6 h-[52px] px-8 text-[16px]`}>
              <Moon className="h-4 w-4" aria-hidden />
              {finalCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
