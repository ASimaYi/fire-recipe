/**
 * FireRecipe — Firebase Auth & Cloud Firestore Sync (Zero-Build ES Module)
 * Uses official Firebase v10 modular SDK directly from Google's CDN so it runs
 * on GitHub Pages with no bundler or npm build step.
 *
 * Attaches window.FireRecipeCloud so app.js (defer classic script) can call it
 * cleanly whether or not Firebase has been configured yet.
 */
import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js?v=17";

const FIREBASE_VERSION = "10.14.1";
const SDK_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
const MAX_DOC_PHOTO_BYTES = 600 * 1024; // Safety margin below Firestore's 1 MB doc limit

let sdk = null; // { app, auth, db, authMod, fsMod }
let authUnsub = null;
let initPromise = null;

function mapAuthError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in window was closed before finishing.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups for this site.";
    case "auth/unauthorized-domain":
      return "This domain isn't authorized in Firebase Console yet. Add it under Authentication → Settings → Authorized domains.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    default:
      return err?.message || "Authentication failed. Please try again.";
  }
}

function estimateBytes(str) {
  if (typeof str !== "string") return 0;
  try {
    return new Blob([str]).size;
  } catch (_) {
    return str.length;
  }
}

function sanitizeRecipeForCloud(recipe) {
  const clean = JSON.parse(JSON.stringify(recipe));
  // Ensure Firestore doc never exceeds 1 MB because of a huge base64 image
  if (clean.photo && typeof clean.photo === "string" && clean.photo.startsWith("data:image/")) {
    if (estimateBytes(clean.photo) > MAX_DOC_PHOTO_BYTES) {
      clean.photo = "";
      clean._photoSkippedOversize = true;
    }
  }
  clean.updatedAt = Date.now();
  return clean;
}

