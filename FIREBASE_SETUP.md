# FireRecipe — Free Firebase Setup Guide (Spark Plan)

FireRecipe runs **100% free** on Firebase's **Spark Plan** (no credit card or billing required). Follow these 5 steps once to turn on accounts and cloud syncing across your phone and computer.

---

## Step 1: Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and sign in with Google.
2. Click **Create a project** → name it `firerecipe` (Google Analytics is optional — you can leave it off).
3. Wait ~15 seconds and click **Continue**.

## Step 2: Enable Authentication
1. In the left sidebar, go to **Build → Authentication** → click **Get started**.
2. Open the **Sign-in method** tab and enable:
   - **Email/Password** (leave "Email link" off)
   - **Google** (pick your support email and click **Save**)
3. Open **Settings → Authorized domains** → click **Add domain** and add:
   - `asimayi.github.io` (or your custom domain)
   - `localhost` is already allowed automatically for local testing.

## Step 3: Create Cloud Firestore & Paste Security Rules
1. In the left sidebar, go to **Build → Firestore Database** → click **Create database**.
2. Choose **Standard edition**, pick the location closest to you, and select **Start in production mode**.
3. Open the **Rules** tab, replace everything with the rules below, and click **Publish**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /recipes/{recipeId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

These rules guarantee that **each signed-in user can only read and write their own recipes and settings**.

## Step 4: Register Your Web App & Copy Keys
1. Click the gear icon (**Project settings**) → scroll to **Your apps** → click the **`</>` (Web)** icon.
2. Give it a nickname (e.g., `FireRecipe Web`) → click **Register app** (skip Firebase Hosting since you're using GitHub Pages).
3. Copy the `firebaseConfig` object values into [`firebase-config.js`](./firebase-config.js):

```js
export const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
```

> **Security Note:** Web Firebase keys identify your project — they are safe to commit in a public GitHub repo because your **Firestore Security Rules** enforce authentication and per-user isolation.

## Step 5: Push to GitHub Pages
Commit and push `firebase-config.js` to `main`. Refresh **https://asimayi.github.io/fire-recipe/** and the Account & Cloud Sync button in the header/Settings will immediately switch from *Setup Needed* to live **Email/Password + Google Sign-In**.

---

### Free Spark Plan Limits (for reference)
- **Authentication:** 50,000+ monthly active users free
- **Firestore storage:** 1 GiB free (thousands of recipes with compressed photos)
- **Daily Firestore quota:** 50,000 reads / 20,000 writes / 20,000 deletes per day
