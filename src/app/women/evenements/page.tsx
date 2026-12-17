// src/app/women/evenements/page.tsx

"use client";

/**
 * Événements Luna (LunaGather) — maquette « Événements Luna » (déc. 2026).
 *
 * - Page publique : héros, « Pourquoi participer », « Comment ça marche »,
 *   bannière. Une visiteuse non connectée voit une carte de connexion à la
 *   place de la liste.
 * - Membre connectée : vrais événements (GET /api/events), chiffres réels
 *   (affichés s'ils ne sont pas à zéro), filtres, inscription / désinscription
 *   (POST /api/events/[id]). Inscription réservée aux formules Essentiel,
 *   Premium et Elite (canRegister) ; sinon, lien vers les tarifs.
 * - Aucun événement : carte illustrée « Aucun événement pour le moment ».
 * Images : public/SferaLuna_Fonctionnalites_Assets_Individuels/women-evenements/.
 */

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Flower2,
  Heart,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";

import Header from "@/components/Header";
import { Avatar, AvatarPile, capitalize } from "@/components/app/kit";
import { SceneArt, type SceneVariant } from "@/components/site/art";
import { brandSerif } from "@/components/site/serif";

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-evenements";
const WRAP = "relative mx-auto w-full max-w-[1240px] px-5 sm:px-8";
const FOCUS_DARK =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BF90] focus-visible:ring-offset-2 focus-visible:ring-offset-[#321740]";
const FOCUS_LIGHT =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#482451] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7EAF2]";
const BTN_GOLD = `inline-flex items-center justify-center gap-2 rounded-full bg-[#E8BF90] px-5 font-semibold text-[#160C2A] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_DARK}`;
const BTN_LINE = `inline-flex items-center justify-center gap-2 rounded-full border border-[#F7EAF2]/45 px-5 font-medium text-[#F7EAF2] transition hover:border-[#F7EAF2] hover:bg-[#F7EAF2]/[0.07] disabled:opacity-60 ${FOCUS_DARK}`;

interface Person {
  _id: string;
  pseudonyme: string;
  image?: string;
}

interface LunaEvent {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  isOnline: boolean;
  maxAttendees: number;
  category: string;
  emoji: string;
  coverEmoji?: string;
  createdAt?: string;
  attendeeCount: number;
  attendeePreview?: Person[];
  organizer?: { pseudonyme: string; image?: string; identityVerified?: boolean; isTeam?: boolean } | null;
  isRegistered: boolean;
  isPast: boolean;
  isFull: boolean;
}

interface Stats {
  participantsPast: number;
  eventsThisYear: number;
  upcoming: number;
}

type Filter = "all" | "online" | "presentiel" | "upcoming" | "past" | "mine";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const SCENES: SceneVariant[] = ["night", "rooftop", "hills", "river", "dusk"];

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Users, title: "Des rencontres authentiques", text: "Échangez dans une ambiance chaleureuse et respectueuse." },
  { icon: Sparkles, title: "Des centres d’intérêt partagés", text: "Des sorties, ateliers et activités autour de vos passions." },
  { icon: Flower2, title: "Des expériences variées", text: "Culture, bien-être, nature, créativité, convivialité…" },
  { icon: ShieldCheck, title: "Un cadre bienveillant et sécurisé", text: "Des événements modérés pour des échanges de qualité." },
];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Search, title: "Découvrez", text: "Consultez les événements proposés sur LunaGather." },
  { icon: CalendarDays, title: "Inscrivez-vous", text: "Choisissez l’événement qui vous donne envie et réservez votre place (si disponible)." },
  { icon: Users, title: "Participez", text: "Vivez un moment convivial et faites de belles rencontres, en ligne ou en présentiel." },
];