async function ensureInitialized() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (sdk) return sdk;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${SDK_BASE}/firebase-app.js`),
      import(`${SDK_BASE}/firebase-auth.js`),
      import(`${SDK_BASE}/firebase-firestore.js`)
    ]);

    const app = appMod.getApps().length
      ? appMod.getApp()
      : appMod.initializeApp(FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);

    // Try enabling multi-tab / offline persistence softly without crashing if blocked
    try {
      await fsMod.enableIndexedDbPersistence(db);
    } catch (_) {
      // Ignore unsupported/multi-tab conflicts; app keeps localStorage as source of truth
    }

    sdk = { app, auth, db, authMod, fsMod };
    return sdk;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

async function init(onUserChange) {
  if (!isFirebaseConfigured()) {
    return { configured: false, user: null };
  }
  const inst = await ensureInitialized();
  if (authUnsub) authUnsub();
  return new Promise((resolve) => {
    let firstEmission = true;
    authUnsub = inst.authMod.onAuthStateChanged(inst.auth, (user) => {
      const safeUser = user
        ? {
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || (user.email ? user.email.split("@")[0] : "Chef"),
            photoURL: user.photoURL || ""
          }
        : null;
      if (typeof onUserChange === "function") {
        onUserChange(safeUser, { isInitial: firstEmission });
      }
      if (firstEmission) {
        firstEmission = false;
        resolve({ configured: true, user: safeUser });
      }
    });
  });
}

async function signUpWithEmail(email, password, displayName) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not configured yet. Follow FIREBASE_SETUP.md to connect your project.");
  try {
    const cred = await inst.authMod.createUserWithEmailAndPassword(inst.auth, email.trim(), password);
    if (displayName && displayName.trim()) {
      await inst.authMod.updateProfile(cred.user, { displayName: displayName.trim() });
    }
    return {
      uid: cred.user.uid,
      email: cred.user.email || "",
      displayName: (displayName && displayName.trim()) || cred.user.displayName || email.split("@")[0],
      photoURL: cred.user.photoURL || ""
    };
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

async function signInWithEmail(email, password) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not configured yet. Follow FIREBASE_SETUP.md to connect your project.");
  try {
    const cred = await inst.authMod.signInWithEmailAndPassword(inst.auth, email.trim(), password);
    return {
      uid: cred.user.uid,
      email: cred.user.email || "",
      displayName: cred.user.displayName || (cred.user.email ? cred.user.email.split("@")[0] : "Chef"),
      photoURL: cred.user.photoURL || ""
    };
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

async function signInWithGoogle() {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not configured yet. Follow FIREBASE_SETUP.md to connect your project.");
  try {
    const provider = new inst.authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await inst.authMod.signInWithPopup(inst.auth, provider);
    return {
      uid: cred.user.uid,
      email: cred.user.email || "",
      displayName: cred.user.displayName || (cred.user.email ? cred.user.email.split("@")[0] : "Chef"),
      photoURL: cred.user.photoURL || ""
    };
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

async function sendPasswordReset(email) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not configured yet. Follow FIREBASE_SETUP.md to connect your project.");
  try {
    await inst.authMod.sendPasswordResetEmail(inst.auth, email.trim());
  } catch (err) {
    throw new Error(mapAuthError(err));
  }
}

async function signOutUser() {
  const inst = await ensureInitialized();
  if (!inst) return;
  await inst.authMod.signOut(inst.auth);
}

async function pullUserCloudData(uid) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return { profile: null, recipes: [] };
  const { doc, getDoc, collection, getDocs } = inst.fsMod;

  const [profileSnap, recipesSnap] = await Promise.all([
    getDoc(doc(inst.db, "users", uid)),
    getDocs(collection(inst.db, "users", uid, "recipes"))
  ]);

  const profile = profileSnap.exists() ? profileSnap.data() : null;
  const recipes = [];
  recipesSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.id) recipes.push(data);
  });
  return { profile, recipes };
}

async function pushProfile(uid, profile) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return;
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  await setDoc(
    doc(inst.db, "users", uid),
    {
      ...profile,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

async function upsertRecipeDoc(uid, recipe) {
  const inst = await ensureInitialized();
  if (!inst || !uid || !recipe?.id) return { skippedPhoto: false };
  const { doc, setDoc } = inst.fsMod;
  const clean = sanitizeRecipeForCloud(recipe);
  const skippedPhoto = Boolean(clean._photoSkippedOversize);
  delete clean._photoSkippedOversize;
  await setDoc(doc(inst.db, "users", uid, "recipes", String(clean.id)), clean);
  return { skippedPhoto };
}

async function deleteRecipeDoc(uid, recipeId) {
  const inst = await ensureInitialized();
  if (!inst || !uid || !recipeId) return;
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "users", uid, "recipes", String(recipeId)));
}

async function batchUploadRecipes(uid, recipes) {
  const inst = await ensureInitialized();
  if (!inst || !uid || !Array.isArray(recipes) || !recipes.length) return { skippedPhotos: 0 };
  const { writeBatch, doc } = inst.fsMod;
  let skippedPhotos = 0;

  for (let i = 0; i < recipes.length; i += 400) {
    const chunk = recipes.slice(i, i + 400);
    const batch = writeBatch(inst.db);
    chunk.forEach((recipe) => {
      if (!recipe?.id) return;
      const clean = sanitizeRecipeForCloud(recipe);
      if (clean._photoSkippedOversize) {
        skippedPhotos += 1;
        delete clean._photoSkippedOversize;
      }
      batch.set(doc(inst.db, "users", uid, "recipes", String(clean.id)), clean);
    });
    await batch.commit();
  }
  return { skippedPhotos };
}

window.FireRecipeCloud = {
  isConfigured: isFirebaseConfigured,
  init,
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  sendPasswordReset,
  signOutUser,
  pullUserCloudData,
  pushProfile,
  upsertRecipeDoc,
  deleteRecipeDoc,
  batchUploadRecipes
};

window.dispatchEvent(new CustomEvent("firerecipe:cloud-ready"));
