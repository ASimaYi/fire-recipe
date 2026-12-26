/**
 * FireRecipe — Firebase Auth & Cloud Firestore Sync (Zero-Build ES Module)
 * Uses official Firebase v10 modular SDK directly from Google's CDN so it runs
 * on GitHub Pages with no bundler or npm build step.
 *
 * Attaches window.FireRecipeCloud so app.js (defer classic script) can call it
 * cleanly whether or not Firebase has been configured yet.
 */
import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js?v=40";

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

async function ensurePendingUserProfile(user) {
  const inst = await ensureInitialized();
  if (!inst || !user?.uid) return null;
  const { doc, getDoc, setDoc, serverTimestamp } = inst.fsMod;
  const ref = doc(inst.db, "users", user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return existing.data();
  }
  const newProfile = {
    email: user.email || "",
    displayName: user.displayName || (user.email ? user.email.split("@")[0] : "Chef"),
    photoURL: user.photoURL || "",
    approvalStatus: "pending",
    requestedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  await setDoc(ref, newProfile);
  return { ...newProfile, approvalStatus: "pending" };
}

async function fetchAllUsersForAdmin() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, getDocs } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "users"));
  const users = [];
  snap.forEach((docSnap) => {
    const d = docSnap.data() || {};
    users.push({
      uid: docSnap.id,
      email: d.email || "",
      displayName: d.displayName || (d.email ? d.email.split("@")[0] : "Chef"),
      photoURL: d.photoURL || "",
      approvalStatus: d.approvalStatus || "approved",
      requestedAtMs: toMillis(d.requestedAt) || toMillis(d.updatedAt)
    });
  });
  // Pending first, then newest request
  const rank = { pending: 0, rejected: 1, approved: 2 };
  users.sort((a, b) => {
    const rDiff = (rank[a.approvalStatus] ?? 2) - (rank[b.approvalStatus] ?? 2);
    if (rDiff !== 0) return rDiff;
    return (b.requestedAtMs || 0) - (a.requestedAtMs || 0);
  });
  return users;
}

async function setUserApprovalStatus(targetUid, status, adminUid) {
  const inst = await ensureInitialized();
  if (!inst || !targetUid) throw new Error("Firebase is not connected.");
  const { doc, updateDoc, serverTimestamp } = inst.fsMod;
  await updateDoc(doc(inst.db, "users", String(targetUid)), {
    approvalStatus: status,
    reviewedAt: serverTimestamp(),
    reviewedBy: String(adminUid || ""),
    updatedAt: serverTimestamp()
  });
}

async function signUpWithEmail(email, password, displayName) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not configured yet. Follow FIREBASE_SETUP.md to connect your project.");
  try {
    const cred = await inst.authMod.createUserWithEmailAndPassword(inst.auth, email.trim(), password);
    const cleanName = (displayName && displayName.trim()) || email.split("@")[0];
    if (cleanName) {
      await inst.authMod.updateProfile(cred.user, { displayName: cleanName });
    }
    const safeUser = {
      uid: cred.user.uid,
      email: cred.user.email || "",
      displayName: cleanName,
      photoURL: cred.user.photoURL || ""
    };
    await ensurePendingUserProfile(safeUser);
    return safeUser;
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

async function checkIsAdmin(uid) {
  if (!uid) return false;
  const inst = await ensureInitialized();
  if (!inst) return false;
  try {
    const snap = await inst.fsMod.getDoc(inst.fsMod.doc(inst.db, "admins", uid));
    return snap.exists();
  } catch (_) {
    return false;
  }
}

function toMillis(val) {
  if (!val) return 0;
  if (typeof val === "number") return val;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.seconds === "number") return val.seconds * 1000;
  return 0;
}

function normalizeCommunityPost(docSnap) {
  const d = docSnap.data() || {};
  return {
    ...d,
    postId: docSnap.id,
    id: docSnap.id,
    likesCount: Number.isFinite(Number(d.likesCount)) ? Number(d.likesCount) : 0,
    isFeatured: Boolean(d.isFeatured),
    createdAtMs: toMillis(d.createdAt),
    updatedAtMs: toMillis(d.updatedAt)
  };
}

function sanitizeCommunityPayload(recipe) {
  const clean = sanitizeRecipeForCloud(recipe);
  const skippedPhoto = Boolean(clean._photoSkippedOversize);
  // Strict schema whitelist matching firestore.rules (eliminates stray keys like `id`, `isDefaultStarter`, etc.)
  const allowed = {
    title: String(clean.title || "Untitled Dish").trim().slice(0, 200) || "Untitled Dish",
    description: String(clean.description || "").slice(0, 2000),
    category: String(clean.category || "Dinner").slice(0, 80),
    tags: Array.isArray(clean.tags) ? clean.tags.slice(0, 30).map((t) => String(t).slice(0, 40)) : [],
    ingredients: Array.isArray(clean.ingredients) ? clean.ingredients.slice(0, 100) : [],
    steps: Array.isArray(clean.steps) ? clean.steps.slice(0, 100) : [],
    prepMinutes: Math.max(0, Math.min(10000, Math.round(Number(clean.prepMinutes) || 0))),
    cookMinutes: Math.max(0, Math.min(10000, Math.round(Number(clean.cookMinutes) || 0))),
    servings: Math.max(1, Math.min(10000, Math.round(Number(clean.servings) || 2))),
    photo: typeof clean.photo === "string" ? clean.photo.slice(0, 900000) : ""
  };
  if (clean.nutrition && typeof clean.nutrition === "object" && !Array.isArray(clean.nutrition)) {
    const nutr = {};
    Object.keys(clean.nutrition).slice(0, 20).forEach((k) => {
      const v = clean.nutrition[k];
      if (v !== undefined) nutr[k] = v;
    });
    allowed.nutrition = nutr;
  }
  return { clean: allowed, skippedPhoto };
}

async function fetchCommunityPosts({ sortBy = "newest", pageSize = 20, cursor = null } = {}) {
  const inst = await ensureInitialized();
  if (!inst) return { posts: [], nextCursor: null, hasMore: false, unconfigured: true };
  const { collection, query, orderBy, limit, startAfter, getDocs } = inst.fsMod;
  const col = collection(inst.db, "communityRecipes");
  const primaryField = sortBy === "popular" ? "likesCount" : "createdAt";
  const direction = sortBy === "oldest" ? "asc" : "desc";

  const constraints = [orderBy(primaryField, direction)];
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(pageSize + 1));

  const snap = await getDocs(query(col, ...constraints));
  const docs = snap.docs || [];
  const hasMore = docs.length > pageSize;
  const sliced = hasMore ? docs.slice(0, pageSize) : docs;
  const posts = sliced.map(normalizeCommunityPost);
  const nextCursor = sliced.length ? sliced[sliced.length - 1] : null;
  return { posts, nextCursor, hasMore, unconfigured: false };
}

