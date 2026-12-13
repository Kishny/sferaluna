// src/models/UniverseMembership.ts

import mongoose, { Schema, type Document, type Model, models } from "mongoose";
import { UNIVERSE_IDS, type UniverseId } from "../lib/universe/config";

/**
 * Adhésion d'un compte à un univers SferaLuna.
 *
 * Women : l'adhésion des membres historiques reste implicite (profil
 * complété sur User) — aucune migration de données. Un document n'est créé
 * pour Women que si l'on doit un jour enregistrer un état particulier.
 *
 * 40+ : un document est créé quand la personne rejoint l'univers depuis
 * « Mes univers », après contrôle de sa date de naissance vérifiée.
 * Rien n'est copié depuis Women (profil, photos, conversations, préférences).
 */
export const MEMBERSHIP_STATUSES = ["active", "paused", "left", "suspended"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export interface IUniverseMembership extends Document {
  userId: mongoose.Types.ObjectId;
  universe: UniverseId;
  status: MembershipStatus;
  joinedAt: Date;
  pausedAt?: Date | null;
  leftAt?: Date | null;
  suspendedAt?: Date | null;
  suspendedReason?: string;
  /** Dernier contrôle d'éligibilité (âge) réussi. */
  eligibilityCheckedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UniverseMembershipSchema = new Schema<IUniverseMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    universe: { type: String, enum: UNIVERSE_IDS, required: true },
    status: { type: String, enum: MEMBERSHIP_STATUSES, default: "active", required: true },
    joinedAt: { type: Date, default: () => new Date() },
    pausedAt: { type: Date, default: null },
    leftAt: { type: Date, default: null },
    suspendedAt: { type: Date, default: null },
    suspendedReason: { type: String, default: "", maxlength: 300, trim: true },
    eligibilityCheckedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UniverseMembershipSchema.index({ userId: 1, universe: 1 }, { unique: true });
UniverseMembershipSchema.index({ universe: 1, status: 1, createdAt: -1 });

export const UniverseMembership: Model<IUniverseMembership> =
  (models.UniverseMembership as Model<IUniverseMembership>) ||
  mongoose.model<IUniverseMembership>("UniverseMembership", UniverseMembershipSchema);
