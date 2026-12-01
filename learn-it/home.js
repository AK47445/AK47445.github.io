// Home page extras: interactive network background, typing headline, and the scrolling topic strip.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LV = { b: "Beginner", i: "Intermediate", a: "Advanced", e: "Expert" };
import { mountVisuals } from "./visuals.js";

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
    if (!still) { p.x += p.vx; p.y += p.vy; }
    if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
    if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
    // nodes near the cursor drift gently away from it
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < MR && d > 0.1) { const f = (1 - d / MR) * 0.9; p.x += (dx / d) * f; p.y += (dy / d) * f; }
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
hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; mouse.tx = mouse.ty = 0; });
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

function onHome() { sizeNet(); startNet(); typeLoop(); }
function init() {
  buildStrip();
  $("makerBtn").addEventListener("click", (e) => { e.preventDefault(); $("maker").scrollIntoView({ behavior: "smooth" }); });
  addEventListener("learnit:home", onHome);
  if (!$("home").hidden) onHome();
}
if (window.LearnIT) init(); else addEventListener("learnit:ready", init, { once: true });