function eventDate(date: string) {
  const d = new Date(date);
  return {
    day: capitalize(d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", year: "numeric" })),
    time: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", "h"),
  };
}

/** Grande carte prune illustrée (état vide, invitation à se connecter). */
function IllustratedCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="relative isolate overflow-hidden rounded-[24px] bg-[#321740] shadow-[0_22px_50px_-28px_rgba(22,12,42,0.8)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${IMG}/carte-vide.webp`} alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_60%]" />
      <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-9 text-center sm:min-h-[240px]">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DEA5E1]/30 ring-1 ring-[#DEA5E1]/50">
          <Icon className="h-8 w-8 text-[#F7EAF2]" strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="mt-4 text-[22px] font-bold text-[#F7EAF2] sm:text-[24px]">{title}</h3>
        <div className="mt-2 max-w-[560px] text-[15px] leading-relaxed text-[#F7EAF2]/85">{children}</div>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition ${FOCUS_LIGHT} ${
        active ? "border-[#482451] bg-[#482451] text-[#F7EAF2]" : "border-[#C08FB8]/60 bg-white/60 text-[#321740] hover:border-[#482451]"
      }`}
    >
      {children}
    </button>
  );
}

function EventCard({
  event,
  index,
  open,
  canRegister,
  onToggleOpen,
  onRegister,
  pending,
}: {
  event: LunaEvent;
  index: number;
  open: boolean;
  canRegister: boolean;
  onToggleOpen: () => void;
  onRegister: () => void;
  pending: boolean;
}) {
  const { day, time } = eventDate(event.date);
  const placesLeft = Math.max(0, event.maxAttendees - event.attendeeCount);
  const isNew = event.createdAt ? Date.now() - new Date(event.createdAt).getTime() < WEEK && !event.isPast : false;
  const preview = event.attendeePreview ?? [];
  const extra = Math.max(0, event.attendeeCount - preview.length);

  return (
    <article
      id={event._id}
      aria-labelledby={`evt-${event._id}`}
      className={`scroll-mt-28 overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#482451_0%,#321740_100%)] text-[#F7EAF2] shadow-[0_18px_40px_-26px_rgba(22,12,42,0.8)] ${
        event.isPast ? "opacity-85" : ""
      }`}
    >
      <div className="grid gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)_236px]">
        <div className="relative h-44 overflow-hidden rounded-2xl md:h-full md:min-h-[180px]">
          <SceneArt variant={SCENES[index % SCENES.length]} seed={index + 3} className="absolute inset-0" />
          <span className="absolute inset-0 flex items-center justify-center text-6xl drop-shadow-[0_6px_20px_rgba(0,0,0,0.45)]" aria-hidden>
            {event.coverEmoji || event.emoji}
          </span>
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#160C2A]/70 px-3 py-1 text-[13px] font-medium">
            {event.isOnline ? <Wifi className="h-4 w-4 text-[#E8BF90]" aria-hidden /> : <MapPin className="h-4 w-4 text-[#E8BF90]" aria-hidden />}
            {event.isOnline ? "En ligne" : "Présentiel"}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {isNew && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#DEA5E1] px-2 py-0.5 text-xs font-semibold text-[#321740]">
                <Sparkles className="h-3 w-3" aria-hidden /> Nouveau
              </span>
            )}
            {event.isPast && <span className="rounded-md bg-[#F7EAF2]/15 px-2 py-0.5 text-xs font-semibold">Terminé</span>}
          </div>
          <h3 id={`evt-${event._id}`} className={`${brandSerif.className} mt-1.5 text-[26px] font-semibold leading-tight`}>
            {event.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[14px] text-[#F7EAF2]/85">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-[#E8BF90]" aria-hidden /> {day} à {time}
            </span>
            <span className="flex items-center gap-1.5">
              {event.isOnline ? <Wifi className="h-4 w-4 text-[#E8BF90]" aria-hidden /> : <MapPin className="h-4 w-4 text-[#E8BF90]" aria-hidden />}
              {event.location}
            </span>
          </div>
          {event.organizer && (
            <p className="mt-3 flex items-center gap-2 text-[14px] text-[#F7EAF2]/90">
              <Avatar src={event.organizer.isTeam ? "/logo-sferaluna.png" : event.organizer.image} name={event.organizer.pseudonyme} size={32} />
              Organisé par {event.organizer.pseudonyme}
              {event.organizer.identityVerified && <BadgeCheck className="h-4 w-4 text-[#DEA5E1]" aria-label="Vérifiée" />}
            </p>
          )}
          <p className={`mt-3 text-[14px] leading-relaxed text-[#F7EAF2]/80 ${open ? "" : "line-clamp-2"}`}>{event.description}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C08FB8]/40 px-3 py-1">
              <Tag className="h-3.5 w-3.5 text-[#DEA5E1]" aria-hidden /> {capitalize(event.category)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C08FB8]/40 px-3 py-1">
              <Users className="h-3.5 w-3.5 text-[#DEA5E1]" aria-hidden /> {event.maxAttendees} places
            </span>
          </div>
          {open && (
            <div className="mt-4 grid gap-2 rounded-2xl border border-[#C08FB8]/30 bg-[#160C2A]/25 p-4 text-[14px] text-[#F7EAF2]/85 sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#E8BF90]" aria-hidden /> {day}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#E8BF90]" aria-hidden /> {time}
              </p>
              <p className="flex items-center gap-2 sm:col-span-2">
                {event.isOnline ? <Wifi className="h-4 w-4 text-[#E8BF90]" aria-hidden /> : <MapPin className="h-4 w-4 text-[#E8BF90]" aria-hidden />}
                {event.location}
              </p>
              {event.isRegistered && !event.isPast && (
                <p className="flex items-center gap-2 sm:col-span-2">
                  <Check className="h-4 w-4 text-[#E8BF90]" aria-hidden /> Vous êtes inscrite. Les détails pratiques vous seront communiqués avant l’événement.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 md:col-span-2 lg:col-span-1 lg:items-end lg:text-right">
          <div className="flex items-center gap-3 lg:flex-col lg:items-end lg:gap-1.5">
            <AvatarPile people={preview} extra={extra} />
            <div>
              <p className="text-[14px] text-[#F7EAF2]/85">
                {event.attendeeCount} participante{event.attendeeCount > 1 ? "s" : ""}
              </p>
              {!event.isPast && (
                <p className={`text-[13px] font-semibold ${event.isFull ? "text-[#DEA5E1]" : "text-[#E8BF90]"}`}>
                  {event.isFull
                    ? "Complet"
                    : placesLeft <= 10
                      ? `Plus que ${placesLeft} place${placesLeft > 1 ? "s" : ""}`
                      : "Places disponibles"}
                </p>
              )}
            </div>
          </div>
          <div className="mt-auto grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {!event.isPast &&
              (event.isRegistered ? (
                <button type="button" onClick={onRegister} disabled={pending} className={`${BTN_LINE} h-11`}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <X className="h-4 w-4" aria-hidden />}
                  Inscrite · annuler
                </button>
              ) : canRegister ? (
                <button type="button" onClick={onRegister} disabled={pending || event.isFull} className={`${BTN_GOLD} h-11`}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <CalendarCheck className="h-4 w-4" aria-hidden />}
                  {event.isFull ? "Complet" : "Je participe"}
                  {!event.isFull && <ChevronRight className="h-4 w-4" aria-hidden />}
                </button>
              ) : (
                <Link href="/women/tarifs" className={`${BTN_GOLD} h-11 whitespace-nowrap px-4 text-[14.5px]`}>
                  <Lock className="h-4 w-4" aria-hidden />
                  Disponible dès Essentiel
                </Link>
              ))}
            <button type="button" onClick={onToggleOpen} aria-expanded={open} className={`${BTN_LINE} h-11 whitespace-nowrap`}>
              <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden />
              {open ? "Masquer les détails" : "Voir l’événement"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function StatTile({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-[#C08FB8]/40 bg-white/60 px-3 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-4">
      <span className="hidden h-10 w-10 sm:flex shrink-0 items-center justify-center rounded-xl bg-[#DEA5E1]/35">
        <Icon className="h-5 w-5 text-[#482451]" strokeWidth={1.8} aria-hidden />
      </span>
      <p className="leading-tight">
        <span className="block text-[22px] font-bold text-[#321740]">{value}</span>
        <span className="text-[12.5px] text-[#482451] sm:text-[13px]">{label}</span>
      </p>
    </div>
  );
}

function EventsContent() {
  const router = useRouter();
  const { status } = useSession();
  const [events, setEvents] = useState<LunaEvent[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [canRegister, setCanRegister] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [openId, setOpenId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      if (res.status === 401) {
        setEvents([]);
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error || "Impossible de charger les événements.");
        return;
      }
      setEvents(data.events ?? []);
      setStats(data.stats ?? null);
      setCanRegister(Boolean(data.canRegister));
    } catch {
      setError("Connexion au serveur impossible.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") load();
    if (status === "unauthenticated") setLoading(false);
  }, [status, load]);

  // Lien direct vers un événement (/women/evenements#id) : défilement une fois la liste chargée.
  useEffect(() => {
    if (loading || events.length === 0) return;
    const id = window.location.hash.slice(1);
    if (id && events.some((e) => e._id === id)) {
      setOpenId(id);
      setFilter(events.find((e) => e._id === id)?.isPast ? "past" : "upcoming");
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    }
  }, [loading, events]);

  const toggle = async (event: LunaEvent) => {
    setTogglingId(event._id);
    setError("");
    try {
      const res = await fetch(`/api/events/${event._id}`, { method: "POST" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(data?.error || "Action impossible pour le moment.");
        if (data?.code === "EVENTS_PLAN_REQUIRED") setCanRegister(false);
        return;
      }
      setEvents((prev) =>
        prev.map((e) =>
          e._id === event._id
            ? { ...e, isRegistered: !!data.registered, attendeeCount: data.attendeeCount, isFull: data.attendeeCount >= e.maxAttendees }
            : e
        )
      );
    } catch {
      setError("Connexion au serveur impossible.");
    } finally {
      setTogglingId(null);
    }
  };

  const counts = useMemo(
    () => ({
      all: events.length,
      online: events.filter((e) => e.isOnline).length,
      presentiel: events.filter((e) => !e.isOnline).length,
      upcoming: events.filter((e) => !e.isPast).length,
      past: events.filter((e) => e.isPast).length,
      mine: events.filter((e) => e.isRegistered && !e.isPast).length,
    }),
    [events]
  );

  const visible = useMemo(() => {
    const list = events.filter((e) => {
      if (filter === "online") return e.isOnline;
      if (filter === "presentiel") return !e.isOnline;
      if (filter === "upcoming") return !e.isPast;
      if (filter === "past") return e.isPast;
      if (filter === "mine") return e.isRegistered && !e.isPast;
      return true;
    });
    return list.sort((a, b) => {
      if (a.isPast !== b.isPast) return a.isPast ? 1 : -1;
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return a.isPast ? db - da : da - db;
    });
  }, [events, filter]);

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/women");
  };

  const guest = status === "unauthenticated";

  return (
    <>
      <Header />
      <main className="bg-[#F7EAF2] pt-16 text-[#321740] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section aria-labelledby="evenements-titre" className="relative isolate overflow-hidden bg-[#321740] text-[#F7EAF2]">
          <div className="absolute inset-0 -z-10" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/hero-trois-femmes.webp`}
              srcSet={`${IMG}/hero-trois-femmes-960.webp 960w, ${IMG}/hero-trois-femmes.webp 1672w`}
              sizes="100vw"
              alt=""
              className="h-full w-full object-cover object-[64%_40%] md:object-[50%_40%]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(22,12,42,0.82)_0%,rgba(22,12,42,0.62)_70%,rgba(22,12,42,0.4)_100%)] md:bg-[linear-gradient(90deg,rgba(22,12,42,0.88)_0%,rgba(22,12,42,0.46)_40%,rgba(22,12,42,0)_72%)]" />
          </div>
          <div className={`${WRAP} pb-24 pt-5 sm:pb-28 lg:pb-32`}>
            <button type="button" onClick={goBack} className={`inline-flex h-9 items-center gap-2 rounded-full border border-[#F7EAF2]/50 px-4 text-[14px] font-medium transition hover:bg-[#F7EAF2]/10 ${FOCUS_DARK}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden /> Retour
            </button>
            <p className="mt-5 flex h-8 w-fit items-center gap-2 rounded-full border border-[#F7EAF2]/50 px-3.5 text-[14px] font-medium">
              <Users className="h-4 w-4" aria-hidden /> LunaGather
            </p>
            <h1 id="evenements-titre" className={`${brandSerif.className} mt-3 text-[44px] font-semibold leading-[1.02] sm:text-[56px] lg:text-[62px]`}>
              Événements{" "}
              <span className="whitespace-nowrap text-[#DEA5E1]">
                Luna
                <Moon className="ml-2 inline-block h-9 w-9 -translate-y-1 fill-[#E8BF90] align-middle text-[#E8BF90] sm:h-11 sm:w-11" strokeWidth={1.2} aria-hidden />
              </span>
            </h1>
            <p className={`${brandSerif.className} mt-2 text-[25px] font-semibold leading-tight sm:text-[30px]`}>Des rencontres qui ont du sens.</p>
            <p className="mt-3 max-w-[440px] text-[16px] leading-relaxed text-[#F7EAF2]/90">
              Retrouvez des femmes qui partagent vos envies, vos centres d’intérêt et votre art de vivre, lors d’événements conviviaux, en ligne ou en présentiel.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}/vague-ivoire.svg`} alt="" aria-hidden className="absolute inset-x-0 bottom-[-1px] h-[70px] w-full object-cover object-top sm:h-[96px]" />
        </section>

        {/* ───────────── Événements ───────────── */}
        <section aria-labelledby="a-venir" className={`${WRAP} pt-2`}>
          <h2 id="a-venir" className={`${brandSerif.className} flex items-center gap-4 text-[32px] font-semibold leading-tight sm:text-[36px]`}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DEA5E1]/40">
              <CalendarDays className="h-7 w-7 text-[#482451]" strokeWidth={1.7} aria-hidden />
            </span>
            Les événements à venir
          </h2>

          <div className="mt-6">
            {error && (
              <p role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#482451]/30 bg-white/70 px-4 py-3 text-[14px]">
                {error}
                <button type="button" onClick={() => setError("")} aria-label="Fermer le message" className={`rounded-full p-1 ${FOCUS_LIGHT}`}>
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </p>
            )}

            {guest ? (
              <IllustratedCard icon={Lock} title="Connectez-vous pour voir les événements">
                <p>Les soirées, ateliers et sorties LunaGather sont réservés aux membres de SferaLuna Women.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link href="/auth?mode=login&callbackUrl=%2Fwomen%2Fevenements" className={`${BTN_GOLD} h-11`}>
                    Se connecter
                  </Link>
                  <Link href="/auth?mode=register&univers=women" className={`${BTN_LINE} h-11`}>
                    Créer mon profil
                  </Link>
                </div>
              </IllustratedCard>
            ) : loading ? (
              <p className="flex items-center justify-center gap-2 rounded-[24px] bg-white/60 py-16 text-[15px] text-[#482451]" role="status">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Chargement des événements…
              </p>
            ) : events.length === 0 ? (
              <IllustratedCard icon={CalendarDays} title="Aucun événement pour le moment">
                <p>Les prochaines soirées, ateliers et sorties LunaGather apparaîtront ici. Revenez bientôt !</p>
              </IllustratedCard>
            ) : (
              <>
                {stats && (stats.participantsPast > 0 || stats.eventsThisYear > 0) && (
                  <div className="mb-5 grid grid-cols-3 gap-2 sm:gap-3">
                    <StatTile icon={Users} value={stats.participantsPast} label="personnes déjà venues" />
                    <StatTile icon={Heart} value={stats.eventsThisYear} label="événements cette année" />
                    <StatTile icon={CalendarDays} value={stats.upcoming} label="à venir" />
                  </div>
                )}
                {!canRegister && (
                  <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-[#C08FB8]/50 bg-white/60 px-4 py-3 text-[14.5px]">
                    <Lock className="h-4 w-4 text-[#482451]" aria-hidden />
                    L’inscription aux événements est incluse dès la formule Essentiel.
                    <Link href="/women/tarifs" className={`rounded font-semibold underline underline-offset-4 ${FOCUS_LIGHT}`}>
                      Voir les formules
                    </Link>
                  </p>
                )}
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les événements">
                  <FilterChip active={filter === "upcoming"} onClick={() => setFilter("upcoming")}>
                    <CalendarDays className="h-4 w-4" aria-hidden /> À venir ({counts.upcoming})
                  </FilterChip>
                  <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
                    Tous ({counts.all})
                  </FilterChip>
                  <FilterChip active={filter === "online"} onClick={() => setFilter("online")}>
                    <Wifi className="h-4 w-4" aria-hidden /> En ligne ({counts.online})
                  </FilterChip>
                  <FilterChip active={filter === "presentiel"} onClick={() => setFilter("presentiel")}>
                    <MapPin className="h-4 w-4" aria-hidden /> Présentiel ({counts.presentiel})
                  </FilterChip>
                  {counts.mine > 0 && (
                    <FilterChip active={filter === "mine"} onClick={() => setFilter("mine")}>
                      <CalendarCheck className="h-4 w-4" aria-hidden /> Mes inscriptions ({counts.mine})
                    </FilterChip>
                  )}
                  {counts.past > 0 && (
                    <FilterChip active={filter === "past"} onClick={() => setFilter("past")}>
                      <Clock className="h-4 w-4" aria-hidden /> Passés ({counts.past})
                    </FilterChip>
                  )}
                </div>
                <div className="mt-5 space-y-5">
                  {visible.length === 0 && (
                    <p className="rounded-[22px] bg-white/60 px-6 py-10 text-center text-[15px] text-[#482451]">Aucun événement dans cette catégorie.</p>
                  )}
                  {visible.map((event, index) => (
                    <EventCard
                      key={event._id}
                      event={event}
                      index={index}
                      open={openId === event._id}
                      canRegister={canRegister}
                      onToggleOpen={() => setOpenId(openId === event._id ? null : event._id)}
                      onRegister={() => toggle(event)}
                      pending={togglingId === event._id}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* ───────────── Pourquoi participer ───────────── */}
        <section aria-labelledby="pourquoi" className={`${WRAP} pt-12`}>
          <h2 id="pourquoi" className={`${brandSerif.className} flex items-center gap-4 text-[32px] font-semibold leading-tight sm:text-[36px]`}>
            <Heart className="h-10 w-10 shrink-0 text-[#C08FB8]" strokeWidth={1.4} aria-hidden />
            <span>
              Pourquoi participer à <em className="text-[#482451]">LunaGather</em> ?
            </span>
          </h2>
          <p className="mt-1 pl-14 text-[16px] text-[#482451]">Bien plus que des événements, une communauté vivante et bienveillante.</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-[20px] bg-[linear-gradient(160deg,#482451_0%,#321740_100%)] p-6 text-[#F7EAF2] shadow-[0_18px_36px_-24px_rgba(22,12,42,0.9)]">
                <Icon className="h-10 w-10 text-[#E8BF90]" strokeWidth={1.3} aria-hidden />
                <h3 className="mt-4 text-[19px] font-bold leading-snug">{title}</h3>
                <p className="mt-2 text-[14.5px] leading-snug text-[#F7EAF2]/85">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── Comment ça marche ───────────── */}
        <section aria-labelledby="comment" className={`${WRAP} pt-12`}>
          <h2 id="comment" className={`${brandSerif.className} flex items-center gap-4 text-[32px] font-semibold leading-tight sm:text-[36px]`}>
            <Layers className="h-10 w-10 shrink-0 text-[#C08FB8]" strokeWidth={1.4} aria-hidden />
            Comment ça marche ?
          </h2>
          <p className="mt-1 pl-14 text-[16px] text-[#482451]">En quelques étapes simples, rejoignez des événements qui vous ressemblent.</p>
          <ol className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="contents">
                <div className="relative flex items-center gap-4 rounded-[20px] bg-white/55 p-5 ring-1 ring-[#C08FB8]/25 lg:min-h-[132px]">
                  <span
                    aria-hidden
                    className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#E8BF90] text-[12.5px] font-bold text-[#321740]"
                  >
                    {i + 1}
                  </span>
                  <span className="ml-6 flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#DEA5E1]/40">
                    <Icon className="h-8 w-8 text-[#482451]" strokeWidth={1.6} aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-[18px] font-bold leading-tight">
                      <span className="sr-only">Étape {i + 1} : </span>
                      {title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-snug text-[#482451]">{text}</p>
                  </div>
                </div>
                {i < STEPS.length - 1 && <ChevronRight aria-hidden className="mx-auto hidden h-6 w-6 self-center text-[#C08FB8] lg:block" />}
              </li>
            ))}
          </ol>
        </section>

        {/* ───────────── Bannière finale ───────────── */}
        <section aria-labelledby="rejoindre" className="px-3 pb-12 pt-10 sm:px-6">
          <div className="relative isolate mx-auto max-w-[1360px] overflow-hidden rounded-[28px] bg-[#321740] text-center text-[#F7EAF2]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/banniere-finale.webp`} alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[30%_78%]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/branche-fleurs-miroir.webp`} alt="" aria-hidden loading="lazy" className="absolute -right-6 bottom-0 -z-10 hidden w-[260px] sm:block" />
            <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-9 sm:min-h-[260px] lg:min-h-[300px]">
              <h2 id="rejoindre" className={`${brandSerif.className} text-[34px] font-semibold leading-tight [text-shadow:0_2px_14px_rgba(22,12,42,0.7)] sm:text-[44px]`}>
                Rejoignez <em className="text-[#DEA5E1]">LunaGather</em>
              </h2>
              <p className="mt-1 text-[17px] text-[#F7EAF2]/90">et vivez des rencontres qui ont du sens.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}/ligne-champagne.webp`} alt="" aria-hidden className="mt-3 w-[160px]" />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default function EvenementsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7EAF2]" />}>
      <EventsContent />
    </Suspense>
  );
}
