// src/app/api/40plus/profile/route.ts
//
// Profil SferaLuna 40+ de la personne connectée.
//   GET  → profil 40+ (jamais celui de Women)
//   PUT  → mise à jour partielle ; { complete: true } termine l'inscription
//
// Réservé aux membres de 40+ (adhésion active, ou en pause pour la lecture
// et la modification). Données sensibles : enregistrées uniquement avec
// consentement explicite ; le retrait du consentement les efface.

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { createAuditLog } from "@/lib/audit";
import { DEPARTEMENTS } from "@/lib/locations";
import {
  ACTIVITES,
  CONTACT_POLICIES,
  DISPONIBILITES,
  GENDERS,
  INTENTIONS,
  ORIENTATIONS,
  RYTHMES,
  SEEKING,
  SITUATIONS,
  SORTIES,
  STRUCTURES,
  VALEURS,
  missingForCompletion,
  values,
} from "@/lib/universe/forty-plus-options";
import { requireUniverseMember, scoped } from "@/lib/universe/server";
import { UniverseProfile, type IUniverseProfile } from "@/models/UniverseProfile";

export const dynamic = "force-dynamic";

const UNIVERSE = "40plus" as const;
const DEP_CODES = DEPARTEMENTS.map((d) => d.code) as [string, ...string[]];

const tags = (max: number, itemMax = 40) =>
  z.array(z.string().trim().min(1).max(itemMax)).max(max).transform((a) => Array.from(new Set(a)));
const pick = (list: Parameters<typeof values>[0], max: number) => z.array(z.enum(values(list))).max(max).transform((a) => Array.from(new Set(a)));
const optionalEnum = (list: Parameters<typeof values>[0]) => z.union([z.enum(values(list)), z.literal("")]).optional();

