// Home page extras: interactive network background, typing headline, and the scrolling topic strip.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LV = { b: "Beginner", i: "Intermediate", a: "Advanced", e: "Expert" };
import { mountVisuals } from "./visuals.js";
import { explainError, typoHint } from "./helper.js";

/* ---------- typing headline ---------- */
const WORDS = ["Python", "JavaScript", "Java", "SQL", "CSS Grid", "loops", "JOINs", "classes", "async", "algorithms"];
let wi = 0, typeTimer = null;
function typeLoop() {
  clearTimeout(typeTimer);
  const el = $("typed"); if (!el || $("home").hidden) return;
  if (still) { el.textContent = "to code"; return; }
  const word = WORDS[wi % WORDS.length]; let k = el.textContent.length, deleting = true;
  const step = () => {
    if ($("home").hidden) return;
    if (deleting) {
      k--; el.textContent = el.textContent.slice(0, k);
      if (k <= 0) { deleting = false; }
      typeTimer = setTimeout(step, 45);
    } else {
      k++; el.textContent = word.slice(0, k);
      if (k < word.length) typeTimer = setTimeout(step, 85 + Math.random() * 60);
      else { wi++; typeTimer = setTimeout(typeLoop, 1700); }
    }
  };
  typeTimer = setTimeout(step, 400);
}

