// The Practice page: every practice problem, filterable by language, difficulty and solved status.
import { DIFF } from "./practice/index.js";

let A; // hooks from app.js: { $, esc, getP, keyOf, PRACTICE, renderTabs, renderStats }
export function initPracticeUI(api) { A = api; }

const LS = "learnit-practice-lang";
const state = { diff: "all", status: "all", q: "" };
let lang = null;
try { lang = localStorage.getItem(LS); } catch (e) {}

function track(id) { return A.PRACTICE.find((t) => t.id === id) || A.PRACTICE[0]; }
const solved = (t, p) => !!A.getP().done[A.keyOf(t, p)];

export function showPractice(id) {
  const t = track(id || lang);
  lang = t.id; try { localStorage.setItem(LS, lang); } catch (e) {}
  A.$("home").hidden = true; A.$("lesson").hidden = true; A.$("exam").hidden = false;
  document.body.classList.remove("in-lesson");
  A.renderTabs("practice"); A.renderStats();
  A.$("exam").style.setProperty("--c", t.color);
  document.title = `${t.name} practice problems · Learn IT the Real Way`;
  draw(true);
}

function draw(scrollTop) {
  const t = track(lang), all = A.PRACTICE.flatMap((x) => x.lessons.map((p) => [x, p]));
  const totalSolved = all.filter(([x, p]) => solved(x, p)).length;
  const q = state.q.trim().toLowerCase();
  const list = t.lessons.map((p, i) => ({ p, i })).filter(({ p }) =>
    (state.diff === "all" || p.diff === state.diff) &&
    (state.status === "all" || (state.status === "solved") === solved(t, p)) &&
    (!q || (p.title + " " + p.tags.join(" ")).toLowerCase().includes(q)));
  const chip = (group, v, label) => `<button type="button" data-${group}="${v}" class="${state[group] === v ? "on" : ""}">${label}</button>`;
  const counts = (d) => t.lessons.filter((p) => d === "all" || p.diff === d).length;
  A.$("examIn").innerHTML = `
    <div class="pr-head"><span class="eyebrow">⚡ Practice</span><h1>Practice problems</h1>
      <p>Real coding challenges for every language, from warm-ups to interview-style problems. Your code runs and gets checked automatically, just like the lessons, and every problem earns XP.</p>
      <div class="hub-stats"><div><b>${totalSolved}/${all.length}</b><span>solved across all languages</span></div><div><b>${t.lessons.filter((p) => solved(t, p)).length}/${t.lessons.length}</b><span>${A.esc(t.name)} solved</span></div></div></div>
    <div class="pr-langs" role="tablist" aria-label="Language">${A.PRACTICE.map((x) => {
      const s = x.lessons.filter((p) => solved(x, p)).length;
      return `<a href="#/practice/${x.id}" class="${x.id === t.id ? "on" : ""}" style="--c:${x.color}" role="tab" aria-selected="${x.id === t.id}"><i></i>${A.esc(x.name)}<em>${s}/${x.lessons.length}</em></a>`;
    }).join("")}<span class="pr-keys">← → to flip</span></div>
    <div class="pr-filters">
      <div class="pr-chips">${chip("diff", "all", `All <em>${counts("all")}</em>`)}${["easy", "medium", "hard"].map((d) => chip("diff", d, `<span class="dd ${d}"></span>${DIFF[d].name} <em>${counts(d)}</em>`)).join("")}</div>
      <div class="pr-chips">${chip("status", "all", "Any")}${chip("status", "unsolved", "To do")}${chip("status", "solved", "Solved ✓")}</div>
      <input type="search" id="prSearch" placeholder="Search problems…" value="${A.esc(state.q)}" aria-label="Search problems">
      <button type="button" class="btn btn-ink" data-random>🎲 Random</button>
    </div>
    <div class="pr-grid">${list.length ? list.map(({ p, i }) => {
      const ok = solved(t, p);
      return `<a class="pcard${ok ? " solved" : ""}" href="#/practice/${t.id}/${i + 1}" style="--c:${t.color}">
        <div class="pc-top"><span class="diff ${p.diff}">${DIFF[p.diff].name}</span>${ok ? `<span class="pc-ok">✓ Solved</span>` : `<span class="pc-xp">+${DIFF[p.diff].xp} XP</span>`}</div>
        <b>${A.esc(p.title)}</b>
        <div class="pc-tags">${p.tags.map((g) => `<span>${A.esc(g)}</span>`).join("")}</div>
        <span class="pc-go">${ok ? "Solve again →" : "Solve →"}</span></a>`;
    }).join("") : `<div class="pr-empty">No problems match those filters. <button type="button" data-clear>Clear filters</button></div>`}</div>`;
  if (scrollTop) window.scrollTo(0, 0);
}

document.addEventListener("click", (e) => {
  if (!A || A.$("exam").hidden || !A.$("examIn").querySelector(".pr-head")) return;
  const b = e.target.closest("button"); if (!b || !A.$("examIn").contains(b)) return;
  if (b.dataset.diff) { state.diff = b.dataset.diff; draw(); }
  else if (b.dataset.status) { state.status = b.dataset.status; draw(); }
  else if (b.hasAttribute("data-clear")) { state.diff = state.status = "all"; state.q = ""; draw(); }
  else if (b.hasAttribute("data-random")) {
    const t = track(lang);
    const pool = t.lessons.map((p, i) => ({ p, i })).filter(({ p }) => (state.diff === "all" || p.diff === state.diff) && !solved(t, p));
    const pick = (pool.length ? pool : t.lessons.map((p, i) => ({ p, i })))[Math.floor(Math.random() * (pool.length || t.lessons.length))];
    location.hash = `#/practice/${t.id}/${pick.i + 1}`;
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "prSearch") return;
  state.q = e.target.value; draw();
  const s = A.$("prSearch"); s.focus(); s.setSelectionRange(s.value.length, s.value.length);
});
document.addEventListener("keydown", (e) => {
  if (!A || A.$("exam").hidden || !A.$("examIn").querySelector(".pr-head")) return;
  if (e.target.closest("input, textarea") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const ids = A.PRACTICE.map((x) => x.id), k = ids.indexOf(lang);
  location.hash = `#/practice/${ids[(k + (e.key === "ArrowRight" ? 1 : ids.length - 1)) % ids.length]}`;
});
