// functions/index.js
/* eslint-env node */
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

/** The sole UID allowed to approve/reject. */
const ADMIN_UID = "sCTnotVuKmY6dwkNNeI8zoRjzZ53";

/**
 * Ensure the caller is the admin user.
 * @param {functions.https.CallableContext} context
 */
function assertIsAdmin(context) {
  if (!context.auth || context.auth.uid !== ADMIN_UID) {
    throw new functions.https.HttpsError("permission-denied", "Admin only.");
  }
}

/**
 * Callable: list profiles that are under review and not approved.
 * Tries to include email/displayName via Auth when missing in Firestore.
 * Returns: { items: Array<{id, displayName, email, role, company, bio, status}> }
 * @param {!Object} data
 * @param {functions.https.CallableContext} context
 * @return {Promise<Object>}
 */
exports.listPendingProfiles = functions.https.onCall(async (data, context) => {
  assertIsAdmin(context);

  const fs = admin.firestore();
  const snap = await fs
    .collection("profiles")
    .where("status.underReview", "==", true)
    .where("status.approved", "==", false)
    .get();

  const items = [];
  for (const doc of snap.docs) {
    const p = doc.data() || {};
    let email = p.email || "";
    let displayName = p.displayName || p.name || p.fullName || "";

    if (!email || !displayName) {
      try {
        const u = await admin.auth().getUser(doc.id);
        email = email || u.email || "";
        displayName = displayName || u.displayName || "";
      } catch (e) {
        // No auth record; ignore.
      }
    }

    items.push({
      id: doc.id,
      displayName: displayName || "",
      email: email || "",
      role: p.role || "",
      company: p.company || "",
      bio: p.bio || "",
      status: p.status || {},
    });
  }

  return { items };
});

/**
 * Callable: set approval state for a profile and end review.
 * Request: { uid: string, approved: boolean }
 * Returns: { ok: true }
 * @param {!Object} data
 * @param {functions.https.CallableContext} context
 * @return {Promise<Object>}
 */
exports.setProfileApproval = functions.https.onCall(async (data, context) => {
  assertIsAdmin(context);

  const { uid, approved } = data || {};
  if (typeof uid !== "string" || typeof approved !== "boolean") {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "uid (string) and approved (boolean) are required."
    );
  }

  const ref = admin.firestore().collection("profiles").doc(uid);
  await ref.set(
    {
      status: {
        accountCreated: true,
        inviteCodeVerified: true,
        profileCompleted: true,
        underReview: false,
        approved: approved,
      },
    },
    { merge: true }
  );

  return { ok: true };
});
