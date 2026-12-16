const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { timingSafeEqual } = require("node:crypto");

initializeApp();
const db = getFirestore();
const commentsAccessCode = defineSecret("COMMENTS_ACCESS_CODE");

function validCode(received, expected) {
  if (typeof received !== "string" || !received || !expected) return false;
  const a = Buffer.from(received, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

// Anyone may submit a comment; only users with the shared access code can read them.
exports.submitComment = onCall({ region: "europe-west1" }, async (request) => {
  const name = typeof request.data?.name === "string" ? request.data.name.trim().slice(0, 40) : "";
  const body = typeof request.data?.body === "string" ? request.data.body.trim() : "";
  if (!body || body.length > 1000) {
    throw new HttpsError("invalid-argument", "El comentario debe tener entre 1 y 1000 caracteres.");
  }
  await db.collection("comments").add({
    name: name || "Anónimo",
    body,
    createdAt: FieldValue.serverTimestamp()
  });
  return { ok: true };
});

exports.getComments = onCall({ region: "europe-west1", secrets: [commentsAccessCode] }, async (request) => {
  if (!validCode(request.data?.code, commentsAccessCode.value())) {
    throw new HttpsError("permission-denied", "Código incorrecto.");
  }
  const snapshot = await db.collection("comments").orderBy("createdAt", "desc").limit(100).get();
  return {
    comments: snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        name: data.name || "Anónimo",
        body: data.body || "",
        createdAt: data.createdAt?.toMillis?.() || null
      };
    })
  };
});