async function fetchUserLikedPostIds(uid, postIds) {
  const liked = new Set();
  if (!uid || !Array.isArray(postIds) || !postIds.length) return liked;
  const inst = await ensureInitialized();
  if (!inst) return liked;
  const { doc, getDoc } = inst.fsMod;
  await Promise.all(
    postIds.map(async (postId) => {
      try {
        const snap = await getDoc(doc(inst.db, "communityRecipes", String(postId), "likes", uid));
        if (snap.exists()) liked.add(String(postId));
      } catch (_) {}
    })
  );
  return liked;
}

async function publishCommunityPost(user, recipe) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!user?.uid) throw new Error("Sign in to share recipes with the community.");
  const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = inst.fsMod;

  const postId = `${user.uid}_${recipe.id}`;
  const ref = doc(inst.db, "communityRecipes", postId);
  const { clean, skippedPhoto } = sanitizeCommunityPayload(recipe);
  const authorName = String(user.displayName || "FireRecipe Chef").trim().slice(0, 80) || "FireRecipe Chef";
  const authorPhotoURL = String(user.photoURL || "").slice(0, 149000);

  const existing = await getDoc(ref);
  if (existing.exists()) {
    await updateDoc(ref, {
      ...clean,
      nutrition: clean.nutrition || null,
      authorName,
      authorPhotoURL,
      updatedAt: serverTimestamp()
    });
    return { postId, updated: true, skippedPhoto };
  }

  await setDoc(ref, {
    ...clean,
    postId,
    sourceRecipeId: String(recipe.id).slice(0, 200),
    sourceOrigin: recipe.sourceOrigin === "library" || recipe.isAutoFilled ? "library" : "personal",
    isAutoFilled: Boolean(recipe.isAutoFilled || recipe.sourceOrigin === "library"),
    authorUid: user.uid,
    authorName,
    authorPhotoURL,
    likesCount: 0,
    isFeatured: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return { postId, updated: false, skippedPhoto };
}

async function submitAutoFilledForReview(user, recipe) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!user?.uid) throw new Error("Sign in to submit recipes for review.");
  const { doc, setDoc, serverTimestamp } = inst.fsMod;

  const submissionId = `${user.uid}_${recipe.id}`;
  const { clean, skippedPhoto } = sanitizeCommunityPayload(recipe);
  const authorName = String(user.displayName || "FireRecipe Chef").trim().slice(0, 80) || "FireRecipe Chef";
  const authorPhotoURL = String(user.photoURL || "").slice(0, 149000);

  // Strict payload matching communitySubmissions hasOnly([...])
  const payload = {
    title: clean.title,
    description: clean.description,
    category: clean.category,
    tags: clean.tags,
    prepMinutes: clean.prepMinutes,
    cookMinutes: clean.cookMinutes,
    servings: clean.servings,
    ingredients: clean.ingredients,
    steps: clean.steps,
    photo: clean.photo || "",
    sourceRecipeId: String(recipe.id || submissionId).slice(0, 200),
    sourceLibrary: String(recipe.sourceLibrary || "Global Library").slice(0, 80),
    sourceOrigin: "library",
    isAutoFilled: true,
    authorUid: user.uid,
    authorName,
    authorPhotoURL,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  if (clean.nutrition) payload.nutrition = clean.nutrition;

  await setDoc(doc(inst.db, "communitySubmissions", submissionId), payload);
  return { submissionId, skippedPhoto };
}

async function fetchCommunitySubmissions() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, query, orderBy, limit, getDocs } = inst.fsMod;
  const snap = await getDocs(
    query(collection(inst.db, "communitySubmissions"), orderBy("createdAt", "desc"), limit(100))
  );
  return snap.docs.map((d) => {
    const data = d.data() || {};
    return {
      ...data,
      submissionId: d.id,
      status: data.status || "pending",
      createdAtMs: toMillis(data.createdAt)
    };
  });
}

async function reviewCommunitySubmission(submission, decision, adminUid) {
  const inst = await ensureInitialized();
  if (!inst || !submission?.submissionId) throw new Error("Invalid submission.");
  const { doc, setDoc, updateDoc, serverTimestamp } = inst.fsMod;
  const isApprove = decision === "approved";

  if (isApprove) {
    const postId = String(submission.submissionId);
    const { clean } = sanitizeCommunityPayload(submission);
    await setDoc(doc(inst.db, "communityRecipes", postId), {
      ...clean,
      postId,
      sourceRecipeId: String(submission.sourceRecipeId || submission.id || postId),
      sourceOrigin: "library",
      isAutoFilled: true,
      authorUid: String(submission.authorUid || adminUid || ""),
      authorName: String(submission.authorName || "FireRecipe Chef").slice(0, 80),
      authorPhotoURL: String(submission.authorPhotoURL || "").slice(0, 149000),
      likesCount: 0,
      isFeatured: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  await updateDoc(doc(inst.db, "communitySubmissions", String(submission.submissionId)), {
    status: isApprove ? "approved" : "rejected",
    reviewedAt: serverTimestamp(),
    reviewedBy: String(adminUid || ""),
    updatedAt: serverTimestamp()
  });
}

async function bulkReviewCommunitySubmissions(submissions, decision, adminUid) {
  let ok = 0;
  let failed = 0;
  for (const sub of submissions || []) {
    try {
      await reviewCommunitySubmission(sub, decision, adminUid);
      ok += 1;
    } catch (_) {
      failed += 1;
    }
  }
  return { ok, failed };
}

async function updateCommunityPostAsAdmin(postId, patch) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, updateDoc, serverTimestamp } = inst.fsMod;
  const safePatch = { ...patch, updatedAt: serverTimestamp() };
  delete safePatch.authorUid;
  delete safePatch.likesCount;
  delete safePatch.email;
  delete safePatch.authorEmail;
  await updateDoc(doc(inst.db, "communityRecipes", String(postId)), safePatch);
}

async function deleteCommunityPost(postId) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "communityRecipes", String(postId)));
}

async function toggleCommunityLike(uid, postId) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!uid) throw new Error("Sign in to like community dishes.");
  const { doc, runTransaction, serverTimestamp } = inst.fsMod;
  const postRef = doc(inst.db, "communityRecipes", String(postId));
  const likeRef = doc(inst.db, "communityRecipes", String(postId), "likes", uid);

  return runTransaction(inst.db, async (tx) => {
    const [postSnap, likeSnap] = await Promise.all([tx.get(postRef), tx.get(likeRef)]);
    if (!postSnap.exists()) throw new Error("This dish is no longer available.");
    const current = Number(postSnap.data().likesCount) || 0;
    if (likeSnap.exists()) {
      const next = Math.max(0, current - 1);
      tx.delete(likeRef);
      tx.update(postRef, { likesCount: next });
      return { liked: false, likesCount: next };
    }
    const next = current + 1;
    tx.set(likeRef, { uid, createdAt: serverTimestamp() });
    tx.update(postRef, { likesCount: next });
    return { liked: true, likesCount: next };
  });
}