/* ---------- interactive network background ---------- */
const cv = $("net"), ctx = cv.getContext("2d");
let W = 0, H = 0, dpr = 1, nodes = [], raf = 0;
const mouse = { x: -9999, y: -9999, tx: 0, ty: 0, px: 0, py: 0 };
function sizeNet() {
  const r = cv.parentElement.getBoundingClientRect();
  dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.min(140, Math.round((W * H) / 9000));
  nodes = Array.from({ length: n }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    z: 0.4 + Math.random() * 0.9,
  }));
}
function inkRGB() {
  const c = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
  const m = c.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? m.slice(1).map((h) => parseInt(h, 16)).join(",") : "120,120,120";
}
let rgb = inkRGB(), accent = "217,69,47";
new MutationObserver(() => { rgb = inkRGB(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
function frame() {
  raf = 0;
  if ($("home").hidden) return;
  ctx.clearRect(0, 0, W, H);
  // ease the parallax offset toward the mouse
  mouse.px += (mouse.tx - mouse.px) * 0.06; mouse.py += (mouse.ty - mouse.py) * 0.06;
  const R = 135, R2 = R * R, MR = 170;
  for (const p of nodes) {
    if (!still && p !== drag) { p.x += p.vx; p.y += p.vy; if (p.burst) { p.vx *= 0.985; p.vy *= 0.985; if (Math.hypot(p.vx, p.vy) < 0.3) { p.burst = 0.5; p.vx += (Math.random() - 0.5) * 0.05; p.vy += (Math.random() - 0.5) * 0.05; } } }
    if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
    if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    // nodes near the cursor drift gently away from it
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (p !== drag && d < MR && d > 0.1) { const f = (1 - d / MR) * 0.9; p.x += (dx / d) * f; p.y += (dy / d) * f; }
    p.sx = p.x + mouse.px * p.z * 26; p.sy = p.y + mouse.py * p.z * 26;
  }
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j], dx = a.sx - b.sx, dy = a.sy - b.sy, d2 = dx * dx + dy * dy;
      if (d2 < R2) {
        ctx.strokeStyle = `rgba(${rgb},${(1 - d2 / R2) * 0.32})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      }
    }
    const md = Math.hypot(a.sx - mouse.x, a.sy - mouse.y);
    if (md < MR) {
      ctx.strokeStyle = `rgba(${accent},${(1 - md / MR) * 0.55})`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    }
    ctx.fillStyle = md < MR ? `rgba(${accent},0.95)` : `rgba(${rgb},${0.35 + a.z * 0.4})`;
    ctx.beginPath(); ctx.arc(a.sx, a.sy, 1.4 + a.z * 1.4, 0, 7); ctx.fill();
  }
  if (!still) raf = requestAnimationFrame(frame);
}
function startNet() { if (!raf) raf = requestAnimationFrame(frame); }
const hero = cv.parentElement;
hero.addEventListener("pointermove", (e) => {
  const r = hero.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  mouse.tx = (mouse.x / r.width - 0.5) * 2; mouse.ty = (mouse.y / r.height - 0.5) * 2;
});
hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; mouse.tx = mouse.ty = 0; if (drag) drag = null; });

/* click the background to add dots; grab a dot and drag it */
let drag = null;
const onBackground = (e) => !e.target.closest("a, button, input, textarea, .hero3-in > *:not(.hero-stats)") || e.target === cv;
hero.addEventListener("pointerdown", (e) => {
  if (!onBackground(e)) return;
  const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  let best = null, bd = 22;
  for (const p of nodes) { const d = Math.hypot(p.sx - x, p.sy - y); if (d < bd) { bd = d; best = p; } }
  if (best) { drag = best; best.vx = best.vy = 0; hero.setPointerCapture(e.pointerId); hero.classList.add("dragging"); return; }
  for (let k = 0; k < 9; k++) {
    const ang = (k / 9) * Math.PI * 2 + Math.random() * 0.4, sp = 1.2 + Math.random() * 1.6;
    nodes.push({ x: x - mouse.px * 26, y: y - mouse.py * 26, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, z: 0.6 + Math.random() * 0.6, burst: 1 });
  }
  while (nodes.length > 230) nodes.splice(nodes.findIndex((p) => p.burst) >= 0 ? nodes.findIndex((p) => p.burst) : 0, 1);
  const hint = $("heroHint"); if (hint) hint.classList.add("used");
  startNet();
});
hero.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const r = hero.getBoundingClientRect();
  drag.x = e.clientX - r.left - mouse.px * drag.z * 26; drag.y = e.clientY - r.top - mouse.py * drag.z * 26;
});
const endDrag = () => { if (drag) { drag.vx = (Math.random() - 0.5) * 0.35; drag.vy = (Math.random() - 0.5) * 0.35; } drag = null; hero.classList.remove("dragging"); };
hero.addEventListener("pointerup", endDrag);
hero.addEventListener("pointercancel", endDrag);
addEventListener("resize", () => { if (!$("home").hidden) sizeNet(); });

/* ---------- scrolling strip of everything you can learn ---------- */
function snippet(code) {
  const lines = code.split("\n").filter((l) => l.trim() && !/^\s*(\/\/|#|--|<!--)/.test(l) && !/^(public class|\s*public static void main|\s*}\s*$)/.test(l)).slice(0, 3);
  const pad = Math.min(...lines.map((l) => l.match(/^\s*/)[0].length));
  return lines.map((l) => l.slice(pad)).join("\n");
}
function buildStrip() {
  const { TRACKS } = window.LearnIT;
  const all = TRACKS.flatMap((t) => t.lessons.map((l, i) => ({ t, l, i })));
  // interleave languages so each row mixes colors
  const mixed = [];
  const max = Math.max(...TRACKS.map((t) => t.lessons.length));
  for (let k = 0; k < max; k++) TRACKS.forEach((t) => { if (t.lessons[k]) mixed.push({ t, l: t.lessons[k], i: k }); });
  const card = ({ t, l, i }) => `<a class="tcard" href="#/${t.id}/${i + 1}" style="--c:${t.color}">
      <span class="tc-top"><i></i>${t.name}<em>${LV[l.level]}</em></span>
      <b>${esc(l.title)}</b>
      <pre>${esc(snippet(l.solution))}</pre>
      <span class="tc-learn">${l.learn.slice(0, 3).map(esc).join(" · ")}</span></a>`;
  const row = mixed.map(card).join("");
  $("stripA").innerHTML = row + row.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
  // keep a steady, readable speed however many lessons there are
  $("stripA").style.animationDuration = `${Math.round((mixed.length * 264) / 45)}s`;
  mountVisuals($("stripV"), TRACKS, esc);
  $("stripV").style.animationDuration = `${Math.round((12 * 434) / 38)}s`;
  void all;
}

/* ---------- "try it right now" playground ---------- */
const START = `const name = "Ayan";
console.log("Hello, " + name + "!");

for (let i = 1; i <= 3; i++) {
  console.log("Count: " + i);
}
`;
const GOALS = [
  { text: `Change <code>"Ayan"</code> to <b>your own name</b>`, ok: (out) => /^Hello, .+!$/m.test(out) && !/^Hello, Ayan!$/m.test(out) },
  { text: `Make it count all the way to <b>5</b>`, ok: (out) => /^Count: 5$/m.test(out) && /^Count: 4$/m.test(out) },
  { text: `Add a new line that logs some math, like <code>console.log(7 * 6);</code>`, ok: (out) => out.split("\n").some((l) => /^-?\d+(\.\d+)?$/.test(l.trim())) },
];
let pTimer = null, pWorker = null, pDone = new Set(), pWon = false;
function pRender(r, code) {
  const out = $("pOut");
  out.innerHTML = (r.stdout ? esc(r.stdout) : `<span class="dim">(nothing logged yet)</span>`) + (r.error ? `\n<span class="err">${esc(r.error)}</span>` : "");
  if (r.error) {
    const why = typoHint("javascript", r.error, ["name", "console", "log", "for", "let", "const"]) || explainError("javascript", r.error, code);
    if (why) out.insertAdjacentHTML("beforeend", `<div class="plain-err"><b>💬 What this means:</b> ${why}</div>`);
  }
  const text = r.error ? "" : r.stdout || "";
  GOALS.forEach((g, i) => {
    const li = $("pGoals").children[i], ok = g.ok(text);
    if (ok && !pDone.has(i)) { pDone.add(i); li.classList.add("done", "pop"); setTimeout(() => li.classList.remove("pop"), 600); }
  });
  if (pDone.size === GOALS.length && !pWon) {
    pWon = true;
    window.LearnIT && window.LearnIT.confetti && window.LearnIT.confetti("#E0A800");
    $("pWin").hidden = false;
    $("pWin").innerHTML = `<span>🎉</span><div><b>You just wrote real code.</b><p>Variables, loops and math. That's exactly how every programmer started. Keep the streak going:</p></div><a class="btn btn-big" href="#/javascript/1">Start the JavaScript track →</a>`;
  }
}
function pRun() {
  const code = $("pCode").value;
  if (pWorker) pWorker.terminate();
  const w = (pWorker = new Worker("js-worker.js"));
  $("pLive").classList.add("busy");
  const t = setTimeout(() => { w.terminate(); pRender({ stdout: "", error: "Stopped after 2 seconds. Is there a loop that never ends?" }, code); $("pLive").classList.remove("busy"); }, 2000);
  w.onmessage = (e) => { if (e.data.type !== "done") return; clearTimeout(t); w.terminate(); if (pWorker === w) pWorker = null; $("pLive").classList.remove("busy"); pRender(e.data, code); };
  w.postMessage({ id: 1, code, test: null });
}
function initPlay() {
  const ta = $("pCode");
  ta.value = START;
  $("pGoals").innerHTML = GOALS.map((g) => `<li><span class="chk"></span><span>${g.text}</span></li>`).join("");
  ta.addEventListener("input", () => { clearTimeout(pTimer); pTimer = setTimeout(pRun, 350); });
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); }
  });
  $("pReset").addEventListener("click", () => { ta.value = START; pRun(); });
  // run once when it first scrolls into view
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { pRun(); o.disconnect(); } }).observe($("play"));
}