const patchSchema = z
  .object({
    pseudonyme: z
      .string()
      .trim()
      .min(2, "Le pseudonyme doit contenir au moins 2 caractères")
      .max(40, "40 caractères maximum")
      .regex(/^[a-zA-ZÀ-ÿ0-9 _'-]+$/, "Lettres, chiffres, espaces, tirets ou apostrophes uniquement"),
    bio: z.string().trim().max(600, "600 caractères maximum"),
    departement: z.enum(DEP_CODES),
    rayon: z.enum(["departement", "region", "france"]),

    gender: optionalEnum(GENDERS),
    genderVisible: z.boolean(),
    orientation: optionalEnum(ORIENTATIONS),
    orientationVisible: z.boolean(),
    situation: optionalEnum(SITUATIONS),
    situationVisible: z.boolean(),
    relationshipStructure: optionalEnum(STRUCTURES),
    relationshipStructureVisible: z.boolean(),
    sensitiveDataConsent: z.boolean(),

    intentions: pick(INTENTIONS, 6),
    seekingGenders: pick(SEEKING, 3),
    searchAgeMin: z.number().int().min(40).max(120),
    searchAgeMax: z.number().int().min(40).max(120),
    limites: tags(10, 120),

    activites: pick(ACTIVITES, 15),
    sorties: pick(SORTIES, 10),
    disponibilites: pick(DISPONIBILITES, 4),
    rythmeCommunication: z.union([z.enum(values(RYTHMES)), z.literal("")]),

    valeurs: pick(VALEURS, 5),
    interets: tags(20),

    contactPolicy: z.enum(values(CONTACT_POLICIES)),
    discoverable: z.boolean(),

    complete: z.boolean(),
  })
  .partial()
  .strict();

const SENSITIVE = ["gender", "orientation", "situation", "relationshipStructure"] as const;

/** Ce que renvoie l'API : le profil de la personne elle-même. */
function serialize(p: IUniverseProfile) {
  return {
    status: p.status,
    discoverable: p.discoverable,
    pseudonyme: p.pseudonyme,
    bio: p.bio,
    departement: p.departement,
    rayon: p.rayon,
    gender: p.gender ?? "",
    genderVisible: p.genderVisible,
    orientation: p.orientation ?? "",
    orientationVisible: p.orientationVisible,
    situation: p.situation ?? "",
    situationVisible: p.situationVisible,
    relationshipStructure: p.relationshipStructure ?? "",
    relationshipStructureVisible: p.relationshipStructureVisible,
    sensitiveDataConsent: Boolean(p.sensitiveDataConsentAt),
    intentions: p.intentions,
    seekingGenders: p.seekingGenders,
    searchAgeMin: p.searchAgeMin,
    searchAgeMax: p.searchAgeMax,
    limites: p.limites,
    activites: p.activites,
    sorties: p.sorties,
    disponibilites: p.disponibilites,
    rythmeCommunication: p.rythmeCommunication,
    valeurs: p.valeurs,
    interets: p.interets,
    contactPolicy: p.contactPolicy,
    completedAt: p.completedAt,
  };
}

export async function GET() {
  const guard = await requireUniverseMember(UNIVERSE, { allowPaused: true });
  if (!guard.ok) return guard.response;

  const profile = await UniverseProfile.findOne(scoped(UNIVERSE, { userId: guard.userId }));
  if (!profile) return NextResponse.json({ error: "Profil 40+ introuvable", code: "no_profile" }, { status: 404 });
  return NextResponse.json({ profile: serialize(profile) });
}

export async function PUT(req: NextRequest) {
  const guard = await requireUniverseMember(UNIVERSE, { allowPaused: true });
  if (!guard.ok) return guard.response;

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      { error: first?.message || "Données invalides", field: first?.path?.join(".") ?? null },
      { status: 400 }
    );
  }
  const { complete, sensitiveDataConsent, ...patch } = parsed.data;

  const profile = await UniverseProfile.findOne(scoped(UNIVERSE, { userId: guard.userId }));
  if (!profile) return NextResponse.json({ error: "Profil 40+ introuvable", code: "no_profile" }, { status: 404 });

  // Pseudonyme unique dans l'univers 40+ (indépendant de Women).
  if (patch.pseudonyme && patch.pseudonyme.toLowerCase() !== profile.pseudonyme.toLowerCase()) {
    const escaped = patch.pseudonyme.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const taken = await UniverseProfile.exists(
      scoped(UNIVERSE, { userId: { $ne: profile.userId }, pseudonyme: { $regex: `^${escaped}$`, $options: "i" } })
    );
    if (taken) return NextResponse.json({ error: "Ce pseudonyme est déjà pris dans SferaLuna 40+", field: "pseudonyme" }, { status: 409 });
  }

  // Consentement aux données sensibles.
  if (sensitiveDataConsent === false) {
    for (const key of SENSITIVE) {
      profile.set(key, undefined);
      profile.set(`${key}Visible`, false);
    }
    profile.sensitiveDataConsentAt = null;
  } else if (sensitiveDataConsent === true && !profile.sensitiveDataConsentAt) {
    profile.sensitiveDataConsentAt = new Date();
  }

  for (const [key, value] of Object.entries(patch)) {
    if ((SENSITIVE as readonly string[]).includes(key)) {
      // Une valeur vide efface la donnée ; une valeur exige le consentement.
      if (value === "" || value === undefined) {
        profile.set(key, undefined);
        profile.set(`${key}Visible`, false);
        continue;
      }
      if (!profile.sensitiveDataConsentAt) {
        return NextResponse.json(
          { error: "Cochez le consentement pour enregistrer ces informations.", field: "sensitiveDataConsent" },
          { status: 400 }
        );
      }
    }
    if (key === "discoverable") continue; // traité après la complétion
    profile.set(key, value);
  }

  if (complete) {
    const missing = missingForCompletion(profile);
    if (missing.length) {
      return NextResponse.json({ error: "Profil incomplet", missing }, { status: 400 });
    }
    if (profile.status !== "complete") {
      profile.status = "complete";
      profile.completedAt = new Date();
    }
  }
  if (typeof patch.discoverable === "boolean" && profile.status === "complete") {
    profile.discoverable = patch.discoverable;
  }

  try {
    await profile.save();
  } catch (error) {
    const err = error as { errors?: Record<string, { message: string }> };
    const firstKey = err.errors ? Object.keys(err.errors)[0] : null;
    return NextResponse.json(
      { error: firstKey ? err.errors![firstKey].message : "Enregistrement impossible", field: firstKey },
      { status: 400 }
    );
  }

  if (complete) await createAuditLog({ userId: guard.userId, action: "universe.profile_completed", details: { universe: UNIVERSE } });
  return NextResponse.json({ profile: serialize(profile) });
}
