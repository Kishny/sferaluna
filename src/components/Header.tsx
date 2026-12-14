'use client';

/**
 * Header commun SferaLuna (pages publiques des deux univers et espaces Women).
 *
 * Maquette « Navigation principale » validée en déc. 2026 :
 *   Logo · Nos univers · Fonctionnalités · Comment ça marche · À propos
 *   → visiteur : Connexion, Inscription
 *   → membre : notifications (Women), bouton contextuel, menu du compte.
 *
 * - Menus au clic (souris, tactile) et au clavier : Entrée/Espace ouvrent,
 *   Échap ferme et rend le focus au bouton, un clic extérieur ou la sortie
 *   du focus ferme. Aucun menu ne dépend du survol.
 * - Navigation contextuelle : sur /women/… et /40plus/…, les menus
 *   Fonctionnalités et Comment ça marche proposent d'abord la page de cet
 *   univers (marquée « Univers consulté »), puis l'autre univers et la vue
 *   d'ensemble. Sur les pages communes, la vue d'ensemble d'abord. Aucune
 *   redirection automatique. « Nos univers » présente toujours les deux
 *   univers et signale celui qui est consulté.
 * - Univers consulté ≠ univers actif du compte. L'univers actif est celui de
 *   l'espace membre où l'on se trouve (/40plus/app… → 40+, /mon-compte,
 *   /explorer… → Women), sinon le dernier espace utilisé (mémorisé sur cet
 *   appareil), sinon Women. Lire une page publique 40+ ne change pas
 *   l'univers actif.
 * - Changement d'univers volontaire depuis le menu du compte. Rien n'est
 *   transféré : chaque univers garde son profil, ses photos, ses conversations.
 * - « Rejoindre SferaLuna 40+ » n'apparaît que si /api/universes indique
 *   que le compte est éligible (âge vérifié).
 * - Notifications : l'API ne compte que l'activité Women ; la cloche
 *   n'apparaît donc que pour les membres Women.
 * - Chaque lien pointe vers une page existante (vérifiée à l'intégration).
 *
 * Palette : Prune Nocturne & Rose Champagne uniquement.
 */

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { AnimatePresence, motion } from 'framer-motion';

import { brandSerif } from '@/components/site/serif';
import {
  ArrowRight,
  ArrowUp,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Crown,
  Heart,
  Info,
  Layers,
  ListChecks,
  LogOut,
  Menu,
  MessagesSquare,
  Settings,
  Sparkles,
  TrendingUp,
  UserPlus,
  UsersRound,
  X,
  type LucideIcon,
} from 'lucide-react';

/* ───────────────────────── Palette officielle ───────────────────────── */
// #160C2A prune nuit · #1B092E violet profond · #321740 prune velours
// #482451 bordeaux violacé · #C08FB8 rose mauve · #DEA5E1 rose orchidée
// #E8BF90 champagne · #F7EAF2 ivoire rosé

type MenuId = 'univers' | 'features' | 'how' | 'about';
type UniverseId = 'women' | '40plus';

type UniverseState = {
  id: UniverseId;
  member: boolean;
  status: string | null;
  eligibility?: { eligible: boolean };
};

type NavLink = { href: string; label: string; text?: string; icon?: LucideIcon; soon?: boolean };

/* ───────────────────────── Liens (routes vérifiées) ───────────────────────── */

const WOMEN_LINKS: NavLink[] = [
  { href: '/women', label: 'Découvrir Women', text: 'La page de l’univers', icon: Compass },
  { href: '/women/fonctionnalites', label: 'Fonctionnalités', text: 'Explorer, Affinités, Messages…', icon: Sparkles },
  { href: '/women/tarifs', label: 'Tarifs', text: 'Gratuit, Essentiel, Premium, Elite', icon: Crown },
  { href: '/women/evenements', label: 'Événements', text: 'Les sorties LunaGather', icon: CalendarDays },
  { href: '/women/communaute', label: 'Communauté', text: 'Forum et entraide', icon: UsersRound },
];

/** Liens secondaires de l'univers (ligne sous la liste du mega menu). */
const WOMEN_MORE: NavLink[] = [
  { href: '/women/comment-ca-marche', label: 'Comment ça marche' },
  { href: '/women/temoignages', label: 'Témoignages' },
  { href: '/women/guide', label: 'Guide' },
  { href: '/women/faq', label: 'FAQ' },
  { href: '/women/securite', label: 'Sécurité' },
];

const FORTY_LINKS: NavLink[] = [
  { href: '/40plus', label: 'Découvrir 40+', text: 'La page de l’univers', icon: Compass },
  { href: '/40plus/fonctionnalites', label: 'Fonctionnalités', text: 'Disponibles et en préparation', icon: Sparkles },
  { href: '/40plus/comment-ca-marche', label: 'Comment ça marche', text: 'Compte, vérification, profil', icon: ListChecks },
  { href: '/40plus/fonctionnalites#ouverture', label: 'Ce qui ouvre bientôt', text: 'LifeMatch, Cercles, Moments', icon: TrendingUp, soon: true },
];

const FORTY_MORE: NavLink[] = [
  { href: '/40plus/faq', label: 'FAQ' },
  { href: '/40plus/securite', label: 'Sécurité' },
];

type ContextKey = UniverseId | 'overview';

/** Fonctionnalités : vue d'ensemble commune + une page par univers. */
const FEATURE_LINKS: Record<ContextKey, NavLink> = {
  overview: { href: '/fonctionnalites', label: 'Vue d’ensemble', text: 'Les deux univers en un coup d’œil' },
  women: { href: '/women/fonctionnalites', label: 'Fonctionnalités Women', text: 'Explorer, Affinités de la semaine, Messages, LunaGather, VibeSphere…' },
  '40plus': { href: '/40plus/fonctionnalites', label: 'Fonctionnalités 40+', text: 'Profil, vérification, confidentialité ; le reste en préparation' },
};

