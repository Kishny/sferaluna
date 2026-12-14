'use client';
/**
 * Pied de page SferaLuna — « élégance nocturne » (maquette déc. 2026),
 * version compacte.
 *
 * Commun aux deux univers : la présentation ne qualifie ni Women ni 40+
 * en particulier (signature « Chaque rencontre a son univers »).
 *
 * - Décor : bande de ciel de nuit, lune qui se lève derrière les collines,
 *   branche fleurie en haut à gauche (kit public/SferaLuna_Footer_Kit_2026).
 * - Grand écran (xl) : une seule rangée — marque, Women, 40+, SferaLuna,
 *   Aide, newsletter — puis une ligne © / engagements / mentions.
 * - Téléphone et tablette : tuiles d'univers, deux accordions côte à côte,
 *   newsletter, engagements, mentions.
 *
 * Colonnes Women et 40+ : les pages de chaque univers (/women/…, /40plus/…).
 * Colonne Aide : les pages communes /faq et /securite, qui renvoient vers
 * celles de chaque univers. Aucune fonctionnalité 40+ à venir n'est
 * présentée comme disponible.
 * Confidentialité, Conditions, Cookies et Accessibilité sont dans la ligne
 * du bas, pour ne pas les répéter dans la colonne Aide.
 */
import { useId, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import NewsletterSignup from '@/components/NewsletterSignup';
import { brandSerif } from '@/components/site/serif';

const KIT = '/SferaLuna_Footer_Kit_2026';

type FooterLink = { label: string; href: string };
type Column = {
  key: string;
  icon: string;
  title: React.ReactNode;
  links: FooterLink[];
};

const COLUMNS: Column[] = [
  {
    key: 'women',
    icon: `${KIT}/icons/women/heart.svg`,
    title: (
      <>
        SferaLuna <em className="font-semibold text-[#DEA5E1]">Women</em>
      </>
    ),
    links: [
      { label: 'Découvrir Women', href: '/women' },
      { label: 'Fonctionnalités', href: '/women/fonctionnalites' },
      { label: 'Comment ça marche', href: '/women/comment-ca-marche' },
      { label: 'Tarifs', href: '/women/tarifs' },
      { label: 'Événements', href: '/women/evenements' },
      { label: 'Communauté', href: '/women/communaute' },
      { label: 'Témoignages', href: '/women/temoignages' },
    ],
  },
  {
    key: '40plus',
    icon: `${KIT}/icons/40plus/users.svg`,
    title: (
      <>
        SferaLuna <em className="font-semibold text-[#E8BF90]">40+</em>
      </>
    ),
    links: [
      { label: 'Découvrir 40+', href: '/40plus' },
      { label: 'Fonctionnalités', href: '/40plus/fonctionnalites' },
      { label: 'Comment ça marche', href: '/40plus/comment-ca-marche' },
      { label: 'Questions fréquentes', href: '/40plus/faq' },
      { label: 'Sécurité', href: '/40plus/securite' },
    ],
  },
  {
    key: 'sferaluna',
    icon: `${KIT}/icons/ivory/layers.svg`,
    title: 'SferaLuna',
    links: [
      { label: 'Fonctionnalités', href: '/fonctionnalites' },
      { label: 'Comment ça marche', href: '/comment-ca-marche' },
      { label: 'Notre histoire', href: '/histoire' },
      { label: 'Nos valeurs', href: '/valeurs' },
      { label: 'Équipe', href: '/equipe' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    key: 'aide',
    icon: `${KIT}/icons/ivory/shield-check.svg`,
    title: 'Aide & Légal',
    links: [
      { label: 'FAQ', href: '/faq' },
      { label: 'Sécurité', href: '/securite' },
      { label: 'Mentions légales', href: '/mentions-legales' },
    ],
  },
];

const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/sferaluna.co/', icon: 'instagram' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@sfer_aluna', icon: 'tiktok' },
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61590343876021', icon: 'facebook' },
  { label: 'X', href: 'https://x.com/sferaluna', icon: 'x' },
];

/** Libellés volontairement descriptifs : aucun n'est présenté comme une garantie. */
const TRUST = [
  { icon: 'shield-check', label: "Vérification d'identité", short: 'Vérification' },
  { icon: 'users', label: 'Modération' },
  { icon: 'lock', label: 'Données protégées' },
  { icon: 'heart', label: 'Inclusion' },
];

const BOTTOM_LINKS: FooterLink[] = [
  { label: 'Confidentialité', href: '/confidentialite' },
  { label: 'Conditions', href: '/conditions' },
  { label: 'Cookies', href: '/cookies' },
  { label: 'Accessibilité', href: '/accessibilite' },
];

const FOCUS =
  'outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF90] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B092E]';

/** Bande de ciel de nuit, lune centrée sur les collines (d'après backgrounds/footer-night.svg). */
function NightScene() {
  return (
    <svg
      viewBox="0 0 1920 180"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ft-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#160C2A" />
          <stop offset=".8" stopColor="#3a1a46" />
          <stop offset="1" stopColor="#482451" />
        </linearGradient>
        <radialGradient id="ft-glow">
          <stop offset="0" stopColor="#E8BF90" stopOpacity=".4" />
          <stop offset="1" stopColor="#DEA5E1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ft-moon" cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#FBEBD3" />
          <stop offset=".7" stopColor="#E8BF90" />
          <stop offset="1" stopColor="#D9A9C9" />
        </radialGradient>
      </defs>
      <rect width="1920" height="180" fill="url(#ft-sky)" />
      <g fill="#F7EAF2">
        <circle cx="240" cy="34" r="1.5" opacity=".7" />
        <circle cx="560" cy="18" r="1.2" opacity=".55" />
        <circle cx="700" cy="62" r="1.3" opacity=".6" />
        <circle cx="1260" cy="28" r="1.5" opacity=".65" />
        <circle cx="1490" cy="66" r="1.2" opacity=".5" />
        <circle cx="1730" cy="22" r="1.6" opacity=".7" />
      </g>
      <ellipse cx="960" cy="100" rx="260" ry="110" fill="url(#ft-glow)" />
      <circle cx="960" cy="98" r="58" fill="url(#ft-moon)" />
      <g fill="#C08FB8" opacity=".2">
        <circle cx="938" cy="80" r="10" />
        <circle cx="982" cy="114" r="14" />
        <circle cx="962" cy="58" r="6" />
      </g>
      <path d="M0 140 Q250 100 470 132T900 128Q1130 98 1370 128T1920 122V180H0Z" fill="#321740" />
      <path d="M0 156 Q380 128 620 150T1210 148Q1600 134 1920 160V180H0Z" fill="#1B092E" opacity=".95" />
    </svg>
  );
}

function KitIcon({ src, className = 'h-5 w-5' }: { src: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={24} height={24} className={`shrink-0 ${className}`} />;
}

function ColumnTitle({ column, compact = false }: { column: Column; compact?: boolean }) {
  return (
    <span className={`flex items-center ${compact ? 'gap-1.5' : 'gap-2'}`}>
      <KitIcon src={column.icon} className={compact ? 'h-4 w-4' : 'h-[18px] w-[18px]'} />
      <span className={`${brandSerif.className} whitespace-nowrap font-semibold leading-none ${compact ? 'text-base' : 'text-lg'}`}>
        {column.title}
      </span>
    </span>
  );
}

function Accordion({ column }: { column: Column }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="self-start rounded-xl border border-[#C08FB8]/25 bg-white/[0.03]">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={`flex h-11 w-full items-center justify-between gap-1 rounded-xl px-2.5 text-left ${FOCUS}`}
        >
          <ColumnTitle column={column} compact />
          <ChevronDown
            aria-hidden
            className={`h-4 w-4 shrink-0 text-[#C08FB8] transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>
      <ul id={panelId} hidden={!open} className={`${open ? 'block' : 'hidden'} border-t border-white/10 px-3 py-1`}>
        {column.links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={`flex min-h-[40px] items-center rounded text-sm text-[#F7EAF2]/80 hover:text-white ${FOCUS}`}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UniverseTile({ href, name, detail, accent, tone }: { href: string; name: string; detail: string; accent: string; tone: 'women' | '40plus' }) {
  return (
    <Link
      href={href}
      className={`flex h-12 items-center gap-2 rounded-xl border px-3 ${
        tone === 'women' ? 'border-[#DEA5E1]/55 bg-[#482451]/50' : 'border-[#E8BF90]/55 bg-[#321740]/70'
      } ${FOCUS}`}
    >
      <KitIcon src={`${KIT}/icons/${tone}/${tone === 'women' ? 'heart' : 'users'}.svg`} className="h-5 w-5" />
      <em className={`${brandSerif.className} text-xl font-semibold leading-none`} style={{ color: accent }}>
        {name}
      </em>
      <span className="truncate text-xs text-[#F7EAF2]/70">{detail}</span>
      <KitIcon src={`${KIT}/icons/${tone}/arrow-right.svg`} className="ml-auto hidden h-4 w-4 min-[400px]:block" />
    </Link>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#160C2A] text-[#F7EAF2]">
      {/* Décor */}
      <div
        className="relative mx-auto h-[84px] max-w-[1920px] sm:h-[104px] lg:h-[120px] xl:h-[140px] min-[1921px]:[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
        aria-hidden="true"
      >
        <NightScene />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${KIT}/decorations/flower-branch.svg`}
          alt=""
          className="absolute left-0 top-0 w-[130px] -scale-y-100 opacity-90 sm:w-[190px] lg:w-[250px]"
        />
      </div>

      <div className="relative mx-auto -mt-[32px] max-w-[1536px] px-4 pb-3 sm:-mt-[42px] sm:px-6 sm:pb-5 lg:-mt-[50px] xl:-mt-[56px] lg:px-10 2xl:px-[92px]">
        <div className="rounded-[24px] border border-[#C08FB8]/30 bg-[linear-gradient(160deg,rgba(27,9,46,0.96)_0%,rgba(50,23,64,0.96)_60%,rgba(72,36,81,0.94)_100%)] px-4 pb-3 pt-4 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)] backdrop-blur sm:px-6 lg:px-10 lg:pb-4 lg:pt-6 xl:pt-7">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-5 xl:grid-cols-[minmax(0,1.05fr)_repeat(4,minmax(0,0.8fr))_minmax(0,1.4fr)] xl:gap-x-7">
            {/* Marque */}
            <div className="flex flex-col items-center gap-3 lg:col-span-2 lg:items-start xl:col-span-1">
              <Link href="/" aria-label="SferaLuna — accueil" className={`group inline-flex items-center gap-2.5 rounded-lg ${FOCUS}`}>
                <span className="relative flex h-10 w-10 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-fuchsia-500/35 blur-lg transition group-hover:bg-fuchsia-400/50" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo-sferaluna.png" alt="" className="relative h-9 w-9 rounded-full object-cover" />
                </span>
                <span className="text-left leading-none">
                  <span className="block text-xl font-semibold tracking-tight text-white">SferaLuna</span>
                  <span className="mt-1 block text-[11px] text-[#F7EAF2]/65">Chaque rencontre a son univers.</span>
                </span>
              </Link>
              <ul className="flex items-center gap-2" aria-label="SferaLuna sur les réseaux sociaux">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} (nouvel onglet)`}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border border-[#C08FB8]/45 transition hover:border-[#E8BF90] hover:bg-white/[0.06] ${FOCUS}`}
                    >
                      <KitIcon src={`${KIT}/icons/ivory/${s.icon}.svg`} className="h-4 w-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Téléphone et tablette : univers en tuiles */}
            <div className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0 lg:hidden">
              <UniverseTile href="/women" name="Women" detail="18+" accent="#DEA5E1" tone="women" />
              <UniverseTile href="/40plus" name="40+" detail="40 ans et +" accent="#E8BF90" tone="40plus" />
            </div>

            <nav aria-label="Plan du site" className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0 lg:hidden">
              {COLUMNS.slice(2).map((column) => (
                <Accordion key={column.key} column={column} />
              ))}
            </nav>

            {/* Newsletter : sous les liens sur téléphone, à droite de la marque (lg), dernière colonne (xl) */}
            <div className="rounded-xl border border-[#C08FB8]/25 bg-[#482451]/40 p-3 lg:col-span-2 lg:self-center lg:border-0 lg:bg-transparent lg:p-0 xl:order-last xl:col-span-1 xl:self-start">
              <p className={`${brandSerif.className} flex items-center gap-2 text-lg font-semibold leading-none`}>
                <KitIcon src={`${KIT}/icons/40plus/mail.svg`} className="h-[18px] w-[18px]" />
                Newsletter SferaLuna
              </p>
              <p className="mt-1.5 text-xs text-[#F7EAF2]/70">Conseils, événements et nouveautés. Sans spam.</p>
              <NewsletterSignup variant="champagne" className="mt-2.5" />
            </div>

            {/* Grand écran : colonnes de liens */}
            {COLUMNS.map((column) => (
              <nav key={column.key} aria-labelledby={`footer-col-${column.key}`} className="hidden lg:block">
                <h3 id={`footer-col-${column.key}`}>
                  <ColumnTitle column={column} />
                </h3>
                <ul className="mt-3.5 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`rounded text-sm text-[#F7EAF2]/75 transition hover:text-white ${FOCUS}`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Ligne du bas : engagements, © et mentions */}
          <div className="mt-3 flex flex-col items-center gap-3 border-t border-[#C08FB8]/20 pt-3 text-xs text-[#F7EAF2]/65 lg:mt-5 lg:flex-row lg:justify-between lg:gap-4 xl:mt-6 xl:gap-6">
            <ul className="grid w-full grid-cols-4 gap-1 text-[#F7EAF2]/80 lg:flex lg:w-auto lg:justify-center lg:gap-x-3 xl:order-2 xl:gap-x-6">
              {TRUST.map((t) => (
                <li key={t.icon} className="flex flex-col items-center gap-1 text-center text-[11px] leading-tight lg:flex-row lg:gap-1.5 lg:whitespace-nowrap lg:text-xs">
                  <KitIcon src={`${KIT}/icons/40plus/${t.icon}.svg`} className="h-4 w-4" />
                  {t.short ? (
                    <>
                      <span className="hidden lg:inline xl:hidden">{t.short}</span>
                      <span className="lg:hidden xl:inline">{t.label}</span>
                    </>
                  ) : (
                    t.label
                  )}
                </li>
              ))}
            </ul>
            <div className="flex flex-col items-center gap-1.5 lg:flex-row lg:gap-4 xl:contents">
              <p className="lg:whitespace-nowrap xl:order-1">© {year} SferaLuna.<span className="lg:hidden xl:inline"> Tous droits réservés.</span></p>
              <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 lg:flex-nowrap lg:gap-x-3 lg:whitespace-nowrap xl:order-3 xl:gap-x-4">
                {BOTTOM_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={`rounded hover:text-white ${FOCUS}`}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
