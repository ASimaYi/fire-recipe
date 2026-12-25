/**
 * FireRecipe — Firebase Configuration (Free Spark Plan)
 *
 * 1. Create a free project at https://console.firebase.google.com/
 * 2. Follow FIREBASE_SETUP.md (~3 minutes, zero billing required)
 * 3. Replace the placeholder values below with your Web App config
 *
 * Note: Firebase web API keys are safe to commit in public repos as long as
 * Firestore Security Rules restrict read/write strictly to request.auth.uid.
 */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCYPETRdq-Oy9dcs0n0nth1lKjcn_Uupm8",
  authDomain: "firerecipe-8994d.firebaseapp.com",
  projectId: "firerecipe-8994d",
  storageBucket: "firerecipe-8994d.firebasestorage.app",
  messagingSenderId: "733158686668",
  appId: "1:733158686668:web:231d45a8f8b885e678a769",
  measurementId: "G-RJ29ENGQP4"
};

export function isFirebaseConfigured() {
  if (!FIREBASE_CONFIG || typeof FIREBASE_CONFIG !== "object") return false;
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  return required.every((key) => {
    const val = FIREBASE_CONFIG[key];
    return (
      typeof val === "string" &&
      val.trim().length > 0 &&
      !val.includes("REPLACE_WITH_")
    );
  });
}