/** Comment ça marche : fonctionnement général + un parcours par univers. */
const HOW_LINKS: Record<ContextKey, NavLink> = {
  overview: { href: '/comment-ca-marche', label: 'Fonctionnement général', text: 'Un compte, deux univers, un profil dans chacun' },
  women: { href: '/women/comment-ca-marche', label: 'Comment ça marche — Women', text: 'Cinq étapes, du compte à la rencontre' },
  '40plus': { href: '/40plus/comment-ca-marche', label: 'Comment ça marche — 40+', text: 'Compte, vérification d’identité, profil' },
};

/**
 * Ordre des liens d'un menu selon l'univers de la page : cet univers
 * d'abord, puis l'autre, puis la vue d'ensemble ; sur une page commune,
 * la vue d'ensemble d'abord. Aucun lien n'est retiré.
 */
function contextual(links: Record<ContextKey, NavLink>, page: UniverseId | null) {
  const order: ContextKey[] = page === 'women' ? ['women', '40plus', 'overview'] : page === '40plus' ? ['40plus', 'women', 'overview'] : ['overview', 'women', '40plus'];
  return order.map((key) => ({ key, link: links[key], tone: key === 'overview' ? undefined : (key as UniverseId), current: key === page }));
}

const ABOUT_LINKS: NavLink[] = [
  { href: '/histoire', label: 'Notre histoire' },
  { href: '/valeurs', label: 'Nos valeurs' },
  { href: '/equipe', label: 'Notre équipe' },
  { href: '/contact', label: 'Contact' },
];

/** Univers de la page consultée (pages publiques et espaces de l'univers). */
function pageUniverseOf(p: string): UniverseId | null {
  if (p === '/women' || p.startsWith('/women/')) return 'women';
  if (p === '/40plus' || p.startsWith('/40plus/')) return '40plus';
  return null;
}

const isFeatures = (p: string) => p === '/fonctionnalites' || p === '/women/fonctionnalites' || p === '/40plus/fonctionnalites';
const isHow = (p: string) => p === '/comment-ca-marche' || p === '/women/comment-ca-marche' || p === '/40plus/comment-ca-marche';

const MENUS: { id: MenuId; label: string; match: (p: string) => boolean }[] = [
  {
    id: 'univers',
    label: 'Nos univers',
    match: (p) =>
      pageUniverseOf(p) !== null && !isFeatures(p) && !isHow(p) && !p.startsWith('/40plus/app') && !p.startsWith('/40plus/inscription'),
  },
  { id: 'features', label: 'Fonctionnalités', match: isFeatures },
  { id: 'how', label: 'Comment ça marche', match: isHow },
  { id: 'about', label: 'À propos', match: (p) => ['/histoire', '/valeurs', '/equipe', '/contact'].some((r) => p.startsWith(r)) },
];

/** Espaces membres de chaque univers (pour l'univers actif du compte). */
const WOMEN_SPACES = ['/mon-compte', '/explorer', '/matches', '/messages', '/circle', '/mode-fantome', '/vibesphere', '/vibementor', '/vibeplanner', '/paiement', '/verification-photo', '/connaissance', '/inscription'];
function memberSpaceOf(p: string): UniverseId | null {
  if (p.startsWith('/40plus/app') || p.startsWith('/40plus/inscription')) return '40plus';
  if (WOMEN_SPACES.some((r) => p === r || p.startsWith(`${r}/`))) return 'women';
  return null;
}
const ACTIVE_KEY = 'sferaluna:univers-actif';
function readStoredUniverse(): UniverseId | null {
  try {
    const v = window.localStorage.getItem(ACTIVE_KEY);
    return v === 'women' || v === '40plus' ? v : null;
  } catch {
    return null;
  }
}
function storeUniverse(id: UniverseId) {
  try {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* stockage indisponible : sans conséquence */
  }
}

/** Accent d'un lien selon l'univers (pastille de couleur). */
const DOT: Record<UniverseId, string> = { women: 'bg-[#DEA5E1]', '40plus': 'bg-[#E8BF90]' };

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF90] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B092E]';
const PANEL =
  'rounded-[22px] border border-[#C08FB8]/35 bg-[#1B092E] text-[#F7EAF2] shadow-[0_30px_60px_-20px_rgba(22,12,42,0.85)]';

/* ───────────────────────── Petites briques ───────────────────────── */

function UniverseName({ id, className = '' }: { id: UniverseId; className?: string }) {
  return (
    <span className={`${brandSerif.className} ${className}`}>
      SferaLuna{' '}
      <em className={`font-semibold ${id === 'women' ? 'text-[#DEA5E1]' : 'text-[#E8BF90]'}`}>{id === 'women' ? 'Women' : '40+'}</em>
    </span>
  );
}

function SoonBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-[#E8BF90]/60 px-2 py-0.5 text-[11px] font-medium text-[#E8BF90]">
      En préparation
    </span>
  );
}