async function reportCommunityPost(uid, postId, postTitle, reason, note = "") {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!uid) throw new Error("Sign in to report a post.");
  const { collection, addDoc, serverTimestamp } = inst.fsMod;
  await addDoc(collection(inst.db, "communityReports"), {
    postId: String(postId).slice(0, 200),
    postTitle: String(postTitle || "Untitled").slice(0, 200),
    reporterUid: uid,
    reason: String(reason || "Other").slice(0, 120),
    note: String(note || "").slice(0, 600),
    createdAt: serverTimestamp()
  });
}

async function fetchCommunityReports() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, query, orderBy, limit, getDocs } = inst.fsMod;
  const snap = await getDocs(query(collection(inst.db, "communityReports"), orderBy("createdAt", "desc"), limit(50)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAtMs: toMillis(d.data().createdAt) }));
}

async function deleteCommunityReport(reportId) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "communityReports", String(reportId)));
}

async function fetchStarterRecipes() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, getDocs } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "starterRecipes"));
  const items = [];
  snap.forEach((docSnap) => {
    const d = docSnap.data();
    if (d && d.title && Array.isArray(d.ingredients) && Array.isArray(d.steps)) {
      items.push({ ...d, id: d.id || docSnap.id });
    }
  });
  items.sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));
  return items;
}

async function upsertStarterRecipe(recipe) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  const clean = sanitizeRecipeForCloud(recipe);
  delete clean._photoSkippedOversize;
  clean.updatedAt = serverTimestamp();
  await setDoc(doc(inst.db, "starterRecipes", String(clean.id)), clean);
}

async function deleteStarterRecipe(recipeId) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "starterRecipes", String(recipeId)));
}

async function fetchAppConfig() {
  const inst = await ensureInitialized();
  if (!inst) return null;
  const { doc, getDoc } = inst.fsMod;
  const snap = await getDoc(doc(inst.db, "appConfig", "global"));
  return snap.exists() ? snap.data() : null;
}

async function updateAppConfig(patch) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  await setDoc(
    doc(inst.db, "appConfig", "global"),
    { ...patch, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

async function upsertPublicProfile(uid, { displayName, photoURL, touchPresence = false, slogan, moodEmoji, favoriteDish } = {}) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return;
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  const payload = {
    uid: String(uid),
    updatedAt: serverTimestamp()
  };
  if (typeof displayName === "string" && displayName.trim()) {
    payload.displayName = displayName.trim().slice(0, 80);
  }
  if (typeof photoURL === "string") {
    payload.photoURL = photoURL.slice(0, 149000);
  }
  if (typeof slogan === "string") {
    payload.slogan = slogan.trim().slice(0, 48);
  }
  if (typeof moodEmoji === "string") {
    payload.moodEmoji = moodEmoji.trim().slice(0, 16);
  }
  if (favoriteDish !== undefined) {
    payload.favoriteDish = favoriteDish
      ? {
          title: String(favoriteDish.title || "").slice(0, 120),
          category: String(favoriteDish.category || "").slice(0, 40),
          photo: String(favoriteDish.photo || "").slice(0, 500),
          source: String(favoriteDish.source || "").slice(0, 40),
          recipeId: String(favoriteDish.recipeId || "").slice(0, 120)
        }
      : null;
  }
  if (touchPresence) {
    payload.lastActiveAt = serverTimestamp();
  }
  if (!payload.displayName) payload.displayName = "Chef";
  await setDoc(doc(inst.db, "publicProfiles", String(uid)), payload, { merge: true }).catch(() => {});
}

async function touchPublicPresence(user) {
  if (!user?.uid) return;
  await upsertPublicProfile(user.uid, {
    displayName: user.displayName || "Chef",
    photoURL: typeof user.photoURL === "string" ? user.photoURL : "",
    touchPresence: true
  });
}

async function backfillPublicProfilesFromUsers() {
  const inst = await ensureInitialized();
  if (!inst) return 0;
  const { collection, getDocs, doc, setDoc, serverTimestamp } = inst.fsMod;
  let added = 0;
  try {
    const [usersSnap, pubSnap] = await Promise.all([
      getDocs(collection(inst.db, "users")),
      getDocs(collection(inst.db, "publicProfiles"))
    ]);
    const existing = new Set(pubSnap.docs.map((d) => d.id));
    for (const uDoc of usersSnap.docs) {
      if (existing.has(uDoc.id)) continue;
      const d = uDoc.data() || {};
      const name = String(d.displayName || (d.email ? d.email.split("@")[0] : "Chef")).trim().slice(0, 80) || "Chef";
      const pic = typeof d.photoURL === "string" ? d.photoURL.slice(0, 149000) : "";
      await setDoc(
        doc(inst.db, "publicProfiles", uDoc.id),
        {
          uid: uDoc.id,
          displayName: name,
          photoURL: pic,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      ).catch(() => {});
      added += 1;
    }
  } catch (_) {}
  return added;
}

async function fetchPublicProfiles() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, getDocs } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "publicProfiles"));
  return snap.docs
    .map((d) => {
      const data = d.data() || {};
      return {
        uid: d.id,
        displayName: String(data.displayName || "Chef"),
        photoURL: typeof data.photoURL === "string" ? data.photoURL : "",
        slogan: typeof data.slogan === "string" ? data.slogan : "",
        moodEmoji: typeof data.moodEmoji === "string" ? data.moodEmoji : "",
        favoriteDish: data.favoriteDish && typeof data.favoriteDish === "object" ? data.favoriteDish : null,
        lastActiveAtMs: toMillis(data.lastActiveAt),
        updatedAtMs: toMillis(data.updatedAt)
      };
    })
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
}

function getFriendRequestId(uidA, uidB) {
  return [String(uidA || ""), String(uidB || "")].sort().join("_");
}

async function fetchFriendRelationships(uid) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return [];
  const { collection, query, where, getDocs } = inst.fsMod;
  const q = query(collection(inst.db, "friendRequests"), where("participants", "array-contains", String(uid)));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data() || {};
    const otherUid = Array.isArray(data.participants)
      ? data.participants.find((p) => p !== uid) || ""
      : "";
    return {
      id: d.id,
      fromUid: data.fromUid || "",
      toUid: data.toUid || "",
      otherUid,
      status: data.status || "pending",
      updatedAtMs: toMillis(data.updatedAt) || toMillis(data.createdAt)
    };
  });
}

async function sendFriendRequest(fromUid, toUid) {
  const inst = await ensureInitialized();
  if (!inst || !fromUid || !toUid || fromUid === toUid) return;
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  const reqId = getFriendRequestId(fromUid, toUid);
  const participants = [String(fromUid), String(toUid)].sort();
  await setDoc(doc(inst.db, "friendRequests", reqId), {
    participants,
    fromUid: String(fromUid),
    toUid: String(toUid),
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

async function respondFriendRequest(fromUid, toUid, decision) {
  const inst = await ensureInitialized();
  if (!inst || !fromUid || !toUid) return;
  const { doc, updateDoc, serverTimestamp } = inst.fsMod;
  const reqId = getFriendRequestId(fromUid, toUid);
  await updateDoc(doc(inst.db, "friendRequests", reqId), {
    status: decision === "accepted" ? "accepted" : "rejected",
    updatedAt: serverTimestamp()
  });
}

async function removeFriendRelationship(uidA, uidB) {
  const inst = await ensureInitialized();
  if (!inst || !uidA || !uidB) return;
  const { doc, deleteDoc } = inst.fsMod;
  const reqId = getFriendRequestId(uidA, uidB);
  await deleteDoc(doc(inst.db, "friendRequests", reqId)).catch(() => {});
  // Clean up legacy v30 friend entry if present
  await deleteDoc(doc(inst.db, "users", String(uidA), "friends", String(uidB))).catch(() => {});
}

async function fetchFriends(uid) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return [];
  const { collection, getDocs } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "users", String(uid), "friends"));
  return snap.docs.map((d) => d.id);
}

