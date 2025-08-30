// Run from client/:  node scripts/backfill-avatars-from-storage.cjs .\serviceAccount.json [--all] [--dry]
const path = require("node:path");
const fs = require("node:fs");
const admin = require("firebase-admin");
const { Storage } = require("@google-cloud/storage");

// ---- EDIT THESE TWO ----
const BUCKET = "approach-b6057.firebasestorage.app"; // e.g. approach-b6057.appspot.com
const PREFIX = "avatars/defaults/"; // where you uploaded placeholders
// ------------------------

const argPath = process.argv[2];
const ALL = process.argv.includes("--all"); // include every profile (ignore status)
const DRY = process.argv.includes("--dry"); // preview only, no writes

if (!argPath) {
  console.error(
    "Usage: node scripts/backfill-avatars-from-storage.cjs <path-to-serviceAccount.json> [--all] [--dry]"
  );
  process.exit(1);
}

const keyPath = path.resolve(process.cwd(), argPath);
const serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf8"));

// Firestore (Admin)
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

// Storage client with explicit creds
const storage = new Storage({
  projectId: serviceAccount.project_id,
  credentials: {
    client_email: serviceAccount.client_email,
    private_key: serviceAccount.private_key,
  },
});

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

async function listPlaceholderDownloadURLs() {
  const bucket = storage.bucket(BUCKET);
  const [files] = await bucket.getFiles({ prefix: PREFIX });

  if (!files.length) throw new Error(`No files at gs://${BUCKET}/${PREFIX}`);

  const urls = [];
  for (const file of files) {
    if (file.name.endsWith("/")) continue; // skip "folders"
    const [metadata] = await file.getMetadata();
    const token = metadata.metadata?.firebaseStorageDownloadTokens;
    if (token) {
      const encodedPath = encodeURIComponent(file.name);
      urls.push(
        `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodedPath}?alt=media&token=${token}`
      );
    } else {
      const [signed] = await file.getSignedUrl({
        action: "read",
        expires: "2030-01-01",
      });
      urls.push(signed);
    }
  }
  return urls;
}

function hasPhoto(d) {
  const v = typeof d.photoURL === "string" ? d.photoURL : d.photoUrl;
  return typeof v === "string" && v.trim().length > 0;
}

// accept either "status: 'approved'" OR "status.approved: true"
function isApproved(d) {
  if (ALL) return true;
  if (typeof d.status === "string") return d.status === "approved";
  if (d?.status && typeof d.status === "object")
    return d.status.approved === true;
  return false;
}

async function fetchTargets() {
  const col = db.collection("profiles");

  if (ALL) {
    const snap = await col.get();
    return snap.docs.filter((doc) => !hasPhoto(doc.data()));
  }

  // Try both shapes and merge unique doc ids
  const results = new Map();

  const snap1 = await col
    .where("status", "==", "approved")
    .get()
    .catch(() => null);
  if (snap1) snap1.forEach((doc) => results.set(doc.id, doc));

  const snap2 = await col
    .where("status.approved", "==", true)
    .get()
    .catch(() => null);
  if (snap2) snap2.forEach((doc) => results.set(doc.id, doc));

  // keep only missing-photo docs
  return Array.from(results.values()).filter((doc) => !hasPhoto(doc.data()));
}

async function run() {
  console.log("Collecting placeholder URLs from Storage…");
  const placeholders = await listPlaceholderDownloadURLs();
  console.log(`Found ${placeholders.length} images.`);

  console.log(`Querying profiles (mode: ${ALL ? "ALL" : "APPROVED-ONLY"})…`);
  const docs = await fetchTargets();

  // diagnostics
  console.log(
    `Will update ${docs.length} profiles without photoURL (or photoUrl).`
  );
  if (docs.length > 0) {
    const d0 = docs[0].data();
    console.log("Example target:", {
      id: docs[0].id,
      status: d0.status,
      photoURL: d0.photoURL,
      photoUrl: d0.photoUrl,
    });
  }

  if (DRY || docs.length === 0) {
    console.log(DRY ? "(dry run) No writes performed." : "Nothing to update.");
    return;
  }

  const CHUNK = 400;
  for (let i = 0; i < docs.length; i += CHUNK) {
    const batch = db.batch();
    docs.slice(i, i + CHUNK).forEach((docRef) => {
      const d = docRef.data();
      if (!isApproved(d)) return; // safety net if ALL wasn't used
      const url = pick(placeholders);
      const updates = { photoURL: url };
      if ("photoUrl" in d) updates.photoUrl = url; // keep alt field in sync if your older docs used it
      batch.update(docRef.ref, updates);
    });
    await batch.commit();
    console.log(`Updated ${Math.min(i + CHUNK, docs.length)}/${docs.length}`);
  }

  console.log("Done ✅");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
