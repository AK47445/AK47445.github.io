// Firebase web config for Learn IT's optional "Sign in with Google" progress sync.
// Until these are filled in, sign-in stays hidden and progress saves in each visitor's browser.
// These values are meant to be public; firestore.rules keeps each person's progress private to them.
export const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};