async function addFriend(uid, friendUid) {
  const inst = await ensureInitialized();
  if (!inst || !uid || !friendUid || uid === friendUid) return;
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  await setDoc(doc(inst.db, "users", String(uid), "friends", String(friendUid)), {
    friendUid: String(friendUid),
    createdAt: serverTimestamp()
  });
}

async function removeFriend(uid, friendUid) {
  const inst = await ensureInitialized();
  if (!inst || !uid || !friendUid) return;
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "users", String(uid), "friends", String(friendUid)));
}

function getFriendChatId(uidA, uidB) {
  return [String(uidA || ""), String(uidB || "")].sort().join("_");
}

function subscribeFriendChat(uidA, uidB, onUpdate, onError) {
  let unsub = () => {};
  const chatId = getFriendChatId(uidA, uidB);
  ensureInitialized()
    .then((inst) => {
      if (!inst) {
        onError?.("Firebase not connected.");
        return;
      }
      const { collection, query, orderBy, limit, onSnapshot } = inst.fsMod;
      const q = query(collection(inst.db, "friendChats", chatId, "messages"), orderBy("createdAt", "desc"), limit(80));
      unsub = onSnapshot(
        q,
        (snap) => {
          const now = Date.now();
          const msgs = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data() || {};
            const expMs = toMillis(d.expiresAt);
            if (expMs && expMs <= now) return;
            msgs.push({
              id: docSnap.id,
              chatId,
              uid: d.uid || "",
              authorName: d.authorName || "Chef",
              authorPhotoURL: d.authorPhotoURL || "",
              text: d.text || "",
              imageDataUrl: d.imageDataUrl || "",
              createdAtMs: toMillis(d.createdAt) || now,
              expiresAtMs: expMs
            });
          });
          msgs.reverse();
          onUpdate(msgs);
        },
        (err) => onError?.(err?.message || "Couldn't load private chat.")
      );
    })
    .catch((err) => onError?.(err?.message || "Couldn't connect private chat."));
  return () => unsub();
}

async function sendFriendChatMessage(user, targetUid, text = "", imageDataUrl = "", avatarOverride = "") {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!user?.uid || !targetUid) throw new Error("Sign in to chat privately.");
  const cleanText = String(text || "").trim().slice(0, 400);
  const cleanImg = String(imageDataUrl || "").slice(0, 179000);
  if (!cleanText && !cleanImg) throw new Error("Type a message or attach a photo.");
  const { doc, setDoc, collection, addDoc, serverTimestamp, Timestamp } = inst.fsMod;
  const chatId = getFriendChatId(user.uid, targetUid);
  const participants = [String(user.uid), String(targetUid)].sort();
  const expiresAt = Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000);
  await setDoc(
    doc(inst.db, "friendChats", chatId),
    {
      participants,
      lastMessage: cleanText || "[Photo]",
      lastSenderUid: String(user.uid),
      lastAt: serverTimestamp(),
      expiresAt
    },
    { merge: true }
  );
  await addDoc(collection(inst.db, "friendChats", chatId, "messages"), {
    uid: user.uid,
    authorName: String(user.displayName || "Chef").slice(0, 80),
    authorPhotoURL: String(avatarOverride || user.photoURL || "").slice(0, 149000),
    text: cleanText,
    imageDataUrl: cleanImg,
    createdAt: serverTimestamp(),
    expiresAt
  });
}

async function deleteWholeFriendChat(chatId) {
  const inst = await ensureInitialized();
  if (!inst || !chatId) return 0;
  const { collection, getDocs, deleteDoc, doc } = inst.fsMod;
  let removed = 0;
  try {
    const mSnap = await getDocs(collection(inst.db, "friendChats", String(chatId), "messages"));
    for (const m of mSnap.docs) {
      await deleteDoc(doc(inst.db, "friendChats", String(chatId), "messages", m.id)).catch(() => {});
      removed += 1;
    }
  } catch (_) {}
  await deleteDoc(doc(inst.db, "friendChats", String(chatId)));
  return removed;
}

async function fetchWorldChatForAdmin() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, getDocs, query, orderBy, limit } = inst.fsMod;
  const snap = await getDocs(query(collection(inst.db, "worldChat"), orderBy("createdAt", "desc"), limit(80)));
  return snap.docs.map((d) => {
    const data = d.data() || {};
    return {
      id: d.id,
      uid: data.uid || "",
      authorName: data.authorName || "Chef",
      text: data.text || "",
      imageDataUrl: data.imageDataUrl || "",
      createdAtMs: toMillis(data.createdAt)
    };
  });
}

async function deleteFriendChatMessage(chatId, msgId) {
  const inst = await ensureInitialized();
  if (!inst || !chatId || !msgId) return;
  await inst.fsMod.deleteDoc(inst.fsMod.doc(inst.db, "friendChats", String(chatId), "messages", String(msgId)));
}

async function fetchAllFriendChatsForAdmin() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, getDocs, query, orderBy, limit } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "friendChats"));
  const threads = [];
  for (const d of snap.docs) {
    const data = d.data() || {};
    let messages = [];
    try {
      const mSnap = await getDocs(
        query(collection(inst.db, "friendChats", d.id, "messages"), orderBy("createdAt", "desc"), limit(50))
      );
      messages = mSnap.docs.map((m) => ({
        id: m.id,
        chatId: d.id,
        ...m.data(),
        createdAtMs: toMillis(m.data().createdAt),
        expiresAtMs: toMillis(m.data().expiresAt)
      }));
    } catch (_) {}
    threads.push({
      chatId: d.id,
      participants: Array.isArray(data.participants) ? data.participants : [],
      lastMessage: data.lastMessage || "",
      lastAtMs: toMillis(data.lastAt),
      messages
    });
  }
  threads.sort((a, b) => (b.lastAtMs || 0) - (a.lastAtMs || 0));
  return threads;
}

