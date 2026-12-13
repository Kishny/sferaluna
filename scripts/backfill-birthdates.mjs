// scripts/backfill-birthdates.mjs
//
// Remplit la date de naissance vérifiée (Stripe Identity) des membres déjà
// vérifiées, pour l'éligibilité à SferaLuna 40+.
//
// Pourquoi un script local : Stripe ne rend la date de naissance des
// vérifications de plus de 48 h lisible qu'avec une clé restreinte disposant
// de « All Detailed Verification Results », qui exige une liste d'adresses IP
// autorisées. Vercel n'a pas d'IP fixe : le script tourne depuis ton Mac.
//
// Variables (dans .env.local ou l'environnement) :
//   MONGODB_URI
//   STRIPE_IDENTITY_BACKFILL_KEY   clé rk_… : Identity Verification Results
//                                  (Lecture) + All Detailed Verification
//                                  Results (Lecture), limitée à ton IP.
//
// Usage :
//   node scripts/backfill-birthdates.mjs                       → simulation : lit Stripe, n'écrit rien
//   node scripts/backfill-birthdates.mjs --apply               → écrit les dates de naissance
//   node scripts/backfill-birthdates.mjs --rollback=<runId>    → simulation du retour arrière
//   node scripts/backfill-birthdates.mjs --rollback=<runId> --apply
//
// Le script n'affiche jamais de date de naissance ni de nom : seulement des
// totaux et, en cas d'erreur, l'identifiant technique du compte.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import Stripe from "stripe";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvValue(key) {
  if (process.env[key]) return process.env[key];
  for (const file of [".env.local", ".env"]) {
    const p = path.join(__dirname, "..", file);
    if (!fs.existsSync(p)) continue;
    const line = fs
      .readFileSync(p, "utf8")
      .split(/\r?\n/)
      .find((l) => l.trim().startsWith(`${key}=`));
    if (line) {
      let val = line.slice(line.indexOf("=") + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      return val;
    }
  }
  return undefined;
}

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const rollbackArg = args.find((a) => a.startsWith("--rollback="));
const ROLLBACK_RUN = rollbackArg ? rollbackArg.slice("--rollback=".length) : null;

/** Même règle que src/lib/universe/identity.ts (dobToDate). */
function dobToDate(dob) {
  if (!dob || !dob.year || !dob.month || !dob.day) return null;
  if (dob.year < 1900) return "redacted";
  const d = new Date(Date.UTC(dob.year, dob.month - 1, dob.day));
  if (d.getUTCFullYear() !== dob.year || d.getUTCMonth() !== dob.month - 1 || d.getUTCDate() !== dob.day) return null;
  return d;
}

function ageOn(birthDate, on = new Date()) {
  let age = on.getUTCFullYear() - birthDate.getUTCFullYear();
  if (on.getUTCMonth() < birthDate.getUTCMonth() || (on.getUTCMonth() === birthDate.getUTCMonth() && on.getUTCDate() < birthDate.getUTCDate())) age -= 1;
  return age;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  const uri = loadEnvValue("MONGODB_URI");
  if (!uri) throw new Error("MONGODB_URI introuvable.");
  // Même base que l'application (src/lib/db.ts).
  await mongoose.connect(uri, { dbName: "sferaluna" });
  return mongoose.connection.db.collection("users");
}

async function rollback(users) {
  const runAt = new Date(ROLLBACK_RUN);
  if (Number.isNaN(runAt.getTime())) throw new Error(`runId invalide : ${ROLLBACK_RUN}`);
  const filter = { birthDateVerifiedAt: runAt, birthDateSource: "identity" };
  const count = await users.countDocuments(filter);
  console.log(`Retour arrière du passage ${runAt.toISOString()} : ${count} compte(s) concerné(s).`);
  if (!APPLY) {
    console.log("Simulation : rien n'a été modifié. Ajoute --apply pour effacer ces dates.");
    return;
  }
  const res = await users.updateMany(filter, { $unset: { birthDate: "", birthDateSource: "", birthDateVerifiedAt: "" } });
  console.log(`${res.modifiedCount} compte(s) remis dans leur état antérieur.`);
}

async function backfill(users) {
  const key = loadEnvValue("STRIPE_IDENTITY_BACKFILL_KEY");
  if (!key || !key.startsWith("rk_")) {
    throw new Error("STRIPE_IDENTITY_BACKFILL_KEY manquante ou pas une clé restreinte (rk_…).");
  }
  const stripe = new Stripe(key);

  const candidates = await users
    .find(
      {
        identityVerified: true,
        stripeVerificationSessionId: { $type: "string", $ne: "" },
        $or: [{ birthDate: { $exists: false } }, { birthDate: null }],
      },
      { projection: { _id: 1, stripeVerificationSessionId: 1 } }
    )
    .toArray();

  const runAt = new Date();
  const tally = { lues: 0, ecrites: 0, quarantePlus: 0, nonVerifiee: 0, sansDate: 0, expurgee: 0, erreurs: 0 };
  const errorIds = [];

  console.log(`${candidates.length} membre(s) vérifiée(s) sans date de naissance enregistrée.`);
  console.log(APPLY ? `Écriture activée. runId = ${runAt.toISOString()}` : "Simulation : aucune écriture.");

  for (const u of candidates) {
    try {
      const session = await stripe.identity.verificationSessions.retrieve(u.stripeVerificationSessionId, {
        expand: ["verified_outputs.dob"],
      });
      if (session.status !== "verified") {
        tally.nonVerifiee++;
        continue;
      }
      const parsed = dobToDate(session.verified_outputs?.dob ?? null);
      if (parsed === "redacted") {
        tally.expurgee++;
        continue;
      }
      if (!parsed) {
        tally.sansDate++;
        continue;
      }
      tally.lues++;
      if (ageOn(parsed) >= 40) tally.quarantePlus++;
      if (APPLY) {
        const res = await users.updateOne(
          { _id: u._id, $or: [{ birthDate: { $exists: false } }, { birthDate: null }] },
          { $set: { birthDate: parsed, birthDateSource: "identity", birthDateVerifiedAt: runAt } }
        );
        tally.ecrites += res.modifiedCount;
      }
    } catch (error) {
      tally.erreurs++;
      const detail = String(error?.message || "").replace(/\s+/g, " ").slice(0, 160);
      errorIds.push(`\n    ${u._id} (${error?.code || error?.type || "erreur"}) ${detail}`);
    }
    await sleep(120);
  }

  console.log("\nRésultat :");
  console.log(`  dates lues            ${tally.lues}`);
  console.log(`  dont 40 ans et plus   ${tally.quarantePlus}`);
  console.log(`  dates écrites         ${tally.ecrites}`);
  console.log(`  session non vérifiée  ${tally.nonVerifiee}`);
  console.log(`  sans date             ${tally.sansDate}`);
  console.log(`  session expurgée      ${tally.expurgee}`);
  console.log(`  erreurs               ${tally.erreurs}`);
  if (errorIds.length) console.log(`  comptes en erreur     ${errorIds.join(", ")}`);
  if (APPLY && tally.ecrites > 0) {
    console.log(`\nRetour arrière possible : node scripts/backfill-birthdates.mjs --rollback=${runAt.toISOString()} --apply`);
  }
}

async function main() {
  const users = await connect();
  try {
    if (ROLLBACK_RUN) await rollback(users);
    else await backfill(users);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(`Échec : ${error.message}`);
  process.exit(1);
});
