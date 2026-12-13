// src/models/UniverseProfile.ts

import mongoose, { Schema, type Document, type Model, models } from "mongoose";
import { UNIVERSE_IDS, type UniverseId } from "../lib/universe/config";

/**
 * Profil propre à un univers (40+ pour l'instant).
 *
 * Le profil Women reste sur le document User : il n'est ni déplacé ni copié.
 * Un profil 40+ part vide ; la personne choisit ce qu'elle y affiche.
 *
 * Données sensibles (genre, orientation, structure relationnelle) :
 * facultatives, masquées par défaut, enregistrées seulement après
 * consentement explicite (sensitiveDataConsentAt).
 */
export const PROFILE_STATUSES = ["draft", "complete"] as const;
export type UniverseProfileStatus = (typeof PROFILE_STATUSES)[number];

/** Intentions 40+ (LifeMatch). */
export const FORTY_PLUS_INTENTIONS = [
  "serieuse",
  "occasionnelle",
  "amitie",
  "non_exclusive",
  "polyamoureuse",
  "decouverte",
] as const;

export const RELATIONSHIP_STRUCTURES = ["monogame", "non_exclusive", "polyamoureuse", "non_precise"] as const;
export const COMMUNICATION_PACES = ["quotidien", "quelques_fois_semaine", "a_mon_rythme"] as const;

export interface IUniverseProfile extends Document {
  userId: mongoose.Types.ObjectId;
  universe: UniverseId;
  status: UniverseProfileStatus;
  /** Visible dans la découverte de l'univers (jamais avant complétion). */
  discoverable: boolean;

  pseudonyme: string;
  bio: string;
  photos: string[];
  departement: string;
  rayon: string;

  intentions: string[];
  interets: string[];
  valeurs: string[];
  activites: string[];
  sorties: string[];
  disponibilites: string[];
  rythmeCommunication: string;
  limites: string[];

  gender?: string;
  genderVisible: boolean;
  seekingGenders: string[];
  orientation?: string;
  orientationVisible: boolean;
  relationshipStructure?: string;
  relationshipStructureVisible: boolean;
  situation?: string;
  situationVisible: boolean;
  sensitiveDataConsentAt?: Date | null;

  /** Critères de recherche. */
  searchAgeMin: number;
  searchAgeMax: number;
  /** Qui peut écrire en premier (appliqué à l'ouverture de la messagerie). */
  contactPolicy: string;

  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const shortList = (max: number, itemMax = 40) => ({
  type: [{ type: String, trim: true, maxlength: itemMax }],
  default: [],
  validate: {
    validator: (v: string[]) => v.length <= max,
    message: `Maximum ${max} éléments.`,
  },
});

const UniverseProfileSchema = new Schema<IUniverseProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    universe: { type: String, enum: UNIVERSE_IDS, required: true },
    status: { type: String, enum: PROFILE_STATUSES, default: "draft" },
    discoverable: { type: Boolean, default: false },

    pseudonyme: { type: String, default: "", trim: true, maxlength: 40 },
    bio: { type: String, default: "", trim: true, maxlength: 600 },
    photos: shortList(6, 500),
    departement: { type: String, default: "", trim: true, maxlength: 3 },
    rayon: { type: String, default: "departement", trim: true },

    intentions: {
      type: [{ type: String, enum: FORTY_PLUS_INTENTIONS }],
      default: [],
    },
    interets: shortList(20),
    valeurs: shortList(10),
    activites: shortList(15),
    sorties: shortList(10),
    disponibilites: shortList(10),
    rythmeCommunication: { type: String, enum: [...COMMUNICATION_PACES, ""], default: "" },
    limites: shortList(10, 120),

    gender: { type: String, trim: true, maxlength: 40, default: undefined },
    genderVisible: { type: Boolean, default: false },
    seekingGenders: shortList(5),
    orientation: { type: String, trim: true, maxlength: 40, default: undefined },
    orientationVisible: { type: Boolean, default: false },
    relationshipStructure: { type: String, enum: RELATIONSHIP_STRUCTURES, default: undefined },
    relationshipStructureVisible: { type: Boolean, default: false },
    situation: { type: String, trim: true, maxlength: 40, default: undefined },
    situationVisible: { type: Boolean, default: false },
    sensitiveDataConsentAt: { type: Date, default: null },

    searchAgeMin: { type: Number, min: 40, max: 120, default: 40 },
    searchAgeMax: { type: Number, min: 40, max: 120, default: 99 },
    contactPolicy: { type: String, enum: ["compatibles", "affinites_mutuelles"], default: "affinites_mutuelles" },

    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

/**
 * Pas de données sensibles sans consentement explicite.
 */
UniverseProfileSchema.pre("validate", function () {
  const hasSensitive = Boolean(this.gender || this.orientation || this.relationshipStructure || this.situation);
  if (hasSensitive && !this.sensitiveDataConsentAt) {
    this.invalidate(
      "sensitiveDataConsentAt",
      "Le consentement est requis pour enregistrer le genre, l'orientation, la situation ou la structure relationnelle."
    );
  }
  if (this.status !== "complete") this.discoverable = false;
  if (this.searchAgeMax < this.searchAgeMin) this.invalidate("searchAgeMax", "L'âge maximum doit être supérieur à l'âge minimum.");
});

UniverseProfileSchema.index({ userId: 1, universe: 1 }, { unique: true });
UniverseProfileSchema.index({ universe: 1, discoverable: 1, departement: 1 });

export const UniverseProfile: Model<IUniverseProfile> =
  (models.UniverseProfile as Model<IUniverseProfile>) ||
  mongoose.model<IUniverseProfile>("UniverseProfile", UniverseProfileSchema);