async function purgeFriendChats({ onlyExpired = true } = {}) {
  const inst = await ensureInitialized();
  if (!inst) return { deleted: 0 };
  const { collection, getDocs, deleteDoc, doc } = inst.fsMod;
  const now = Date.now();
  let deleted = 0;
  try {
    const threads = await getDocs(collection(inst.db, "friendChats"));
    for (const t of threads.docs) {
      const msgs = await getDocs(collection(inst.db, "friendChats", t.id, "messages"));
      let remaining = 0;
      for (const m of msgs.docs) {
        const expMs = toMillis(m.data()?.expiresAt);
        if (!onlyExpired || (expMs && expMs <= now)) {
          await deleteDoc(doc(inst.db, "friendChats", t.id, "messages", m.id));
          deleted += 1;
        } else {
          remaining += 1;
        }
      }
      if (!onlyExpired || remaining === 0) {
        await deleteDoc(doc(inst.db, "friendChats", t.id)).catch(() => {});
      }
    }
  } catch (_) {}
  return { deleted };
}

async function syncAuthorIdentityEverywhere(uid, { displayName, photoURL } = {}) {
  const inst = await ensureInitialized();
  if (!inst || !uid) return;
  const { collection, query, where, getDocs, doc, updateDoc, serverTimestamp } = inst.fsMod;
  const patch = {};
  if (typeof displayName === "string" && displayName.trim()) {
    patch.authorName = displayName.trim().slice(0, 80);
  }
  if (typeof photoURL === "string") {
    patch.authorPhotoURL = photoURL.slice(0, 149000);
  }
  if (!Object.keys(patch).length) return;

  // 1. Update publicProfiles/{uid}
  const pubPatch = {};
  if (patch.authorName) pubPatch.displayName = patch.authorName;
  if (typeof photoURL === "string") pubPatch.photoURL = patch.authorPhotoURL;
  await upsertPublicProfile(uid, pubPatch).catch(() => {});

  // 2. Propagate across Community posts
  try {
    const qPosts = query(collection(inst.db, "communityRecipes"), where("authorUid", "==", uid));
    const postSnap = await getDocs(qPosts);
    await Promise.all(
      postSnap.docs.map((pDoc) =>
        updateDoc(doc(inst.db, "communityRecipes", pDoc.id), {
          ...patch,
          updatedAt: serverTimestamp()
        }).catch(() => {})
      )
    );
  } catch (_) {}

  // 3. Propagate across past Worldchat messages
  try {
    const qWc = query(collection(inst.db, "worldChat"), where("uid", "==", uid));
    const wcSnap = await getDocs(qWc);
    await Promise.all(
      wcSnap.docs.map((mDoc) => updateDoc(doc(inst.db, "worldChat", mDoc.id), patch).catch(() => {}))
    );
  } catch (_) {}

  // 4. Propagate across sender's private Friendchat messages
  try {
    const qChats = query(collection(inst.db, "friendChats"), where("participants", "array-contains", uid));
    const cSnap = await getDocs(qChats);
    for (const cDoc of cSnap.docs) {
      const qMsgs = query(collection(inst.db, "friendChats", cDoc.id, "messages"), where("uid", "==", uid));
      const mSnap = await getDocs(qMsgs);
      await Promise.all(
        mSnap.docs.map((mDoc) =>
          updateDoc(doc(inst.db, "friendChats", cDoc.id, "messages", mDoc.id), patch).catch(() => {})
        )
      );
    }
  } catch (_) {}
}

async function updateUserDisplayName(user, newName, oldName = "") {
  const inst = await ensureInitialized();
  if (!inst || !user?.uid) throw new Error("Firebase is not connected.");
  const clean = String(newName || "").trim().slice(0, 60);
  if (!clean) throw new Error("Name cannot be empty.");
  if (inst.auth.currentUser) {
    await inst.authMod.updateProfile(inst.auth.currentUser, { displayName: clean });
  }
  const { doc, setDoc, collection, addDoc, serverTimestamp } = inst.fsMod;
  await setDoc(doc(inst.db, "users", user.uid), { displayName: clean, updatedAt: serverTimestamp() }, { merge: true });
  // Propagate across publicProfiles, Community posts, Worldchat, and private Friendchats!
  await syncAuthorIdentityEverywhere(user.uid, { displayName: clean, photoURL: user.photoURL });

  try {
    await addDoc(collection(inst.db, "adminNotifications"), {
      type: "name_change",
      uid: user.uid,
      email: String(user.email || "").slice(0, 254),
      oldName: String(oldName || user.displayName || "").slice(0, 120),
      newName: clean,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (_) {}
  return clean;
}

async function updateUserPhotoURL(user, photoDataUrl) {
  const inst = await ensureInitialized();
  if (!inst || !user?.uid) throw new Error("Firebase is not connected.");
  const { doc, setDoc, serverTimestamp } = inst.fsMod;
  const cleanPic = String(photoDataUrl || "").slice(0, 149000);
  // Overwrites photoURL in place so previous selfie is automatically replaced (zero wasted space!)
  await setDoc(
    doc(inst.db, "users", user.uid),
    { photoURL: cleanPic, updatedAt: serverTimestamp() },
    { merge: true }
  );
  // Propagate new avatar across publicProfiles, Community posts, Worldchat, and private Friendchats!
  await syncAuthorIdentityEverywhere(user.uid, { displayName: user.displayName || "Chef", photoURL: cleanPic });
}

async function adminUpdateUserDisplayName(targetUid, newName) {
  const inst = await ensureInitialized();
  if (!inst || !targetUid) throw new Error("Invalid user.");
  const clean = String(newName || "").trim().slice(0, 60);
  const { doc, updateDoc, serverTimestamp } = inst.fsMod;
  await updateDoc(doc(inst.db, "users", String(targetUid)), {
    displayName: clean,
    updatedAt: serverTimestamp()
  });
  await syncAuthorIdentityEverywhere(String(targetUid), { displayName: clean });
}

async function adminDeleteUserProfile(targetUid) {
  const inst = await ensureInitialized();
  if (!inst || !targetUid) throw new Error("Invalid user.");
  const { doc, deleteDoc } = inst.fsMod;
  await deleteDoc(doc(inst.db, "users", String(targetUid)));
  await deleteDoc(doc(inst.db, "publicProfiles", String(targetUid))).catch(() => {});
}

async function fetchAdminNotifications() {
  const inst = await ensureInitialized();
  if (!inst) return [];
  const { collection, query, orderBy, limit, getDocs } = inst.fsMod;
  const snap = await getDocs(
    query(collection(inst.db, "adminNotifications"), orderBy("createdAt", "desc"), limit(30))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAtMs: toMillis(d.data().createdAt) }));
}

async function deleteAdminNotification(id) {
  const inst = await ensureInitialized();
  if (!inst || !id) return;
  await inst.fsMod.deleteDoc(inst.fsMod.doc(inst.db, "adminNotifications", String(id)));
}

/* Worldchat (Real-Time 24h auto-expiring messages + quick reactions + compressed photos) */
function subscribeWorldChat(onUpdate, onError) {
  let unsub = () => {};
  ensureInitialized()
    .then((inst) => {
      if (!inst) {
        onError?.("Firebase not connected.");
        return;
      }
      const { collection, query, orderBy, limit, onSnapshot } = inst.fsMod;
      const q = query(collection(inst.db, "worldChat"), orderBy("createdAt", "desc"), limit(80));
      unsub = onSnapshot(
        q,
        (snap) => {
          const now = Date.now();
          const msgs = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data() || {};
            const expMs = toMillis(d.expiresAt);
            // Hide messages expired past 24 hours immediately
            if (expMs && expMs <= now) return;
            msgs.push({
              id: docSnap.id,
              uid: d.uid || "",
              authorName: d.authorName || "Chef",
              authorPhotoURL: d.authorPhotoURL || "",
              text: d.text || "",
              imageDataUrl: d.imageDataUrl || "",
              reactions: d.reactions && typeof d.reactions === "object" ? d.reactions : {},
              createdAtMs: toMillis(d.createdAt) || now,
              expiresAtMs: expMs
            });
          });
          msgs.reverse(); // Oldest -> newest like real game Worldchat
          onUpdate(msgs);
        },
        (err) => onError?.(err?.message || "Couldn't load Worldchat.")
      );
    })
    .catch((err) => onError?.(err?.message || "Couldn't connect Worldchat."));
  return () => unsub();
}

