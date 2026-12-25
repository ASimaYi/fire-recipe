# FireRecipe — Firebase Setup Guide (Free Spark Plan)

FireRecipe runs **100% free** on Firebase's **Spark Plan** (no credit card or billing required).

## 1. Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and create your project (currently **`firerecipe-8994d`**).

## 2. Enable Authentication (Email/Password)
1. **Build → Authentication → Sign-in method** → enable **Email/Password**.
2. **Authentication → Settings → Authorized domains** → make sure both `localhost` and **`asimayi.github.io`** are listed.

## 3. Publish Cloud Firestore Security Rules (Required for Community & Admin Studio)
1. Open **Build → Firestore Database → Rules**.
2. Copy the entire contents of [`firestore.rules`](./firestore.rules) in this repository, paste it into the editor, and click **Publish**.

These rules enforce:
- Private per-user isolation under `users/{uid}` and `users/{uid}/recipes/{recipeId}`.
- Public read + author/admin-controlled write for `communityRecipes/{postId}`.
- Atomic signed-in like markers under `communityRecipes/{postId}/likes/{uid}`.
- Admin-only moderation queue under `communityReports/{reportId}`.
- Admin-curated global defaults (`starterRecipes/{recipeId}`) and synced settings (`appConfig/global`).
- Zero client write access to `admins/{uid}` (prevents anyone from ever self-promoting).

## 4. Grant Yourself Admin Access (Unlocks In-App Admin Studio)
1. Open **Authentication → Users** in Firebase Console and copy your **User UID**.
2. Open **Firestore Database → Data** → click **Start collection**.
   - Collection ID: `admins`
   - Document ID: **paste your exact User UID**
   - Field: `role` (string) = `admin`
3. Click **Save**, then refresh FireRecipe — **Settings → Admin Studio** will appear automatically!

## 5. Review Reported Community Posts
You can review reported posts either:
- Right inside **FireRecipe → Settings → Admin Studio → Reports**, or
- Inside **Firebase Console → Firestore Database → Data → `communityReports`**.

---

### Free Spark Plan Limits (for reference)
- **Authentication:** 50,000+ monthly active users free
- **Firestore storage:** 1 GiB free
- **Daily Firestore quota:** 50,000 reads / 20,000 writes / 20,000 deletes per day
