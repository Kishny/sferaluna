// src/app/women/communaute/page.tsx

"use client";

/**
 * Communauté SferaLuna Women — maquette « Communauté » (maquette 3, déc. 2026).
 *
 * - Visiteuse : présentation de l'espace. Les discussions restent réservées
 *   aux membres (elles ne sont jamais exposées publiquement) ; seuls des
 *   compteurs réels sont affichés (membres, discussions, réponses), et
 *   uniquement s'ils ne sont pas à zéro.
 * - Membre connectée : liste réelle des discussions (/api/community),
 *   recherche, filtres, j'aime, réponses, nouvelle discussion.
 * Images : public/SferaLuna_Fonctionnalites_Assets_Individuels/women-communaute/.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Crown,
  Flame,
  GraduationCap,
  Heart,
  Lightbulb,
  Loader2,
  Lock,
  MessageCircle,
  MessagesSquare,
  Pin,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Trash2,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";

import Header from "@/components/Header";
import { useSiteStats } from "@/components/site/sections";
import { brandSerif } from "@/components/site/serif";
import { cn } from "@/components/site/ui";

const IMG = "/SferaLuna_Fonctionnalites_Assets_Individuels/women-communaute";
const WRAP = "relative mx-auto w-full max-w-[1240px] px-5 sm:px-8";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#482451] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7EAF2]";
const BTN_ROSE = `inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(90deg,#DEA5E1_0%,#C08FB8_100%)] px-6 font-semibold text-[#321740] shadow-[0_10px_24px_-14px_rgba(72,36,81,0.9)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;
const BTN_LINE = `inline-flex items-center justify-center gap-2 rounded-full border border-[#C08FB8] bg-white/50 px-6 font-semibold text-[#482451] transition hover:border-[#482451] hover:bg-white/80 ${FOCUS}`;
const CARD = "rounded-[24px] border border-[#C08FB8]/30 bg-white/55 shadow-[0_18px_40px_-30px_rgba(72,36,81,0.55)]";
const FIELD =
  "w-full rounded-2xl border border-[#C08FB8]/55 bg-white/80 px-4 text-[15px] text-[#321740] placeholder:text-[#482451]/55 transition focus:border-[#482451] focus:outline-none focus:ring-2 focus:ring-[#DEA5E1]/60";

type Category = "rencontres" | "conseils" | "sorties" | "bien-etre" | "humour" | "general";

const CATEGORIES: { value: Category; label: string; emoji: string; icon: LucideIcon }[] = [
  { value: "rencontres", label: "Rencontres", emoji: "💕", icon: Heart },
  { value: "conseils", label: "Conseils", emoji: "💡", icon: Lightbulb },
  { value: "sorties", label: "Sorties", emoji: "🎉", icon: CalendarDays },
  { value: "bien-etre", label: "Bien-être", emoji: "🌿", icon: Sparkles },
  { value: "humour", label: "Humour", emoji: "😄", icon: Smile },
  { value: "general", label: "Général", emoji: "💬", icon: MessageCircle },
];

const categoryOf = (value: string) => CATEGORIES.find((c) => c.value === value) ?? CATEGORIES[5];

type Author = { _id: string; pseudonyme?: string; image?: string } | null;

interface Comment {
  _id: string;
  userId: Author | string;
  content: string;
  createdAt: string;
}

interface Post {
  _id: string;
  userId: Author;
  title: string;
  content: string;
  category: Category;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  isPinned: boolean;
  comments?: Comment[];
  createdAt: string;
}

const SPACES: { icon: LucideIcon; img: string; title: string; text: string; cta: string; href: string }[] = [
  { icon: MessageCircle, img: "carte-forum.webp", title: "Forum", text: "Échangez librement sur tous les sujets : rencontres, conseils, expériences, quotidien…", cta: "Accéder au forum", href: "#discussions" },
  { icon: UsersRound, img: "carte-lunagather.webp", title: "LunaGather", text: "Participez à des événements : sorties, ateliers et rencontres entre membres.", cta: "Découvrir LunaGather", href: "/women/evenements" },
  { icon: GraduationCap, img: "carte-vibementor.webp", title: "VibeMentor", text: "Des conseils et retours d’expérience de membres pour vous accompagner.", cta: "Explorer VibeMentor", href: "/vibementor" },
];

const CARE: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: ShieldCheck, title: "Sécurité", text: "Vérification d’identité et modération" },
  { icon: Heart, title: "Respect", text: "Une communauté bienveillante et inclusive" },
  { icon: Lock, title: "Confidentialité", text: "Discussions réservées aux membres" },
  { icon: MessageCircle, title: "Écoute", text: "Une équipe attentive aux signalements" },
];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

function Avatar({ author, size = 44 }: { author: Author | string | undefined; size?: number }) {
  const a = typeof author === "object" ? author : null;
  const name = a?.pseudonyme || "Membre";
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#C08FB8,#482451)] font-semibold text-[#F7EAF2] ring-2 ring-white"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      title={name}
    >
      {a?.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={a.image} alt="" className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden>{name[0]?.toUpperCase()}</span>
      )}
    </span>
  );
}

/** Titre de section : icône + titre serif + sous-titre (maquette). */
function SectionHead({ icon: Icon, iconClass, id, title, subtitle, action }: { icon: LucideIcon; iconClass: string; id: string; title: React.ReactNode; subtitle: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        <Icon className={cn("mt-1 h-8 w-8 shrink-0", iconClass)} strokeWidth={1.6} aria-hidden />
        <div className="min-w-0">
          <h2 id={id} className={`${brandSerif.className} text-[28px] font-bold leading-tight text-[#321740] sm:text-[30px]`}>
            {title}
          </h2>
          <p className="mt-0.5 text-[15px] text-[#482451]">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export default function CommunautePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const loggedIn = status === "authenticated";
  const myId = (session?.user as { id?: string; _id?: string } | undefined)?.id ?? (session?.user as { _id?: string } | undefined)?._id;
  const siteStats = useSiteStats();
  const [forumStats, setForumStats] = useState<{ discussions: number; reponses: number } | null>(null);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<{ title: string; content: string; category: Category }>({ title: "", content: "", category: "general" });
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await fetch("/api/community");
      const data = await res.json();
      if (data?.success) setPosts(data.posts);
      else setLoadError(true);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loggedIn) load();
  }, [loggedIn, load]);

  // Compteurs publics (visiteuses) : des nombres seulement, aucun contenu.
  useEffect(() => {
    if (status !== "unauthenticated") return;
    fetch("/api/community/stats")
      .then((res) => res.json())
      .then((data) => data?.success && setForumStats(data.stats))
      .catch(() => {});
  }, [status]);

  // Fermeture du formulaire avec Échap.
  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !posting && setModal(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, posting]);

  // ── Données dérivées (réelles) ───────────────────────────────
  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return posts.filter((p) => (category === "all" || p.category === category) && (!q || normalize(p.title).includes(q) || normalize(p.content).includes(q)));
  }, [posts, query, category]);

  const trending = useMemo(() => [...posts].filter((p) => p.commentsCount > 0).sort((a, b) => b.commentsCount - a.commentsCount).slice(0, 5), [posts]);

  const activeAuthors = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400000;
    const seen = new Map<string, NonNullable<Author>>();
    for (const p of posts) {
      if (p.userId && new Date(p.createdAt).getTime() >= weekAgo) seen.set(p.userId._id, p.userId);
      for (const c of p.comments ?? []) {
        if (typeof c.userId === "object" && c.userId && new Date(c.createdAt).getTime() >= weekAgo) seen.set(c.userId._id, c.userId);
      }
    }
    return [...seen.values()].slice(0, 8);
  }, [posts]);

  const totalComments = useMemo(() => posts.reduce((sum, p) => sum + p.commentsCount, 0), [posts]);

  const counters = [
    { icon: UsersRound, value: siteStats?.membres ?? 0, one: "membre", many: "membres" },
    { icon: MessageCircle, value: loggedIn ? posts.length : forumStats?.discussions ?? 0, one: "discussion", many: "discussions" },
    { icon: Heart, value: loggedIn ? totalComments : forumStats?.reponses ?? 0, one: "réponse", many: "réponses" },
  ].filter((c) => c.value > 0);

  // ── Actions ──────────────────────────────────────────────────
  const like = async (id: string) => {
    if (busy === `like-${id}`) return;
    setBusy(`like-${id}`);
    const flip = (p: Post) => (p._id === id ? { ...p, likedByMe: !p.likedByMe, likesCount: p.likesCount + (p.likedByMe ? -1 : 1) } : p);
    setPosts((prev) => prev.map(flip));
    try {
      const res = await fetch(`/api/community/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "like" }) });
      if (!res.ok) setPosts((prev) => prev.map(flip));
    } catch {
      setPosts((prev) => prev.map(flip));
    } finally {
      setBusy(null);
    }
  };

  const comment = async (id: string) => {
    const content = draft[id]?.trim();
    if (!content || busy) return;
    setBusy(`comment-${id}`);
    try {
      const res = await fetch(`/api/community/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "comment", content }) });
      const data = await res.json();
      if (data?.success) {
        setPosts((prev) => prev.map((p) => (p._id === id ? { ...p, comments: data.post.comments, commentsCount: data.post.comments?.length ?? p.commentsCount + 1 } : p)));
        setDraft((d) => ({ ...d, [id]: "" }));
      }
    } catch {
      // l'envoi a échoué : le texte reste dans le champ
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    setBusy(`delete-${id}`);
    try {
      const res = await fetch(`/api/community/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data?.success) setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch {
      // rien : la discussion reste affichée
    } finally {
      setBusy(null);
      setConfirmDelete(null);
    }
  };

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posting || !form.title.trim() || !form.content.trim()) return;
    setPosting(true);
    setPostError("");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title.trim(), content: form.content.trim(), category: form.category, emoji: categoryOf(form.category).emoji }),
      });
      const data = await res.json();
      if (data?.success) {
        setPosts((prev) => [{ ...data.post, likesCount: 0, commentsCount: 0, likedByMe: false }, ...prev]);
        setForm({ title: "", content: "", category: "general" });
        setModal(false);
      } else {
        setPostError(data?.error ?? "La publication n’a pas abouti.");
      }
    } catch {
      setPostError("Erreur réseau. Réessayez dans un instant.");
    } finally {
      setPosting(false);
    }
  };

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/women");
  };

  return (
    <>
      <Header />
      <main className="bg-[#F7EAF2] pt-16 text-[#321740] [font-variant-numeric:lining-nums] lg:pt-[84px]">
        {/* ───────────── Héros ───────────── */}
        <section aria-labelledby="communaute-titre" className="relative isolate overflow-hidden">
          <div className="absolute inset-0 -z-10" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${IMG}/hero-femmes.webp`}
              srcSet={`${IMG}/hero-femmes-960.webp 960w, ${IMG}/hero-femmes.webp 1440w`}
              sizes="100vw"
              alt=""
              className="h-full w-full object-cover object-[70%_30%] md:object-[50%_30%]"
            />
            <div className="absolute inset-0 bg-[#F7EAF2]/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(247,234,242,0.99)_0%,rgba(247,234,242,0.86)_30%,rgba(247,234,242,0.1)_62%,rgba(247,234,242,0)_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,rgba(247,234,242,0),#F7EAF2)]" />
          </div>
          <div className={`${WRAP} pb-10 pt-4 sm:pb-12`}>
            <button type="button" onClick={goBack} className={`inline-flex h-9 items-center gap-2 rounded-full border border-[#482451]/35 bg-white/50 px-4 text-[14px] font-medium text-[#321740] transition hover:bg-white/80 ${FOCUS}`}>
              <ArrowLeft className="h-4 w-4" aria-hidden /> Retour
            </button>
            <p className="mt-3 flex h-8 w-fit items-center gap-2 rounded-full border border-[#482451]/25 bg-white/50 px-3.5 text-[14px] font-medium text-[#321740]">
              <UsersRound className="h-4 w-4" aria-hidden /> Communauté SferaLuna
            </p>
            <h1 id="communaute-titre" className={`${brandSerif.className} mt-4 max-w-[560px] text-[38px] font-bold leading-[1.05] text-[#160C2A] sm:text-[46px] lg:text-[50px]`}>
              Un espace pour <em className="text-[#482451]">échanger,</em> <em className="text-[#482451]">partager</em> et se sentir comprise{" "}
              <span aria-hidden className="font-sans text-[0.8em]">
                💜
              </span>
            </h1>
            <p className="mt-3 max-w-[460px] text-[16px] leading-relaxed text-[#321740]">
              Une communauté bienveillante de femmes, pour discuter, poser vos questions, partager vos expériences et vous inspirer.
            </p>
          </div>
        </section>

        <div className={`${WRAP} pb-12`}>
          {/* ───────────── Recherche + thèmes (membres) ───────────── */}
          {loggedIn && (
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <label className="flex h-12 min-w-0 items-center gap-3 rounded-full border border-[#C08FB8]/70 bg-white/80 px-5 focus-within:border-[#482451] focus-within:ring-2 focus-within:ring-[#DEA5E1]/60 xl:w-[360px] xl:shrink-0">
                <Search className="h-5 w-5 shrink-0 text-[#482451]" aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un sujet, une discussion…"
                  aria-label="Rechercher une discussion"
                  className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-[15px] text-[#321740] shadow-none outline-none ring-0 placeholder:text-[#482451]/60 focus:border-0 focus:outline-none focus:ring-0"
                />
              </label>
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 xl:flex-nowrap xl:pb-0" role="group" aria-label="Filtrer par thème">
                {[{ value: "all" as const, label: "Tout", icon: MessagesSquare }, ...CATEGORIES].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    aria-pressed={category === value}
                    className={cn(
                      "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[14px] transition",
                      FOCUS,
                      category === value ? "border-[#482451] bg-[#482451] font-semibold text-[#F7EAF2]" : "border-[#C08FB8]/60 bg-white/60 text-[#321740] hover:border-[#482451]"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden /> {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ───────────── Discussions + colonne latérale ───────────── */}
          <div id="discussions" className={cn("grid scroll-mt-28 grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1fr)_336px] xl:items-start", loggedIn && "mt-5")}>
            <section aria-labelledby="discussions-titre" className={cn(CARD, "p-5 sm:p-6")}>
              <SectionHead
                icon={Flame}
                iconClass="text-[#C08FB8]"
                id="discussions-titre"
                title="Discussions"
                subtitle="Les sujets qui font parler la communauté."
                action={
                  loggedIn ? (
                    <button type="button" onClick={() => setModal(true)} className={cn(BTN_ROSE, "h-11")}>
                      <Plus className="h-5 w-5" aria-hidden /> Nouvelle discussion
                    </button>
                  ) : null
                }
              />

              <div className="mt-5">
                {status === "loading" || (loggedIn && loading) ? (
                  <p role="status" className="flex items-center justify-center gap-3 py-14 text-[15px] text-[#482451]">
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Chargement des discussions…
                  </p>
                ) : !loggedIn ? (
                  <div className="flex flex-col items-center rounded-[20px] bg-[#F7EAF2] px-5 py-10 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#DEA5E1]/40">
                      <Lock className="h-7 w-7 text-[#482451]" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[19px] font-bold text-[#321740]">Les discussions sont réservées aux membres</h3>
                    <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[#482451]">
                      Pour que chacune puisse s’exprimer librement, ce qui se dit ici reste entre membres. Créez votre profil pour lire les discussions et y participer.
                    </p>
                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <Link href="/auth?mode=register&univers=women" className={cn(BTN_ROSE, "h-11")}>
                        Créer mon profil gratuit <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                      <Link href="/auth?mode=login&callbackUrl=%2Fwomen%2Fcommunaute" className={cn(BTN_LINE, "h-11")}>
                        J’ai déjà un compte
                      </Link>
                    </div>
                  </div>
                ) : loadError ? (
                  <div className="py-12 text-center" role="alert">
                    <p className="text-[15px] text-[#482451]">Les discussions n’ont pas pu être chargées.</p>
                    <button type="button" onClick={load} className={`mt-3 rounded text-[15px] font-semibold text-[#321740] underline underline-offset-4 ${FOCUS}`}>
                      Réessayer
                    </button>
                  </div>
                ) : visible.length === 0 ? (
                  <div className="rounded-[20px] bg-[#F7EAF2] px-5 py-10 text-center">
                    <p className="text-[17px] font-semibold text-[#321740]">{posts.length === 0 ? "Aucune discussion pour l’instant" : "Aucune discussion ne correspond"}</p>
                    <p className="mt-1 text-[15px] text-[#482451]">{posts.length === 0 ? "Lancez la première : posez une question, partagez une expérience." : "Essayez un autre mot ou un autre thème."}</p>
                    {posts.length === 0 && (
                      <button type="button" onClick={() => setModal(true)} className={cn(BTN_ROSE, "mt-5 h-11")}>
                        <Plus className="h-5 w-5" aria-hidden /> Nouvelle discussion
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {visible.map((post) => {
                      const cat = categoryOf(post.category);
                      const isOpen = openId === post._id;
                      const mine = Boolean(myId && post.userId?._id === myId);
                      return (
                        <li key={post._id} id={`post-${post._id}`} className={cn("scroll-mt-28 rounded-[20px] bg-[#F7EAF2] ring-1 ring-[#C08FB8]/25 transition", isOpen && "ring-[#C08FB8]/70")}>
                          <div className="flex items-start gap-3 p-4 sm:items-center sm:gap-4">
                            <Avatar author={post.userId} size={48} />
                            <button type="button" onClick={() => setOpenId(isOpen ? null : post._id)} aria-expanded={isOpen} className={`min-w-0 flex-1 rounded-lg text-left ${FOCUS}`}>
                              <span className="flex items-center gap-2 text-[17px] font-bold text-[#321740]">
                                {post.isPinned && <Pin className="h-4 w-4 shrink-0 text-[#482451]" aria-label="Épinglée" />}
                                <span className={cn(!isOpen && "truncate")}>{post.title}</span>
                              </span>
                              {!isOpen && <span className="mt-0.5 line-clamp-2 text-[14.5px] leading-snug text-[#482451]">{post.content}</span>}
                              <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#482451]">
                                <span className="rounded-full bg-[#482451] px-3 py-0.5 font-medium text-[#F7EAF2]">{cat.label}</span>
                                <span>{post.userId?.pseudonyme ?? "Membre"}</span>
                                <span>{formatDate(post.createdAt)}</span>
                                <span className="flex items-center gap-1">
                                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                                  <span className="sr-only">Réponses :</span> {post.commentsCount}
                                </span>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => like(post._id)}
                              aria-pressed={post.likedByMe}
                              aria-label={`${post.likedByMe ? "Retirer mon j’aime" : "J’aime"} (${post.likesCount})`}
                              className={cn(
                                "flex h-10 shrink-0 items-center gap-1.5 rounded-full border bg-white/80 px-3.5 text-[14px] text-[#321740] transition",
                                FOCUS,
                                post.likedByMe ? "border-[#482451]" : "border-[#C08FB8]/50 hover:border-[#482451]"
                              )}
                            >
                              <Heart className={cn("h-4 w-4 text-[#482451]", post.likedByMe && "fill-[#C08FB8]")} aria-hidden /> {post.likesCount}
                            </button>
                          </div>

                          {isOpen && (
                            <div className="border-t border-[#C08FB8]/30 p-4">
                              <p className="whitespace-pre-line text-[15px] leading-relaxed text-[#321740]">{post.content}</p>

                              {mine &&
                                (confirmDelete === post._id ? (
                                  <p className="mt-3 flex flex-wrap items-center gap-3 text-[14px] text-[#321740]">
                                    Supprimer cette discussion et ses réponses ?
                                    <button type="button" onClick={() => remove(post._id)} disabled={busy === `delete-${post._id}`} className={`rounded font-semibold text-[#482451] underline underline-offset-4 ${FOCUS}`}>
                                      Oui, supprimer
                                    </button>
                                    <button type="button" onClick={() => setConfirmDelete(null)} className={`rounded text-[#482451] hover:underline ${FOCUS}`}>
                                      Annuler
                                    </button>
                                  </p>
                                ) : (
                                  <button type="button" onClick={() => setConfirmDelete(post._id)} className={`mt-3 inline-flex items-center gap-1.5 rounded text-[13px] text-[#482451] hover:underline ${FOCUS}`}>
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> Supprimer ma discussion
                                  </button>
                                ))}

                              {(post.comments?.length ?? 0) > 0 && (
                                <ul className="mt-4 space-y-3">
                                  {post.comments!.map((c) => (
                                    <li key={c._id} className="flex gap-3">
                                      <Avatar author={c.userId} size={34} />
                                      <div className="min-w-0 flex-1 rounded-2xl bg-white/80 px-4 py-2.5">
                                        <p className="text-[12.5px] text-[#482451]">
                                          <span className="font-semibold text-[#321740]">{(typeof c.userId === "object" && c.userId?.pseudonyme) || "Membre"}</span> · {formatDate(c.createdAt)}
                                        </p>
                                        <p className="mt-1 whitespace-pre-line text-[14.5px] leading-relaxed text-[#321740]">{c.content}</p>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              )}

                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  comment(post._id);
                                }}
                                className="mt-4 flex gap-2"
                              >
                                <input
                                  value={draft[post._id] ?? ""}
                                  onChange={(e) => setDraft((d) => ({ ...d, [post._id]: e.target.value }))}
                                  maxLength={500}
                                  placeholder="Écrire une réponse bienveillante…"
                                  aria-label="Votre réponse"
                                  className={cn(FIELD, "h-11 min-w-0 flex-1")}
                                />
                                <button
                                  type="submit"
                                  disabled={!draft[post._id]?.trim() || busy === `comment-${post._id}`}
                                  aria-label="Envoyer la réponse"
                                  className={cn(BTN_ROSE, "h-11 w-11 shrink-0 px-0")}
                                >
                                  {busy === `comment-${post._id}` ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                                </button>
                              </form>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>

            {/* ───────────── Colonne latérale ───────────── */}
            <aside className="space-y-4" aria-label="La communauté en bref">
              {!loggedIn && status !== "loading" && (
                <div className={cn(CARD, "p-5")}>
                  <div className="flex items-start gap-4">
                    <Crown className="h-10 w-10 shrink-0 text-[#E8BF90]" strokeWidth={1.5} aria-hidden />
                    <div>
                      <h2 className="text-[19px] font-bold text-[#321740]">Rejoignez la communauté</h2>
                      <p className="mt-1 text-[14.5px] leading-snug text-[#482451]">Partagez, échangez et faites de nouvelles rencontres dans un espace bienveillant.</p>
                    </div>
                  </div>
                  <Link href="/auth?mode=register&univers=women" className={cn(BTN_ROSE, "mt-4 h-12 w-full")}>
                    Créer mon profil gratuit <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              )}

              {loggedIn && trending.length > 0 && (
                <div className={cn(CARD, "p-5")}>
                  <h2 className="text-[17px] font-bold text-[#321740]">En ce moment dans la communauté</h2>
                  <ol className="mt-3 space-y-2">
                    {trending.map((p, i) => (
                      <li key={p._id}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery("");
                            setCategory("all");
                            setOpenId(p._id);
                            requestAnimationFrame(() => document.getElementById(`post-${p._id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
                          }}
                          className={`flex w-full items-center gap-3 rounded-2xl bg-[#F7EAF2] px-3 py-2.5 text-left ring-1 ring-[#C08FB8]/25 transition hover:ring-[#482451]/50 ${FOCUS}`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E8BF90] text-[12.5px] font-bold text-[#321740]">{i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14.5px] font-semibold text-[#321740]">{p.title}</span>
                            <span className="block text-[12.5px] text-[#482451]">
                              {p.commentsCount} réponse{p.commentsCount > 1 ? "s" : ""}
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#482451]" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {loggedIn && activeAuthors.length > 0 && (
                <div className={cn(CARD, "p-5")}>
                  <h2 className="text-[17px] font-bold text-[#321740]">Membres actives cette semaine</h2>
                  <div className="mt-3 flex -space-x-2">
                    {activeAuthors.map((a) => (
                      <Avatar key={a._id} author={a} size={42} />
                    ))}
                  </div>
                </div>
              )}

              {counters.length > 0 && (
                <dl className={cn(CARD, "grid divide-x divide-[#C08FB8]/35 py-4 text-center")} style={{ gridTemplateColumns: `repeat(${counters.length}, minmax(0, 1fr))` }}>
                  {counters.map(({ icon: Icon, value, one, many }) => (
                    <div key={one} className="flex flex-col-reverse items-center px-2">
                      <dt className="text-[13.5px] text-[#482451]">{value > 1 ? many : one}</dt>
                      <dd className="mt-1 text-[20px] font-bold leading-none text-[#321740]">{value.toLocaleString("fr-FR")}</dd>
                      <Icon className="mb-1.5 h-6 w-6 text-[#C08FB8]" strokeWidth={1.7} aria-hidden />
                    </div>
                  ))}
                </dl>
              )}
            </aside>
          </div>

          {/* ───────────── Espaces ───────────── */}
          <section aria-labelledby="espaces" className="mt-10">
            <SectionHead icon={Star} iconClass="fill-[#E8BF90] text-[#E8BF90]" id="espaces" title="Les espaces de la communauté" subtitle="Des espaces complémentaires pour échanger, apprendre et vivre des expériences uniques." />
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {SPACES.map(({ icon: Icon, img, title, text, cta, href }) => (
                <li key={title} className={cn(CARD, "flex flex-col overflow-hidden")}>
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${IMG}/${img}`} alt="" aria-hidden loading="lazy" className="h-[118px] w-full object-cover sm:h-[130px]" />
                    <span className="absolute -bottom-6 left-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#482451] ring-4 ring-white">
                      <Icon className="h-6 w-6 text-[#F7EAF2]" strokeWidth={1.7} aria-hidden />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-5 pt-8 sm:pl-[88px] sm:pt-3">
                    <h3 className={`${brandSerif.className} text-[24px] font-bold leading-tight text-[#321740]`}>{title}</h3>
                    <p className="mt-1 flex-1 text-[14.5px] leading-snug text-[#482451]">{text}</p>
                    <Link href={href} className={cn(BTN_LINE, "mt-4 h-10 w-fit px-5 text-[14.5px]")}>
                      {cta} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────────── Une communauté qui veille ───────────── */}
          <section aria-labelledby="veille" className="mt-8 flex flex-col gap-6 rounded-[24px] bg-[#DEA5E1]/25 p-6 ring-1 ring-[#C08FB8]/30 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4 lg:w-[380px] lg:shrink-0 lg:border-r lg:border-[#C08FB8]/50 lg:pr-6">
              <ShieldCheck className="h-12 w-12 shrink-0 text-[#482451]" strokeWidth={1.4} aria-hidden />
              <div>
                <h2 id="veille" className={`${brandSerif.className} text-[24px] font-bold leading-tight text-[#321740]`}>
                  Une communauté qui veille les unes sur les autres
                </h2>
                <p className="mt-1 text-[14.5px] leading-snug text-[#482451]">Des règles claires et des outils pour garantir un espace sûr, respectueux et bienveillant.</p>
              </div>
            </div>
            <ul className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {CARE.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/70">
                    <Icon className="h-6 w-6 text-[#482451]" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold text-[#321740]">{title}</span>
                    <span className="block text-[13.5px] leading-snug text-[#482451]">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────────── Bandeau final ───────────── */}
          <section aria-labelledby="rejoindre" className="relative mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${IMG}/branche-fleurie.webp`} alt="" aria-hidden loading="lazy" className="pointer-events-none absolute -bottom-8 -left-8 z-10 hidden w-[170px] sm:block lg:-left-20" />
            <div className="flex flex-col gap-5 rounded-[24px] bg-[linear-gradient(90deg,rgba(222,165,225,0.45)_0%,rgba(247,234,242,0.9)_55%,rgba(222,165,225,0.35)_100%)] p-6 ring-1 ring-[#C08FB8]/35 sm:pl-32 lg:flex-row lg:items-center lg:pl-24">
              <div className="flex flex-1 items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#C08FB8,#482451)]">
                  <Send className="h-6 w-6 text-[#F7EAF2]" strokeWidth={1.7} aria-hidden />
                </span>
                <div>
                  <h2 id="rejoindre" className="text-[21px] font-bold leading-tight text-[#321740]">
                    {loggedIn ? "Une question, une expérience à partager ?" : "Rejoignez la conversation aujourd’hui"}
                  </h2>
                  <p className="mt-1 text-[15px] text-[#482451]">
                    {loggedIn ? "Lancez une discussion : la communauté est là pour vous répondre." : "Créez votre profil gratuitement et accédez à toute la communauté SferaLuna."}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                {loggedIn ? (
                  <button type="button" onClick={() => setModal(true)} className={cn(BTN_ROSE, "h-12")}>
                    <Plus className="h-5 w-5" aria-hidden /> Nouvelle discussion
                  </button>
                ) : (
                  <Link href="/auth?mode=register&univers=women" className={cn(BTN_ROSE, "h-12")}>
                    Créer mon profil gratuit <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
                <Link href="/women/evenements" className={cn(BTN_LINE, "h-12")}>
                  Découvrir LunaGather
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ───────────── Nouvelle discussion ───────────── */}
      {modal &&
        createPortal(
          <div className="fixed inset-0 z-[200] flex items-end justify-center bg-[#160C2A]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => !posting && setModal(false)}>
            <form
              onSubmit={publish}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-post-title"
              className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-[#F7EAF2] p-5 text-[#321740] shadow-2xl sm:rounded-[28px] sm:p-6"
            >
              <div className="flex items-center justify-between">
                <h2 id="new-post-title" className={`${brandSerif.className} text-[26px] font-bold`}>
                  Nouvelle discussion
                </h2>
                <button type="button" onClick={() => setModal(false)} aria-label="Fermer" className={`flex h-9 w-9 items-center justify-center rounded-full text-[#482451] hover:bg-white/80 ${FOCUS}`}>
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <label className="mt-4 block text-[14px] font-semibold" htmlFor="post-title">
                Titre
              </label>
              <input
                id="post-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={150}
                required
                autoFocus
                placeholder="Votre question ou votre sujet"
                className={cn(FIELD, "mt-1.5 h-12")}
              />

              <p id="post-theme" className="mt-4 text-[14px] font-semibold">
                Thème
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-labelledby="post-theme">
                {CATEGORIES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category: value }))}
                    aria-pressed={form.category === value}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[14px] transition",
                      FOCUS,
                      form.category === value ? "border-[#482451] bg-[#482451] font-semibold text-[#F7EAF2]" : "border-[#C08FB8]/60 bg-white/70 hover:border-[#482451]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
                  </button>
                ))}
              </div>

              <label className="mt-4 block text-[14px] font-semibold" htmlFor="post-content">
                Message
              </label>
              <textarea
                id="post-content"
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                maxLength={2000}
                required
                rows={5}
                placeholder="Racontez, demandez, partagez…"
                className={cn(FIELD, "mt-1.5 resize-none py-3")}
              />
              <p className="mt-1 text-right text-[12.5px] text-[#482451]">{form.content.length}/2000</p>

              {postError && (
                <p role="alert" className="mt-2 rounded-xl border border-[#482451]/30 bg-white/80 px-3 py-2 text-[14px]">
                  {postError}
                </p>
              )}

              <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setModal(false)} className={cn(BTN_LINE, "h-11")}>
                  Annuler
                </button>
                <button type="submit" disabled={posting || !form.title.trim() || !form.content.trim()} className={cn(BTN_ROSE, "h-11")}>
                  {posting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Send className="h-5 w-5" aria-hidden />} Publier
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}