/* ---------- "find your first language" quiz ---------- */
const QUIZ = [
  { q: "What sounds most exciting?", a: [
    ["🛡️", "Security, hacking and automating boring stuff", { python: 3 }],
    ["🌐", "Building websites and apps people can use", { javascript: 3, web: 2 }],
    ["📊", "Working with data and answering questions with it", { sql: 3, python: 1 }],
    ["🏢", "CS classes, Android, or big company software", { java: 3 }],
  ] },
  { q: "Have you written code before?", a: [
    ["🌱", "Never, I'm brand new", { lvl: 0, python: 1, web: 1 }],
    ["🙂", "A little, like a class or a tutorial", { lvl: 1 }],
    ["💪", "Yes, I'm comfortable with the basics", { lvl: 2 }],
  ] },
  { q: "How much time can you give it?", a: [
    ["☕", "About 10 minutes a day", { time: 0 }],
    ["📚", "A few hours a week", { time: 1 }],
    ["🔥", "As much as it takes", { time: 2 }],
  ] },
];
const WHY = {
  python: "Python reads almost like English, and it's what security analysts and data people use every day to automate work.",
  javascript: "JavaScript runs every website on the planet. You'll see your code do something on screen right away.",
  web: "HTML & CSS give you something you can see instantly: your own web page, styled exactly how you want.",
  sql: "SQL is short, powerful and in almost every IT and data job. You'll be answering real questions in your first lesson.",
  java: "Java is the language of CS courses and big enterprise systems, and it teaches you to be precise.",
};
let qStep = 0, qScore = {};
function quizRender() {
  $("qDots").innerHTML = QUIZ.map((_, i) => `<i class="${i < qStep ? "done" : i === qStep ? "on" : ""}"></i>`).join("");
  const body = $("qBody");
  if (qStep < QUIZ.length) {
    const Q = QUIZ[qStep];
    body.innerHTML = `<div class="q-anim"><p class="q-n">Question ${qStep + 1} of ${QUIZ.length}</p><h3>${Q.q}</h3><div class="q-opts">${Q.a.map((o, i) => `<button type="button" data-i="${i}"><span>${o[0]}</span>${o[1]}</button>`).join("")}</div>${qStep ? `<button type="button" class="q-back" data-back>← Back</button>` : ""}</div>`;
    return;
  }
  const { TRACKS } = window.LearnIT;
  const langs = ["python", "javascript", "web", "sql", "java"];
  const pick = langs.reduce((a, b) => ((qScore[b] || 0) > (qScore[a] || 0) ? b : a), "python");
  const t = TRACKS.find((x) => x.id === pick), lvl = qScore.lvl || 0;
  const startIdx = lvl === 2 ? t.lessons.findIndex((l) => l.level === "i") : 0;
  const per = ["one lesson a day", "three or four lessons a week", "a whole level every week or two"][qScore.time || 0];
  body.innerHTML = `<div class="q-anim q-result" style="--c:${t.color}">
    <p class="q-n">Your best first step</p>
    <h3><span class="badge">${esc(t.badge)}</span> Start with ${t.name}</h3>
    <p>${WHY[pick]}${lvl === 2 ? " Since you know the basics, skip ahead to the Intermediate lessons." : lvl === 0 ? " Every lesson explains things in plain English, so you won't get lost." : ""}</p>
    <p class="q-plan">📅 At your pace, that's about <b>${per}</b>.</p>
    <div class="q-cta"><a class="btn btn-big" href="#/${t.id}/${startIdx + 1}">Start ${t.name} lesson ${startIdx + 1} →</a><button type="button" class="btn btn-line" data-again>Retake</button></div></div>`;
}
function initQuiz() {
  $("qBody").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-again")) { qStep = 0; qScore = {}; return quizRender(); }
    if (b.hasAttribute("data-back")) { qStep = Math.max(0, qStep - 1); qScore = {}; qHist.pop(); qHist.forEach(addScore); return quizRender(); }
    if (b.dataset.i != null) { const add = QUIZ[qStep].a[+b.dataset.i][2]; qHist.push(add); addScore(add); qStep++; quizRender(); }
  });
  quizRender();
}
const qHist = [];
function addScore(add) { for (const [k, v] of Object.entries(add)) qScore[k] = k === "lvl" || k === "time" ? v : (qScore[k] || 0) + v; }

/* ---------- cards tilt toward the cursor; sections fade in as you scroll ---------- */
function initTilt() {
  if (still || !matchMedia("(hover: hover)").matches) return;
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest && e.target.closest(".lcard"); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
    c.style.setProperty("--mx", `${x * 100}%`); c.style.setProperty("--my", `${y * 100}%`);
  });
  document.addEventListener("pointerout", (e) => {
    const c = e.target.closest && e.target.closest(".lcard");
    if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
  });
}
const revealIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { threshold: 0.12 });
function initReveal() { document.querySelectorAll(".reveal").forEach((s) => (still ? s.classList.add("in") : revealIO.observe(s))); }

function onHome() { sizeNet(); startNet(); typeLoop(); }
function init() {
  buildStrip(); initPlay(); initQuiz(); initTilt(); initReveal();
  $("makerBtn").addEventListener("click", (e) => { e.preventDefault(); $("maker").scrollIntoView({ behavior: "smooth" }); });
  addEventListener("learnit:home", onHome);
  if (!$("home").hidden) onHome();
}
if (window.LearnIT) init(); else addEventListener("learnit:ready", init, { once: true });