async function sendWorldChatMessage(user, text, avatarOverride = "", imageDataUrl = "") {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!user?.uid) throw new Error("Sign in to chat in Worldchat.");
  const clean = String(text || "").trim().slice(0, 400);
  const cleanImg = String(imageDataUrl || "").slice(0, 179000);
  if (!clean && !cleanImg) throw new Error("Type a message or attach a photo.");
  const { collection, addDoc, serverTimestamp, Timestamp } = inst.fsMod;
  const expiresAt = Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000);
  await addDoc(collection(inst.db, "worldChat"), {
    uid: user.uid,
    authorName: String(user.displayName || "Chef").slice(0, 80),
    authorPhotoURL: String(avatarOverride || user.photoURL || "").slice(0, 149000),
    text: clean,
    imageDataUrl: cleanImg,
    reactions: {},
    createdAt: serverTimestamp(),
    expiresAt
  });
}

async function purgeWorldChat({ onlyExpired = true } = {}) {
  const inst = await ensureInitialized();
  if (!inst) return { deleted: 0 };
  const { collection, getDocs, deleteDoc, doc } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "worldChat"));
  const now = Date.now();
  let deleted = 0;
  for (const d of snap.docs) {
    const expMs = toMillis(d.data()?.expiresAt);
    if (!onlyExpired || (expMs && expMs <= now)) {
      await deleteDoc(doc(inst.db, "worldChat", d.id));
      deleted += 1;
    }
  }
  // Also purge private Friendchat messages & attached images to save Firebase Spark storage!
  const fcRes = await purgeFriendChats({ onlyExpired });
  return { deleted: deleted + (fcRes?.deleted || 0), worldDeleted: deleted, friendDeleted: fcRes?.deleted || 0 };
}

async function deleteWorldChatMessage(msgId) {
  const inst = await ensureInitialized();
  if (!inst || !msgId) return;
  await inst.fsMod.deleteDoc(inst.fsMod.doc(inst.db, "worldChat", String(msgId)));
}

async function toggleWorldChatReaction(msgId, emoji, uid) {
  const inst = await ensureInitialized();
  if (!inst || !msgId || !uid) return;
  const { doc, runTransaction } = inst.fsMod;
  const ref = doc(inst.db, "worldChat", String(msgId));
  await runTransaction(inst.db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const reactions = { ...(snap.data().reactions || {}) };
    const list = Array.isArray(reactions[emoji]) ? [...reactions[emoji]] : [];
    const idx = list.indexOf(uid);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(uid);
    if (list.length) reactions[emoji] = list.slice(0, 200);
    else delete reactions[emoji];
    tx.update(ref, { reactions });
  });
}

function subscribeFriendChatSummaries(uid, onUpdate, onError) {
  let unsub = () => {};
  if (!uid) return () => {};
  ensureInitialized()
    .then((inst) => {
      if (!inst) return;
      const { collection, query, where, onSnapshot } = inst.fsMod;
      const q = query(collection(inst.db, "friendChats"), where("participants", "array-contains", String(uid)));
      unsub = onSnapshot(
        q,
        (snap) => {
          const out = [];
          snap.forEach((docSnap) => {
            const d = docSnap.data() || {};
            const otherUid = Array.isArray(d.participants) ? d.participants.find((p) => p !== uid) || "" : "";
            out.push({
              chatId: docSnap.id,
              otherUid,
              lastMessage: d.lastMessage || "",
              lastSenderUid: d.lastSenderUid || "",
              lastAtMs: toMillis(d.lastAt)
            });
          });
          onUpdate?.(out);
        },
        (err) => onError?.(err?.message || "")
      );
    })
    .catch(() => {});
  return () => unsub();
}

/* =========================================================
   V36: UNIFIED SOCIAL FEED (Privacy: public/friends/custom,
   72h expiring posts + permanent recipe-attached posts,
   reactions, inline comments & silent Admin full access)
   ========================================================= */
function normalizeFeedDoc(docSnap, now) {
  const d = docSnap.data() || {};
  const isPermanent = Boolean(d.isPermanent && d.recipe && typeof d.recipe === "object");
  const expMs = isPermanent ? 0 : toMillis(d.expiresAt);
  if (!isPermanent && expMs && expMs <= now) return null;
  return {
    id: docSnap.id,
    uid: d.uid || "",
    authorName: d.authorName || "Chef",
    authorPhotoURL: d.authorPhotoURL || "",
    text: d.text || "",
    imageDataUrl: d.imageDataUrl || "",
    privacy: d.privacy === "friends" || d.privacy === "custom" ? d.privacy : "public",
    allowedUids: Array.isArray(d.allowedUids) ? d.allowedUids : [],
    isPermanent,
    recipe: d.recipe && typeof d.recipe === "object" ? d.recipe : null,
    reactions: d.reactions && typeof d.reactions === "object" ? d.reactions : {},
    commentsCount: Number(d.commentsCount) || 0,
    createdAtMs: toMillis(d.createdAt) || now,
    expiresAtMs: expMs
  };
}

