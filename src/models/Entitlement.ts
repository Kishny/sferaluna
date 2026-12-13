// src/models/Entitlement.ts

import mongoose, { Schema, type Document, type Model, models } from "mongoose";
import { UNIVERSE_IDS, type UniverseId } from "../lib/universe/config";

/**
 * Droits d'abonnement par univers.
 *
 * Women continue de lire User.plan / isPremium (Stripe + Apple) : rien ne
 * change pour les abonnements existants. Les droits 40+ (et plus tard un
 * éventuel abonnement multi-univers) passent exclusivement par ce modèle.
 *
 * Phase 1 : modèle seul. Il est alimenté en phase 5 (offres 40+).
 */
export const ENTITLEMENT_PLANS = ["free", "essentiel", "premium", "elite"] as const;
export type EntitlementPlan = (typeof ENTITLEMENT_PLANS)[number];

export const ENTITLEMENT_SOURCES = ["stripe", "apple", "grant"] as const;
export const ENTITLEMENT_STATUSES = ["active", "trialing", "past_due", "canceled", "expired"] as const;
export type EntitlementStatus = (typeof ENTITLEMENT_STATUSES)[number];

export interface IEntitlement extends Document {
  userId: mongoose.Types.ObjectId;
  universe: UniverseId;
  plan: EntitlementPlan;
  source: (typeof ENTITLEMENT_SOURCES)[number];
  status: EntitlementStatus;
  /** Identifiant chez le fournisseur (abonnement Stripe, transaction Apple). */
  externalId?: string | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EntitlementSchema = new Schema<IEntitlement>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    universe: { type: String, enum: UNIVERSE_IDS, required: true },
    plan: { type: String, enum: ENTITLEMENT_PLANS, required: true },
    source: { type: String, enum: ENTITLEMENT_SOURCES, required: true },
    status: { type: String, enum: ENTITLEMENT_STATUSES, required: true },
    externalId: { type: String, default: null, trim: true },
    currentPeriodEnd: { type: Date, default: null },
    cancelAtPeriodEnd: { type: Boolean, default: false },
  },
  { timestamps: true }
);

EntitlementSchema.index({ userId: 1, universe: 1, status: 1 });
EntitlementSchema.index(
  { source: 1, externalId: 1 },
  { unique: true, partialFilterExpression: { externalId: { $type: "string" } } }
);

export const Entitlement: Model<IEntitlement> =
  (models.Entitlement as Model<IEntitlement>) ||
  mongoose.model<IEntitlement>("Entitlement", EntitlementSchema);
