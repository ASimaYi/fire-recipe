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
  apiKey: "REPLACE_WITH_YOUR_API_KEY",
  authDomain: "REPLACE_WITH_YOUR_PROJECT.firebaseapp.com",
  projectId: "REPLACE_WITH_YOUR_PROJECT_ID",
  storageBucket: "REPLACE_WITH_YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "REPLACE_WITH_SENDER_ID",
  appId: "REPLACE_WITH_APP_ID"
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