function subscribeFeedPosts(optsOrUpdate, maybeUpdate, maybeError) {
  let opts = {};
  let onUpdate = optsOrUpdate;
  let onError = maybeUpdate;
  if (typeof optsOrUpdate === "object" && optsOrUpdate !== null) {
    opts = optsOrUpdate;
    onUpdate = maybeUpdate;
    onError = maybeError;
  }
  const viewerUid = opts.viewerUid || "";
  const isAdmin = Boolean(opts.isAdmin);
  const maxPosts = Math.max(15, Math.min(120, Number(opts.limitCount) || 25));
  const unsubs = [];
  let active = true;
  const buckets = new Map();

  let emitTimer = null;
  const emitMerged = () => {
    if (!active) return;
    clearTimeout(emitTimer);
    emitTimer = setTimeout(() => {
      if (!active) return;
      const byId = new Map();
      buckets.forEach((list) => {
        list.forEach((item) => byId.set(item.id, item));
      });
      const merged = Array.from(byId.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate?.(merged);
    }, 80);
  };

  ensureInitialized()
    .then((inst) => {
      if (!inst || !active) {
        if (!inst) onError?.("Firebase not connected.");
        return;
      }
      const { collection, query, where, orderBy, limit, onSnapshot } = inst.fsMod;
      const attach = (key, q) => {
        const u = onSnapshot(
          q,
          (snap) => {
            const now = Date.now();
            const arr = [];
            snap.forEach((docSnap) => {
              const p = normalizeFeedDoc(docSnap, now);
              if (p) arr.push(p);
            });
            buckets.set(key, arr);
            emitMerged();
          },
          (err) => {
            if (key === "admin" || key === "public") {
              onError?.(err?.message || "Could not load Feed.");
            }
          }
        );
        unsubs.push(u);
      };

      if (isAdmin) {
        attach("admin", query(collection(inst.db, "feedPosts"), orderBy("createdAt", "desc"), limit(maxPosts)));
      } else {
        // Always subscribe to public posts (safe for Guests read-only!)
        attach("public", query(collection(inst.db, "feedPosts"), where("privacy", "==", "public"), limit(maxPosts)));
        if (viewerUid) {
          attach("mine", query(collection(inst.db, "feedPosts"), where("uid", "==", viewerUid), limit(40)));
          attach("shared", query(collection(inst.db, "feedPosts"), where("allowedUids", "array-contains", viewerUid), limit(maxPosts)));
        }
      }
    })
    .catch((err) => onError?.(err?.message || "Feed unavailable."));

  return () => {
    active = false;
    clearTimeout(emitTimer);
    unsubs.forEach((u) => { try { u(); } catch (_) {} });
  };
}

function sanitizeFeedRecipeSnapshot(recipe) {
  if (!recipe || typeof recipe !== "object" || !recipe.title) return null;
  const ings = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.slice(0, 40).map((i) => ({
        amount: i.amount ?? "",
        unit: String(i.unit || "g").slice(0, 16),
        name: String(i.name || "").slice(0, 120)
      }))
    : [];
  const steps = Array.isArray(recipe.steps)
    ? recipe.steps.slice(0, 30).map((s) => ({
        text: String(typeof s === "string" ? s : s.text || "").slice(0, 450),
        timerMinutes: Number(s?.timerMinutes) || 0,
        tip: String(s?.tip || "").slice(0, 220)
      }))
    : [];
  return {
    id: String(recipe.id || `feedrec-${Date.now()}`).slice(0, 100),
    title: String(recipe.title || "Untitled Dish").slice(0, 140),
    category: String(recipe.category || "Dinner").slice(0, 40),
    description: String(recipe.description || "").slice(0, 360),
    prepMinutes: Number(recipe.prepMinutes) || 0,
    cookMinutes: Number(recipe.cookMinutes) || 0,
    servings: Math.max(1, Number(recipe.servings) || 2),
    photo: String(recipe.photo || "").startsWith("data:") ? String(recipe.photo).slice(0, 90000) : String(recipe.photo || "").slice(0, 500),
    tags: Array.isArray(recipe.tags) ? recipe.tags.slice(0, 8).map((t) => String(t).slice(0, 32)) : [],
    ingredients: ings,
    steps,
    nutrition: recipe.nutrition && typeof recipe.nutrition === "object"
      ? {
          calories: Number(recipe.nutrition.calories) || 0,
          protein: Number(recipe.nutrition.protein) || 0,
          fat: Number(recipe.nutrition.fat) || 0,
          carbs: Number(recipe.nutrition.carbs) || 0,
          sugar: Number(recipe.nutrition.sugar) || 0
        }
      : null
  };
}

async function createFeedPost(user, { text = "", imageDataUrl = "", avatarOverride = "", privacy = "public", allowedUids = [], recipe = null } = {}) {
  const inst = await ensureInitialized();
  if (!inst) throw new Error("Firebase is not connected.");
  if (!user?.uid) throw new Error("Sign in to post on Feed.");
  const cleanText = String(text || "").trim().slice(0, 800);
  const cleanImg = String(imageDataUrl || "").slice(0, 179000);
  const cleanRecipe = sanitizeFeedRecipeSnapshot(recipe);
  if (!cleanText && !cleanImg && !cleanRecipe) {
    throw new Error("Write something, attach a photo, or attach a dish recipe.");
  }
  const cleanPrivacy = privacy === "friends" || privacy === "custom" ? privacy : "public";
  const cleanAllowed = Array.isArray(allowedUids)
    ? Array.from(new Set(allowedUids.filter((u) => typeof u === "string" && u.length > 0 && u !== user.uid))).slice(0, 100)
    : [];
  const isPermanent = Boolean(cleanRecipe);
  const { collection, addDoc, serverTimestamp, Timestamp } = inst.fsMod;
  const expiresAt = isPermanent ? null : Timestamp.fromMillis(Date.now() + 72 * 60 * 60 * 1000);
  const docPayload = {
    uid: user.uid,
    authorName: String(user.displayName || "Chef").slice(0, 80),
    authorPhotoURL: String(avatarOverride || user.photoURL || "").slice(0, 149000),
    text: cleanText,
    imageDataUrl: cleanImg,
    privacy: cleanPrivacy,
    allowedUids: cleanPrivacy === "public" ? [] : cleanAllowed,
    isPermanent,
    reactions: {},
    commentsCount: 0,
    createdAt: serverTimestamp(),
    expiresAt
  };
  if (cleanRecipe) docPayload.recipe = cleanRecipe;
  await addDoc(collection(inst.db, "feedPosts"), docPayload);
}

async function updateFeedPost(postId, patch = {}) {
  const inst = await ensureInitialized();
  if (!inst || !postId) return;
  const { doc, updateDoc } = inst.fsMod;
  const safe = {};
  if (typeof patch.text === "string") safe.text = patch.text.trim().slice(0, 800);
  if (patch.privacy === "public" || patch.privacy === "friends" || patch.privacy === "custom") {
    safe.privacy = patch.privacy;
    safe.allowedUids = patch.privacy === "public" ? [] : (Array.isArray(patch.allowedUids) ? patch.allowedUids.slice(0, 100) : []);
  }
  if (!Object.keys(safe).length) return;
  await updateDoc(doc(inst.db, "feedPosts", String(postId)), safe);
}

async function deleteFeedPost(postId) {
  const inst = await ensureInitialized();
  if (!inst || !postId) return;
  const { collection, getDocs, deleteDoc, doc } = inst.fsMod;
  try {
    const cSnap = await getDocs(collection(inst.db, "feedPosts", String(postId), "comments"));
    for (const c of cSnap.docs) {
      await deleteDoc(doc(inst.db, "feedPosts", String(postId), "comments", c.id)).catch(() => {});
    }
  } catch (_) {}
  await deleteDoc(doc(inst.db, "feedPosts", String(postId)));
}

async function toggleFeedReaction(postId, emoji, uid) {
  const inst = await ensureInitialized();
  if (!inst || !postId || !uid) return;
  const { doc, runTransaction } = inst.fsMod;
  const ref = doc(inst.db, "feedPosts", String(postId));
  await runTransaction(inst.db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const reactions = { ...(snap.data().reactions || {}) };
    const list = Array.isArray(reactions[emoji]) ? [...reactions[emoji]] : [];
    const idx = list.indexOf(uid);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(uid);
    if (list.length) reactions[emoji] = list.slice(0, 200);
    else delete reactions[emoji];
    tx.update(ref, { reactions });
  });
}

