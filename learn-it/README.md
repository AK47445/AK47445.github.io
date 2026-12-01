
## Sign in with Google (optional progress sync)

Progress always saves in the visitor's browser. If `firebase-config.js` is filled in, a **Sign in to save** button appears and progress (finished lessons, XP, streak days, saved code) syncs to Firestore at `learnit/{uid}`, merging with whatever was already saved locally.

Setup (free Spark plan):
1. Create a Firebase project, add a Web app, and paste its config into `firebase-config.js`.
2. Authentication → Sign-in method → enable **Google**. Under Settings → Authorized domains, add `ayank.org`.
3. Firestore Database → create (production mode) and paste `firestore.rules` into the Rules tab.

Only the signed-in person can read or write their own document.