/** « Univers consulté » : l'univers de la page ouverte. */
function HereBadge({ tone }: { tone?: UniverseId }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
        tone === '40plus' ? 'bg-[#E8BF90]/20 text-[#E8BF90]' : 'bg-[#DEA5E1]/20 text-[#DEA5E1]'
      }`}
    >
      Univers consulté
    </span>
  );
}

/** Ligne de lien d'un menu (icône, intitulé, description, chevron). */
function MenuRow({ link, tone, onNavigate }: { link: NavLink; tone: UniverseId; onNavigate: () => void }) {
  const Icon = link.icon;
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#F7EAF2]/[0.06] ${FOCUS}`}
    >
      {Icon && <Icon className={`h-5 w-5 shrink-0 ${tone === 'women' ? 'text-[#DEA5E1]' : 'text-[#E8BF90]'}`} strokeWidth={1.7} aria-hidden />}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-[16px] font-semibold leading-snug text-[#F7EAF2]">
          {link.label}
          {link.soon && <SoonBadge />}
        </span>
        {link.text && <span className="mt-0.5 block text-[14px] leading-snug text-[#F7EAF2]/80">{link.text}</span>}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#F7EAF2]/50 transition group-hover:translate-x-0.5 group-hover:text-[#F7EAF2] motion-reduce:transition-none" aria-hidden />
    </Link>
  );
}

/** Lien simple d'un menu déroulant (avec pastille d'univers éventuelle). */
function DropdownRow({ link, tone, current, onNavigate }: { link: NavLink; tone?: UniverseId; current?: boolean; onNavigate: () => void }) {
  return (
    <Link
      href={link.href}
      onClick={onNavigate}
      className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#F7EAF2]/[0.06] ${current ? 'bg-[#F7EAF2]/[0.05]' : ''} ${FOCUS}`}
    >
      {tone && <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${DOT[tone]}`} aria-hidden />}
      <span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15.5px] font-semibold text-[#F7EAF2]">
          {link.label}
          {current && <HereBadge tone={tone} />}
        </span>
        {link.text && <span className="mt-0.5 block text-[14px] leading-snug text-[#F7EAF2]/80">{link.text}</span>}
      </span>
    </Link>
  );
}

/** Carte d'univers du menu du compte (actif, ouvrir ou rejoindre). */
function UniverseCard({
  id,
  mode,
  href,
  onNavigate,
}: {
  id: UniverseId;
  mode: 'active' | 'open' | 'join';
  href: string;
  onNavigate: () => void;
}) {
  const Icon = id === 'women' ? Heart : UsersRound;
  const accent = id === 'women' ? 'text-[#DEA5E1]' : 'text-[#E8BF90]';
  const subtitle =
    mode === 'active'
      ? 'Univers actuellement actif'
      : mode === 'join'
        ? 'Un nouveau profil, distinct de vos autres univers'
        : id === 'women'
          ? 'Rencontres entre femmes'
          : 'Tous genres et orientations';
  const body = (
    <>
      <Icon className={`h-6 w-6 shrink-0 ${accent}`} strokeWidth={1.7} aria-hidden />
      <span className="h-8 w-px shrink-0 bg-[#F7EAF2]/15" aria-hidden />
      <span className="min-w-0 flex-1">
        <UniverseName id={id} className="block text-[20px] leading-tight text-[#F7EAF2]" />
        <span className={`mt-0.5 block text-[13.5px] ${mode === 'active' ? accent : 'text-[#F7EAF2]/80'}`}>{subtitle}</span>
      </span>
      {mode === 'active' ? (
        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${id === 'women' ? 'bg-[#DEA5E1]' : 'bg-[#E8BF90]'}`}>
          <Check className="h-4 w-4 text-[#160C2A]" strokeWidth={2.5} aria-hidden />
        </span>
      ) : (
        <span className={`flex shrink-0 items-center gap-1 text-[14px] font-semibold ${accent}`}>
          {mode === 'join' ? 'Rejoindre' : 'Ouvrir'} <ArrowRight className="h-4 w-4" aria-hidden />
        </span>
      )}
    </>
  );
  const base = 'flex items-center gap-3 rounded-2xl border px-4 py-3';
  if (mode === 'active') {
    return (
      <div
        aria-current="true"
        className={`${base} ${id === 'women' ? 'border-[#DEA5E1]/80 bg-[#DEA5E1]/10' : 'border-[#E8BF90]/80 bg-[#E8BF90]/10'}`}
      >
        {body}
      </div>
    );
  }
  return (
    <Link href={href} onClick={onNavigate} className={`${base} border-[#C08FB8]/30 transition hover:border-[#C08FB8]/70 hover:bg-[#F7EAF2]/[0.04] ${FOCUS}`}>
      {body}
    </Link>
  );
}

