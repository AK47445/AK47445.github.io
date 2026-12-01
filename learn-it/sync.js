// Optional Google sign-in: syncs progress (finished lessons, XP, streak days, saved code) to Firestore,
// so it follows you across devices. Without sign-in everything still works and saves in this browser.
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
const configured = firebaseConfig && firebaseConfig.apiKey && !/PASTE/i.test(firebaseConfig.apiKey);
const V = "10.12.2";
let auth, db, fb = {}, user = null, pushTimer = null, pulling = false;

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 3200);
}

/* ---------- merging local + cloud ---------- */
function xpFor(done) {
  if (window.LearnIT.xpFor) return window.LearnIT.xpFor(done);
  const { TRACKS, XP } = window.LearnIT; let xp = 0;
  TRACKS.forEach((t) => t.lessons.forEach((l) => { if (done[`${t.id}/${l.id}`]) xp += XP[l.level]; }));
  return xp;
}
function merge(local, remote) {
  const done = { ...(remote.done || {}) };
  for (const [k, v] of Object.entries(local.done || {})) done[k] = done[k] ? Math.min(done[k], v) : v;
  const days = [...new Set([...(remote.days || []), ...(local.days || [])])].sort().slice(-400);
  const code = { ...(remote.code || {}), ...(local.code || {}) };
  return { done, days, code, xp: xpFor(done) };
}
function trimmed(p) {
  // keep the document comfortably under Firestore's 1 MB limit
  const code = {};
  for (const [k, v] of Object.entries(p.code || {})) if (typeof v === "string" && v.length <= 20000) code[k] = v;
  return { done: p.done || {}, days: (p.days || []).slice(-400), code, xp: p.xp || 0 };
}

/* ---------- cloud read / write ---------- */
async function push() {
  if (!user) return;
  try {
    setStatus("saving");
    await fb.setDoc(fb.doc(db, "learnit", user.uid), { ...trimmed(window.LearnIT.getProgress()), updatedAt: Date.now() });
    setStatus("saved");
  } catch (e) { setStatus("error"); }
}
function schedulePush() { if (!user || pulling) return; clearTimeout(pushTimer); setStatus("saving"); pushTimer = setTimeout(push, 1500); }
async function pull() {
  pulling = true;
  try {
    const snap = await fb.getDoc(fb.doc(db, "learnit", user.uid));
    const local = window.LearnIT.getProgress();
    const merged = snap.exists() ? merge(local, snap.data()) : merge(local, {});
    window.LearnIT.setProgress(merged);
    pulling = false;
    await push();
    const n = Object.keys(merged.done).length;
    toast(snap.exists() ? `Welcome back! Your progress is synced (${n} lesson${n === 1 ? "" : "s"} done).` : "Signed in. Your progress now saves to your Google account.");
  } catch (e) {
    pulling = false; setStatus("error");
    toast("Signed in, but your progress couldn't sync right now. It's still saved in this browser.");
  }
}

/* ---------- UI ---------- */
function setStatus(s) {
  const el = $("syncState"); if (!el) return;
  el.textContent = { saving: "Saving…", saved: "✓ Synced to your Google account", error: "Couldn't sync. Will retry on your next save" }[s] || "";
  el.className = "sync-state " + s;
}
function render() {
  const btn = $("signInBtn"), me = $("meBtn");
  btn.hidden = !!user; me.hidden = !user;
  document.querySelectorAll(".save-cta").forEach((e) => (e.hidden = !!user));
  if (user) {
    me.innerHTML = user.photoURL ? `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">` : (user.displayName || "?").trim()[0].toUpperCase();
    $("meName").textContent = user.displayName || "Signed in";
    $("meEmail").textContent = user.email || "";
  } else $("meMenu").hidden = true;
}
async function signIn() {
  try { await fb.signInWithPopup(auth, new fb.GoogleAuthProvider()); }
  catch (e) {
    if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(e.code)) await fb.signInWithRedirect(auth, new fb.GoogleAuthProvider());
    else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") toast("Couldn't sign you in. Please try again.");
  }
}

async function init() {
  if (!configured) return; // sign-in stays hidden until Firebase is connected
  const [app, a, f] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const fbApp = app.initializeApp(firebaseConfig);
  auth = a.getAuth(fbApp); db = f.getFirestore(fbApp);
  fb = { ...a, ...f };
  $("signInBtn").hidden = false;
  document.querySelectorAll(".save-cta").forEach((e) => (e.hidden = false));
  $("signInBtn").addEventListener("click", signIn);
  document.querySelectorAll("[data-signin]").forEach((b) => b.addEventListener("click", signIn));
  $("meBtn").addEventListener("click", (e) => { e.stopPropagation(); $("meMenu").hidden = !$("meMenu").hidden; });
  document.addEventListener("click", (e) => { if (!e.target.closest("#meMenu")) $("meMenu").hidden = true; });
  $("signOutBtn").addEventListener("click", async () => { await fb.signOut(auth); toast("Signed out. Your progress stays saved in this browser too."); });
  window.LearnIT.onSave = schedulePush;
  addEventListener("learnit:award", () => {
    if (user || sessionStorage.getItem("learnit-nudged")) return;
    sessionStorage.setItem("learnit-nudged", "1");
    setTimeout(() => toast("Nice! Sign in with Google (top right) to keep your progress on any device."), 2500);
  });
  fb.getRedirectResult(auth).catch(() => {});
  fb.onAuthStateChanged(auth, (u) => { user = u; render(); if (u) pull(); });
}

if (window.LearnIT) init().catch(() => {}); else addEventListener("learnit:ready", () => init().catch(() => {}), { once: true });