async function fetchFeedComments(postId) {
  const inst = await ensureInitialized();
  if (!inst || !postId) return [];
  const { collection, query, orderBy, limit, getDocs } = inst.fsMod;
  const snap = await getDocs(
    query(collection(inst.db, "feedPosts", String(postId), "comments"), orderBy("createdAt", "asc"), limit(100))
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAtMs: toMillis(d.data().createdAt) || Date.now()
  }));
}

async function addFeedComment(user, postId, text) {
  const inst = await ensureInitialized();
  if (!inst || !user?.uid || !postId) throw new Error("Sign in to comment.");
  const clean = String(text || "").trim().slice(0, 400);
  if (!clean) return;
  const { collection, addDoc, doc, updateDoc, increment, serverTimestamp } = inst.fsMod;
  await addDoc(collection(inst.db, "feedPosts", String(postId), "comments"), {
    uid: user.uid,
    authorName: String(user.displayName || "Chef").slice(0, 80),
    authorPhotoURL: String(user.photoURL || "").slice(0, 149000),
    text: clean,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(inst.db, "feedPosts", String(postId)), {
    commentsCount: increment(1)
  }).catch(() => {});
}

async function deleteFeedComment(postId, commentId) {
  const inst = await ensureInitialized();
  if (!inst || !postId || !commentId) return;
  const { doc, deleteDoc, updateDoc, increment } = inst.fsMod;
  await deleteDoc(doc(inst.db, "feedPosts", String(postId), "comments", String(commentId)));
  await updateDoc(doc(inst.db, "feedPosts", String(postId)), {
    commentsCount: increment(-1)
  }).catch(() => {});
}

async function migrateLegacyCommunityToFeed(user) {
  const inst = await ensureInitialized();
  if (!inst || !user?.uid) return { migrated: 0 };
  const { collection, getDocs, addDoc, serverTimestamp } = inst.fsMod;
  const [commSnap, feedSnap] = await Promise.all([
    getDocs(collection(inst.db, "communityRecipes")),
    getDocs(collection(inst.db, "feedPosts"))
  ]);
  const existingKeys = new Set();
  feedSnap.forEach((d) => {
    const data = d.data() || {};
    if (data.recipe?.title) {
      existingKeys.add(`${String(data.authorName || "").toLowerCase()}:${String(data.recipe.title).toLowerCase()}`);
    }
  });
  let migrated = 0;
  for (const d of commSnap.docs) {
    const cp = d.data() || {};
    if (!cp.title) continue;
    const key = `${String(cp.authorName || "").toLowerCase()}:${String(cp.title).toLowerCase()}`;
    if (existingKeys.has(key)) continue;
    const cleanRecipe = sanitizeFeedRecipeSnapshot({ id: d.id, ...cp });
    if (!cleanRecipe) continue;
    try {
      await addDoc(collection(inst.db, "feedPosts"), {
        uid: user.uid,
        authorName: String(cp.authorName || user.displayName || "FireRecipe Chef").slice(0, 80),
        authorPhotoURL: String(cp.authorPhotoURL || "").slice(0, 149000),
        text: String(cp.description || "").slice(0, 800),
        imageDataUrl: "",
        privacy: "public",
        allowedUids: [],
        isPermanent: true,
        recipe: cleanRecipe,
        reactions: {},
        commentsCount: 0,
        createdAt: serverTimestamp(),
        expiresAt: null
      });
      existingKeys.add(key);
      migrated += 1;
    } catch (err) {
      console.warn("Legacy recipe migration skipped:", cp.title, err?.message || err);
    }
  }
  return { migrated };
}

  async function purgeExpiredFeedPosts({ onlyExpired = true } = {}) {
  const inst = await ensureInitialized();
  if (!inst) return { deleted: 0 };
  const { collection, getDocs } = inst.fsMod;
  const snap = await getDocs(collection(inst.db, "feedPosts"));
  const now = Date.now();
  let deleted = 0;
  for (const d of snap.docs) {
    const data = d.data() || {};
    if (data.isPermanent) continue;
    const expMs = toMillis(data.expiresAt);
    if (!onlyExpired || (expMs && expMs <= now)) {
      await deleteFeedPost(d.id);
      deleted += 1;
    }
  }
  return { deleted };
}

window.FireRecipeCloud = {
  isConfigured: isFirebaseConfigured,
  init,
  checkIsAdmin,
  ensurePendingUserProfile,
  upsertPublicProfile,
  touchPublicPresence,
  backfillPublicProfilesFromUsers,
  fetchPublicProfiles,
  fetchFriendRelationships,
  sendFriendRequest,
  respondFriendRequest,
  removeFriendRelationship,
  fetchFriends,
  addFriend,
  removeFriend,
  getFriendChatId,
  subscribeFriendChat,
  subscribeFriendChatSummaries,
  subscribeFeedPosts,
  createFeedPost,
  updateFeedPost,
  migrateLegacyCommunityToFeed,
  deleteFeedPost,
  toggleFeedReaction,
  fetchFeedComments,
  addFeedComment,
  deleteFeedComment,
  purgeExpiredFeedPosts,
  sendFriendChatMessage,
  deleteFriendChatMessage,
  deleteWholeFriendChat,
  fetchAllFriendChatsForAdmin,
  fetchWorldChatForAdmin,
  purgeFriendChats,
  syncAuthorIdentityEverywhere,
  fetchAllUsersForAdmin,
  setUserApprovalStatus,
  updateUserDisplayName,
  updateUserPhotoURL,
  adminUpdateUserDisplayName,
  adminDeleteUserProfile,
  fetchAdminNotifications,
  deleteAdminNotification,
  subscribeWorldChat,
  sendWorldChatMessage,
  purgeWorldChat,
  deleteWorldChatMessage,
  toggleWorldChatReaction,
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  sendPasswordReset,
  signOutUser,
  pullUserCloudData,
  pushProfile,
  upsertRecipeDoc,
  deleteRecipeDoc,
  batchUploadRecipes,
  fetchCommunityPosts,
  fetchUserLikedPostIds,
  publishCommunityPost,
  submitAutoFilledForReview,
  fetchCommunitySubmissions,
  reviewCommunitySubmission,
  bulkReviewCommunitySubmissions,
  updateCommunityPostAsAdmin,
  deleteCommunityPost,
  toggleCommunityLike,
  reportCommunityPost,
  fetchCommunityReports,
  deleteCommunityReport,
  fetchStarterRecipes,
  upsertStarterRecipe,
  deleteStarterRecipe,
  fetchAppConfig,
  updateAppConfig
};

window.dispatchEvent(new CustomEvent("firerecipe:cloud-ready"));