/** Section dépliable du menu mobile. */
function MobileSection({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-2xl border border-[#C08FB8]/25 bg-[#1B092E]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-[52px] w-full items-center gap-3 rounded-2xl px-4 text-left text-[16px] font-semibold text-[#F7EAF2] ${FOCUS}`}
      >
        <Icon className="h-5 w-5 text-[#DEA5E1]" strokeWidth={1.7} aria-hidden />
        <span className="flex-1">{title}</span>
        <ChevronDown className={`h-4 w-4 text-[#C08FB8] transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div id={id} hidden={!open} className={`${open ? 'block' : 'hidden'} border-t border-[#F7EAF2]/10 px-2 py-2`}>
        {children}
      </div>
    </div>
  );
}

/* ───────────────────────── Header ───────────────────────── */

export default function Header() {
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated' && !!session?.user;

  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [universes, setUniverses] = useState<UniverseState[] | null>(null);

  const navRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const accountBtnRef = useRef<HTMLButtonElement>(null);
  const panelIds = { univers: useId(), features: useId(), how: useId(), about: useId(), account: useId() };

  /* ── États du compte ── */
  useEffect(() => {
    if (!isLoggedIn) {
      setUniverses(null);
      return;
    }
    fetch('/api/universes', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUniverses(data?.universes ?? []))
      .catch(() => setUniverses([]));
  }, [isLoggedIn]);

  const stateOf = (id: UniverseId) => universes?.find((u) => u.id === id);
  const isMember = (id: UniverseId) => {
    const s = stateOf(id);
    return Boolean(s && (s.member || s.status === 'paused'));
  };
  const womenMember = isMember('women');
  const fortyMember = isMember('40plus');
  const canJoinForty = !fortyMember && Boolean(stateOf('40plus')?.eligibility?.eligible) && stateOf('40plus')?.status !== 'suspended';

  /** Univers de la page consultée (sert à la navigation, pas au compte). */
  const pageUniverse = pageUniverseOf(pathname);

  /**
   * Univers actif du compte : l'espace membre ouvert, sinon le dernier
   * espace utilisé sur cet appareil, sinon Women. Ne suit pas les pages
   * publiques consultées.
   */
  const space = memberSpaceOf(pathname);
  const [storedUniverse, setStoredUniverse] = useState<UniverseId | null>(null);
  useEffect(() => {
    setStoredUniverse(readStoredUniverse());
  }, []);
  useEffect(() => {
    if (space && universes && isMember(space)) {
      storeUniverse(space);
      setStoredUniverse(space);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [space, universes]);
  const pick = (id: UniverseId | null) => (id && isMember(id) ? id : null);
  const activeUniverse: UniverseId | null =
    pick(space) ?? pick(storedUniverse) ?? (womenMember ? 'women' : fortyMember ? '40plus' : null);

  /** Bouton contextuel. 40+ : l'espace membre, tant que la découverte n'est pas ouverte. */
  const primaryAction =
    activeUniverse === '40plus'
      ? { href: '/40plus/app', label: 'Mon espace 40+' }
      : activeUniverse === 'women'
        ? { href: '/explorer', label: 'Explorer' }
        : { href: '/inscription', label: 'Compléter mon profil' };

  /* ── Effets ── */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      setShowTop(window.scrollY > 700);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Ferme tout à chaque navigation.
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setAccountOpen(false);
  }, [pathname]);

  const closeAll = useCallback(() => {
    setOpenMenu(null);
    setAccountOpen(false);
    setMobileOpen(false);
  }, []);

  // Menus desktop : clic extérieur, Échap (focus rendu au bouton).
  useEffect(() => {
    if (!openMenu && !accountOpen) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (openMenu && navRef.current && !navRef.current.contains(target)) setOpenMenu(null);
      if (accountOpen && accountRef.current && !accountRef.current.contains(target)) setAccountOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (openMenu) {
        triggerRefs.current[openMenu]?.focus();
        setOpenMenu(null);
      }
      if (accountOpen) {
        accountBtnRef.current?.focus();
        setAccountOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu, accountOpen]);

  // Menu mobile : verrouille le défilement, Échap ferme.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  // Notifications (activité Women) : chargement + rafraîchissement toutes les 30 s.
  useEffect(() => {
    if (!isLoggedIn || !womenMember) return;
    const load = async () => {
      try {
        const res = await fetch('/api/notifications', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        setNotifCount(data.total || 0);
      } catch {
        // silencieux : le header ne doit jamais casser
      }
    };
    load();
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, [isLoggedIn, womenMember]);

  // Temps réel Pusher : nouveau match / nouveau message (Women).
  useEffect(() => {
    if (!isLoggedIn || !womenMember) return;
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      try {
        const { getPusherClient } = await import('@/lib/pusher-client');
        if (cancelled) return;
        const client = getPusherClient();
        const channelName = `private-user-${userId}`;
        const channel = client.subscribe(channelName);
        const bump = () => setNotifCount((n) => n + 1);
        channel.bind('new-match', bump);
        channel.bind('new-message', bump);
        cleanup = () => {
          channel.unbind('new-match', bump);
          channel.unbind('new-message', bump);
          client.unsubscribe(channelName);
        };
      } catch {
        // Pusher non configuré
      }
    })();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isLoggedIn, womenMember, session?.user]);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    closeAll();
    router.push('/');
  };

  const toggleMenu = (id: MenuId) => {
    setAccountOpen(false);
    setOpenMenu((current) => (current === id ? null : id));
  };

  const userName = session?.user?.name || 'Mon compte';
  const userImage = session?.user?.image || '';

  /** Changement volontaire d'univers depuis le menu du compte. */
  const switchTo = (id: UniverseId) => {
    storeUniverse(id);
    setStoredUniverse(id);
    closeAll();
  };

  /* ── Contenu partagé du menu du compte (desktop + mobile) ── */
  const cardCount = (womenMember ? 1 : 0) + (fortyMember || canJoinForty ? 1 : 0);
  const universeCards = (
    <div className="space-y-2.5">
      {womenMember && (
        <UniverseCard id="women" mode={activeUniverse === 'women' ? 'active' : 'open'} href="/mon-compte" onNavigate={() => switchTo('women')} />
      )}
      {fortyMember && (
        <UniverseCard id="40plus" mode={activeUniverse === '40plus' ? 'active' : 'open'} href="/40plus/app" onNavigate={() => switchTo('40plus')} />
      )}
      {canJoinForty && <UniverseCard id="40plus" mode="join" href="/40plus/inscription" onNavigate={closeAll} />}
      {cardCount > 1 && (
        <p className="px-1 text-[13px] leading-snug text-[#F7EAF2]/75">Profils, photos et conversations restent séparés d’un univers à l’autre.</p>
      )}
    </div>
  );

  /** Version compacte pour le menu mobile (évite de répéter les cartes de « Nos univers »). */
  const pill = (id: UniverseId, mode: 'active' | 'open' | 'join', href: string) => {
    const women = id === 'women';
    const tone = women ? 'border-[#DEA5E1]' : 'border-[#E8BF90]';
    const text = women ? 'text-[#DEA5E1]' : 'text-[#E8BF90]';
    const label = mode === 'join' ? 'Rejoindre' : women ? 'Espace Women' : 'Espace 40+';
    if (mode === 'active') {
      return (
        <div aria-current="true" className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border ${tone} ${women ? 'bg-[#DEA5E1]/10' : 'bg-[#E8BF90]/10'} px-3`}>
          <em className={`${brandSerif.className} text-[20px] font-semibold ${text}`}>{women ? 'Women' : '40+'}</em>
          <span className={`flex items-center gap-1 text-[13px] font-semibold ${text}`}>
            <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden /> Actif
          </span>
        </div>
      );
    }
    return (
      <Link
        href={href}
        onClick={() => (mode === 'join' ? closeAll() : switchTo(id))}
        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-[#C08FB8]/35 px-3 ${FOCUS}`}
      >
        <span className={`text-[14px] font-semibold ${text}`}>{label}{mode === 'join' && ' 40+'}</span>
        <ArrowRight className={`h-4 w-4 ${text}`} aria-hidden />
      </Link>
    );
  };
  const mobileSwitch = (
    <div className="space-y-2">
      <div className={`grid gap-2 ${cardCount > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {womenMember && pill('women', activeUniverse === 'women' ? 'active' : 'open', '/mon-compte')}
        {fortyMember && pill('40plus', activeUniverse === '40plus' ? 'active' : 'open', '/40plus/app')}
        {canJoinForty && pill('40plus', 'join', '/40plus/inscription')}
      </div>
      {cardCount > 1 && <p className="px-1 text-[13px] text-[#F7EAF2]/75">Profils, photos et conversations restent séparés.</p>}
    </div>
  );

  const settingsHref = activeUniverse === '40plus' || (!womenMember && fortyMember) ? '/40plus/app/parametres' : '/mon-compte?tab=securite';

  const avatar = (size: string) =>
    userImage ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={userImage} alt="" className={`${size} rounded-full object-cover ring-2 ring-[#DEA5E1]/60`} />
    ) : (
      <span className={`${size} flex items-center justify-center rounded-full bg-[#C08FB8] font-semibold text-[#160C2A]`}>
        {userName.charAt(0).toUpperCase()}
      </span>
    );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b [font-variant-numeric:lining-nums] border-[#C08FB8]/25 bg-[linear-gradient(90deg,#321740_0%,#482451_50%,#321740_100%)] transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_10px_40px_-18px_rgba(22,12,42,0.95)]' : ''
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1536px] items-center gap-4 px-4 sm:px-6 lg:h-[84px] lg:px-10 2xl:px-[72px]">
          {/* Marque */}
          <Link href="/" aria-label="SferaLuna — accueil" className={`group flex shrink-0 items-center gap-3 rounded-xl ${FOCUS}`}>
            <span className="relative flex h-12 w-12 items-center justify-center lg:h-[62px] lg:w-[62px]">
              <span className="absolute inset-1 rounded-full bg-[#DEA5E1]/30 blur-lg transition group-hover:bg-[#DEA5E1]/45" aria-hidden />
              {/* Symbole officiel, légèrement agrandi dans son cercle. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-sferaluna.png" alt="" className="relative h-12 w-12 scale-[1.18] rounded-full object-cover lg:h-[62px] lg:w-[62px]" />
            </span>
            <span className="leading-none">
              <span className="block text-[21px] font-semibold tracking-tight text-[#F7EAF2] lg:text-[25px]">SferaLuna</span>
              <span className="mt-1.5 hidden text-[12.5px] text-[#DEA5E1] min-[1400px]:block">Chaque rencontre a son univers.</span>
            </span>
          </Link>

          <span className="hidden h-10 w-px bg-[#F7EAF2]/15 xl:block" aria-hidden />

          {/* Navigation desktop */}
          <div
            ref={navRef}
            className="relative mx-auto hidden xl:block"
            onBlur={(e) => {
              if (openMenu && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenMenu(null);
            }}
          >
            <nav aria-label="Navigation principale">
              <ul className="flex items-center gap-8 2xl:gap-10">
                {MENUS.map((menu) => {
                  const open = openMenu === menu.id;
                  const current = menu.match(pathname);
                  return (
                    <li key={menu.id} className={menu.id === 'univers' ? 'static' : 'relative'}>
                      <button
                        ref={(el) => {
                          triggerRefs.current[menu.id] = el;
                        }}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelIds[menu.id]}
                        onClick={() => toggleMenu(menu.id)}
                        className={`relative flex h-11 items-center gap-1.5 whitespace-nowrap rounded-lg text-[16px] font-medium transition ${FOCUS} ${
                          open ? 'text-[#E8BF90]' : 'text-[#F7EAF2] hover:text-white'
                        }`}
                      >
                        {menu.label}
                        <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden />
                        {(open || current) && (
                          <span
                            className={`absolute -bottom-[9px] left-0 right-5 h-[3px] rounded-full ${open ? 'bg-[#E8BF90]' : 'bg-[#E8BF90]/60'}`}
                            aria-hidden
                          />
                        )}
                        {current && <span className="sr-only">(rubrique actuelle)</span>}
                      </button>

                      {/* Menus courts : sous leur bouton */}
                      <AnimatePresence>
                        {open && menu.id !== 'univers' && (
                          <motion.div
                            id={panelIds[menu.id]}
                            initial={{ opacity: 0, y: -6, x: '-50%' }}
                            animate={{ opacity: 1, y: 0, x: '-50%' }}
                            exit={{ opacity: 0, y: -6, x: '-50%' }}
                            transition={{ duration: 0.16 }}
                            className={`${PANEL} absolute left-1/2 top-[calc(100%+20px)] z-10 p-2 ${menu.id === 'about' ? 'w-64' : 'w-[380px]'}`}
                          >
                            {menu.id === 'features' &&
                              contextual(FEATURE_LINKS, pageUniverse).map((r) => (
                                <DropdownRow key={r.key} link={r.link} tone={r.tone} current={r.current} onNavigate={closeAll} />
                              ))}
                            {menu.id === 'how' &&
                              contextual(HOW_LINKS, pageUniverse).map((r) => (
                                <DropdownRow key={r.key} link={r.link} tone={r.tone} current={r.current} onNavigate={closeAll} />
                              ))}
                            {menu.id === 'about' && ABOUT_LINKS.map((l) => <DropdownRow key={l.href} link={l} onNavigate={closeAll} />)}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    {/* Mega menu « Nos univers » : juste après son bouton dans l'ordre du clavier */}
                    <AnimatePresence>
                      {open && menu.id === 'univers' && (
                        <motion.div
                          id={panelIds.univers}
                          initial={{ opacity: 0, y: -8, x: '-50%' }}
                          animate={{ opacity: 1, y: 0, x: '-50%' }}
                          exit={{ opacity: 0, y: -8, x: '-50%' }}
                          transition={{ duration: 0.18 }}
                          className={`${PANEL} absolute left-1/2 top-[calc(100%+20px)] z-10 w-[min(1040px,calc(100vw-48px))] p-5`}
                        >
                          <div className="grid grid-cols-2 gap-4">
                            {(['women', '40plus'] as UniverseId[]).map((id) => {
                              const women = id === 'women';
                              const Icon = women ? Heart : UsersRound;
                              const here = pageUniverse === id;
                              return (
                                <section
                                  key={id}
                                  aria-labelledby={`mega-${id}`}
                                  className={`relative overflow-hidden rounded-[18px] border bg-[linear-gradient(160deg,#321740_0%,#1B092E_100%)] p-5 pb-12 ${
                                    women
                                      ? here
                                        ? 'border-[#DEA5E1] ring-1 ring-[#DEA5E1]/60'
                                        : 'border-[#DEA5E1]/30'
                                      : here
                                        ? 'border-[#E8BF90] ring-1 ring-[#E8BF90]/60'
                                        : 'border-[#E8BF90]/30'
                                  }`}
                                >
                                  <div className="flex items-center gap-4">
                                    <span
                                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${women ? 'bg-[#DEA5E1]/15' : 'bg-[#E8BF90]/15'}`}
                                    >
                                      <Icon className={`h-7 w-7 ${women ? 'text-[#DEA5E1]' : 'text-[#E8BF90]'}`} strokeWidth={1.6} aria-hidden />
                                    </span>
                                    <div>
                                      <h2 id={`mega-${id}`}>
                                        <UniverseName id={id} className="text-[28px] leading-none text-[#F7EAF2]" />
                                      </h2>
                                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] text-[#F7EAF2]/85">
                                        {women ? 'Rencontres entre femmes · 18+' : 'Tous genres et orientations · 40+'}
                                        {here && <HereBadge tone={id} />}
                                      </p>
                                    </div>
                                  </div>
                                  <ul className="relative z-[1] mt-4 divide-y divide-[#F7EAF2]/10">
                                    {(women ? WOMEN_LINKS : FORTY_LINKS).map((l) => (
                                      <li key={l.href}>
                                        <MenuRow link={l} tone={id} onNavigate={closeAll} />
                                      </li>
                                    ))}
                                  </ul>
                                  <ul
                                    aria-label={`Autres pages SferaLuna ${women ? 'Women' : '40+'}`}
                                    className="relative z-[1] mt-3 flex flex-wrap gap-x-0.5 gap-y-1 border-t border-[#F7EAF2]/10 pt-3"
                                  >
                                    {(women ? WOMEN_MORE : FORTY_MORE).map((l) => (
                                      <li key={l.href}>
                                        <Link
                                          href={l.href}
                                          onClick={closeAll}
                                          className={`inline-flex min-h-9 items-center rounded-lg px-2 text-[14.5px] font-medium text-[#F7EAF2]/90 underline-offset-4 hover:bg-[#F7EAF2]/[0.06] hover:text-white hover:underline ${FOCUS}`}
                                        >
                                          {l.label}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                  {/* Décor discret */}
                                  {women ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src="/SferaLuna_Footer_Kit_2026/decorations/flower-branch.svg"
                                      alt=""
                                      aria-hidden
                                      className="pointer-events-none absolute -bottom-2 -right-6 w-48 opacity-50"
                                    />
                                  ) : (
                                    <svg
                                      aria-hidden="true"
                                      viewBox="0 0 220 70"
                                      className="pointer-events-none absolute bottom-0 right-0 w-56 opacity-80"
                                    >
                                      <defs>
                                        <radialGradient id="mega-moon" cx="0.4" cy="0.35" r="0.7">
                                          <stop offset="0" stopColor="#F7EAF2" />
                                          <stop offset="1" stopColor="#E8BF90" />
                                        </radialGradient>
                                      </defs>
                                      <circle cx="158" cy="52" r="30" fill="url(#mega-moon)" opacity="0.75" />
                                      <path d="M0 62 Q60 40 120 56 T220 50 V70 H0Z" fill="#321740" />
                                    </svg>
                                  )}
                                </section>
                              );
                            })}
                          </div>
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F7EAF2]/10 px-1 pt-4">
                            <p className="flex items-center gap-2.5 text-[14.5px] text-[#F7EAF2]/85">
                              <Layers className="h-5 w-5 text-[#C08FB8]" strokeWidth={1.7} aria-hidden />
                              Un seul compte, deux univers. Profils, photos et conversations restent séparés.
                            </p>
                            <Link href="/comment-ca-marche" onClick={closeAll} className={`rounded text-[14.5px] font-semibold text-[#E8BF90] hover:underline ${FOCUS}`}>
                              Comment ça marche →
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </nav>

          </div>

          <span className="hidden h-10 w-px bg-[#F7EAF2]/15 xl:block" aria-hidden />

          {/* Actions */}
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:ml-0">
            {status === 'loading' ? (
              <span className="h-11 w-32 animate-pulse rounded-full bg-[#F7EAF2]/5" />
            ) : isLoggedIn ? (
              <>
                {womenMember && (
                  <Link
                    href="/mon-compte?tab=connexions"
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full border border-[#C08FB8]/40 text-[#F7EAF2] transition hover:border-[#C08FB8] ${FOCUS}`}
                    aria-label={`Notifications Women${notifCount ? ` : ${notifCount} nouvelle${notifCount > 1 ? 's' : ''}` : ''}`}
                  >
                    <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} aria-hidden />
                    {notifCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#DEA5E1] px-1 text-[10px] font-bold text-[#160C2A] ring-2 ring-[#321740]">
                        {notifCount > 9 ? '9+' : notifCount}
                      </span>
                    )}
                  </Link>
                )}

                <Link
                  href={primaryAction.href}
                  className={`hidden h-11 items-center gap-2 whitespace-nowrap rounded-full bg-[#E8BF90] px-5 text-[15px] font-semibold text-[#160C2A] shadow-[0_8px_24px_-12px_rgba(232,191,144,0.9)] transition hover:brightness-105 sm:inline-flex ${FOCUS}`}
                >
                  <Compass className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden />
                  {primaryAction.label}
                </Link>

                <div
                  ref={accountRef}
                  className="relative hidden xl:block"
                  onBlur={(e) => {
                    if (accountOpen && !e.currentTarget.contains(e.relatedTarget as Node | null)) setAccountOpen(false);
                  }}
                >
                  <button
                    ref={accountBtnRef}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setAccountOpen((v) => !v);
                    }}
                    aria-expanded={accountOpen}
                    aria-controls={panelIds.account}
                    aria-label="Menu du compte"
                    className={`flex h-12 items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 transition ${FOCUS} ${
                      accountOpen ? 'border-[#E8BF90] bg-[#F7EAF2]/[0.06]' : 'border-[#C08FB8]/40 hover:border-[#C08FB8]'
                    }`}
                  >
                    {avatar('h-10 w-10 text-sm')}
                    <ChevronDown className={`h-4 w-4 text-[#F7EAF2]/75 transition-transform ${accountOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        id={panelIds.account}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className={`${PANEL} absolute right-0 top-[calc(100%+14px)] w-[380px] p-4`}
                      >
                        <div className="flex items-center gap-3 px-1 pb-4">
                          {avatar('h-14 w-14 text-lg')}
                          <div className="min-w-0">
                            <p className={`${brandSerif.className} truncate text-[26px] font-semibold leading-tight`}>Mon compte</p>
                            <p className="truncate text-[14px] text-[#DEA5E1]">
                              {cardCount > 1 ? 'Choisissez votre espace' : userName}
                            </p>
                          </div>
                        </div>
                        {universeCards}
                        <div className="mt-3 border-t border-[#F7EAF2]/10 pt-2">
                          <Link href={settingsHref} onClick={closeAll} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] hover:bg-[#F7EAF2]/[0.06] ${FOCUS}`}>
                            <Settings className="h-[18px] w-[18px] text-[#C08FB8]" strokeWidth={1.7} aria-hidden /> Paramètres du compte
                          </Link>
                          <button
                            type="button"
                            onClick={handleLogout}
                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-[#DEA5E1] hover:bg-[#F7EAF2]/[0.06] ${FOCUS}`}
                          >
                            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden /> Se déconnecter
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/auth?mode=login"
                  className={`hidden h-11 items-center whitespace-nowrap rounded-full border border-[#E8BF90] px-5 text-[15px] font-medium text-[#F7EAF2] transition hover:bg-[#F7EAF2]/[0.06] lg:inline-flex ${FOCUS}`}
                >
                  Connexion
                </Link>
                <Link
                  href="/auth?mode=register"
                  className={`hidden h-11 items-center whitespace-nowrap rounded-full bg-[#E8BF90] px-5 text-[15px] font-semibold text-[#160C2A] shadow-[0_8px_24px_-12px_rgba(232,191,144,0.9)] transition hover:brightness-105 sm:inline-flex ${FOCUS}`}
                >
                  Inscription
                </Link>
              </>
            )}

            {/* Menu tablette et téléphone */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#C08FB8]/45 text-[#F7EAF2] xl:hidden ${FOCUS}`}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
              aria-controls="menu-mobile"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {/* Menu tablette et téléphone */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[#160C2A]/70 backdrop-blur-sm xl:hidden"
              aria-hidden
            />
            <motion.div
              key="panel"
              id="menu-mobile"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-3 top-[72px] z-50 mx-auto [font-variant-numeric:lining-nums] max-h-[calc(100dvh-88px)] max-w-xl overflow-y-auto rounded-3xl border border-[#C08FB8]/30 bg-[#160C2A] p-3 text-[#F7EAF2] shadow-2xl shadow-black/60 lg:top-[92px] xl:hidden"
            >
              <nav aria-label="Navigation mobile" className="space-y-2.5">
                {isLoggedIn && (
                  <div className="rounded-2xl border border-[#C08FB8]/25 bg-[#321740]/60 p-3">
                    <div className="mb-3 flex items-center gap-3">
                      {avatar('h-11 w-11 text-base')}
                      <div className="min-w-0">
                        <p className="truncate text-[16px] font-semibold">{userName}</p>
                        {activeUniverse && (
                          <p className="text-[13.5px] text-[#F7EAF2]/80">
                            Univers actif : <UniverseName id={activeUniverse} className="text-[15px]" />
                          </p>
                        )}
                      </div>
                    </div>
                    {mobileSwitch}
                    <Link
                      href={primaryAction.href}
                      onClick={closeAll}
                      className={`mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-[#E8BF90] text-[15px] font-semibold text-[#160C2A] ${FOCUS}`}
                    >
                      <Compass className="h-[18px] w-[18px]" aria-hidden /> {primaryAction.label}
                    </Link>
                  </div>
                )}

                {/* Accès rapide aux deux univers */}
                <div className="rounded-2xl border border-[#C08FB8]/25 bg-[#1B092E] p-2">
                  <p className="flex items-center gap-3 px-2 pb-2 pt-1 text-[16px] font-semibold">
                    <UsersRound className="h-5 w-5 text-[#E8BF90]" strokeWidth={1.7} aria-hidden /> Nos univers
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(['women', '40plus'] as UniverseId[]).map((id) => {
                      const women = id === 'women';
                      const Icon = women ? Heart : UsersRound;
                      return (
                        <Link
                          key={id}
                          href={women ? '/women' : '/40plus'}
                          onClick={closeAll}
                          className={`flex items-center gap-3 rounded-2xl border px-3 py-3 ${FOCUS} ${
                            women ? 'border-[#DEA5E1]/45 bg-[#482451]/40' : 'border-[#E8BF90]/55 bg-[#321740]/60'
                          }`}
                        >
                          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${women ? 'bg-[#DEA5E1]/15' : 'bg-[#E8BF90]/15'}`}>
                            <Icon className={`h-6 w-6 ${women ? 'text-[#DEA5E1]' : 'text-[#E8BF90]'}`} strokeWidth={1.6} aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <UniverseName id={id} className="block text-[20px] leading-tight" />
                            <span className="block text-[13.5px] text-[#F7EAF2]/80">
                              {women ? 'Rencontres entre femmes · 18+' : 'Tous genres et orientations · 40+'}
                            </span>
                            {pageUniverse === id && <HereBadge tone={id} />}
                          </span>
                          <ArrowRight className={`h-5 w-5 shrink-0 ${women ? 'text-[#DEA5E1]' : 'text-[#E8BF90]'}`} aria-hidden />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <MobileSection icon={Layers} title="Pages des univers">
                  {(['women', '40plus'] as UniverseId[]).map((id) => (
                    <div key={id} className="px-1 pb-2 pt-1">
                      <p className="flex flex-wrap items-center gap-2 px-2 pb-1 pt-1">
                        <UniverseName id={id} className="text-[18px] text-[#F7EAF2]" />
                        {pageUniverse === id && <HereBadge tone={id} />}
                      </p>
                      <ul className="grid grid-cols-2 gap-x-1">
                        {[...(id === 'women' ? WOMEN_LINKS : FORTY_LINKS), ...(id === 'women' ? WOMEN_MORE : FORTY_MORE)].map((l) => (
                          <li key={l.href}>
                            <Link
                              href={l.href}
                              onClick={closeAll}
                              className={`flex min-h-11 items-center gap-2 rounded-lg px-2 text-[14.5px] text-[#F7EAF2]/90 hover:bg-[#F7EAF2]/[0.06] ${FOCUS}`}
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[id]}`} aria-hidden />
                              {l.label.replace(/^Découvrir (Women|40\+)$/, 'Accueil')}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </MobileSection>
                <MobileSection icon={Sparkles} title="Fonctionnalités">
                  {contextual(FEATURE_LINKS, pageUniverse).map((r) => (
                    <DropdownRow key={r.key} link={r.link} tone={r.tone} current={r.current} onNavigate={closeAll} />
                  ))}
                </MobileSection>
                <MobileSection icon={MessagesSquare} title="Comment ça marche">
                  {contextual(HOW_LINKS, pageUniverse).map((r) => (
                    <DropdownRow key={r.key} link={r.link} tone={r.tone} current={r.current} onNavigate={closeAll} />
                  ))}
                </MobileSection>
                <MobileSection icon={Info} title="À propos">
                  {ABOUT_LINKS.map((l) => (
                    <DropdownRow key={l.href} link={l} onNavigate={closeAll} />
                  ))}
                </MobileSection>

                <div className="space-y-2 pt-1">
                  {isLoggedIn ? (
                    <>
                      <Link href={settingsHref} onClick={closeAll} className={`flex h-12 items-center gap-3 rounded-xl px-4 text-[15px] ${FOCUS}`}>
                        <Settings className="h-5 w-5 text-[#C08FB8]" strokeWidth={1.7} aria-hidden /> Paramètres du compte
                      </Link>
                      <button type="button" onClick={handleLogout} className={`flex h-12 w-full items-center gap-3 rounded-xl px-4 text-left text-[15px] text-[#DEA5E1] ${FOCUS}`}>
                        <LogOut className="h-5 w-5" strokeWidth={1.7} aria-hidden /> Se déconnecter
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth?mode=register"
                        onClick={closeAll}
                        className={`flex h-12 items-center justify-center gap-2 rounded-full bg-[#E8BF90] text-[15px] font-semibold text-[#160C2A] ${FOCUS}`}
                      >
                        <UserPlus className="h-[18px] w-[18px]" aria-hidden /> Inscription
                      </Link>
                      <Link
                        href="/auth?mode=login"
                        onClick={closeAll}
                        className={`flex h-12 items-center justify-center rounded-full border border-[#E8BF90] text-[15px] font-medium ${FOCUS}`}
                      >
                        Connexion
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Remonter en haut */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#C08FB8]/40 bg-[#1B092E]/90 text-[#F7EAF2] shadow-lg shadow-black/40 backdrop-blur-xl transition hover:border-[#C08FB8] ${FOCUS}`}
            aria-label="Remonter en haut"
          >
            <ArrowUp className="h-4 w-4" aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
