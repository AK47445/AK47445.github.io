// Quizzes and level tests.
// - Every lesson ends with a 3-question quiz (pass with 2 of 3 for +5 XP).
// - Every level ends with a 10-question test. Score 70% to unlock the next level (+50 XP).
//   You can take a test early to skip ahead, and anything you've already finished stays unlocked.
// Progress lives in the same `done` map as lessons ("quiz:python/print", "test:python/b"),
// so it syncs with Google sign-in without any database changes. Best scores stay in this browser.
import QPY from "./lessons/quiz/python.js";
import QJS from "./lessons/quiz/javascript.js";
import QJAVA from "./lessons/quiz/java.js";
import QWEB from "./lessons/quiz/web.js";
import QSQL from "./lessons/quiz/sql.js";

export const QUIZ = { python: QPY, javascript: QJS, java: QJAVA, web: QWEB, sql: QSQL };
export const LEVELS = ["b", "i", "a", "e"];
export const QUIZ_XP = 5, TEST_XP = 50, PASS = 0.7, TEST_LEN = 10;
export const quizKey = (t, l) => `quiz:${t.id}/${l.id}`;
export const testKey = (t, lv) => `test:${t.id}/${lv}`;

let A; // app hooks: { $, esc, getP, save, LEVEL_NAME, XP, confetti, toast, renderTabs, renderStats, bumpStats, today }
export function initExams(api) { A = api; }

/* ---------- best scores (this browser only) ---------- */
const SK = "learnit-scores-v1";
let scores = {}; try { scores = JSON.parse(localStorage.getItem(SK) || "{}"); } catch (e) {}
const best = (k) => scores[k];
function record(k, pct) { if (!(k in scores) || pct > scores[k]) { scores[k] = pct; try { localStorage.setItem(SK, JSON.stringify(scores)); } catch (e) {} } }

/* ---------- helpers ---------- */
function shuffle(a, r = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// show a question with its choices in a random order; remember which one is right
function prep(q, extra = {}) {
  const order = shuffle(q[1].map((_, i) => i));
  return { q: q[0], choices: order.map((i) => q[1][i]), right: order.indexOf(q[2]), why: q[3], ...extra };
}
const levelLessons = (t, lv) => t.lessons.map((l, i) => ({ l, i })).filter((x) => x.l.level === lv);
const isDone = (k) => !!A.getP().done[k];
function grant(key, xp) {
  const P = A.getP();
  if (P.done[key]) return false;
  P.done[key] = Date.now(); P.xp += xp;
  if (!P.days.includes(A.today())) P.days.push(A.today());
  A.save(); A.renderStats(); A.bumpStats();
  return true;
}

/* ---------- unlocking ---------- */
export function levelUnlocked(t, lv) {
  const k = LEVELS.indexOf(lv);
  if (k <= 0) return true;
  // passing the previous level's test (or any test from here up) opens it
  if (LEVELS.slice(k - 1).some((x) => isDone(testKey(t, x)))) return true;
  // grandfather: anything already finished at this level or above keeps it open
  return t.lessons.some((l) => LEVELS.indexOf(l.level) >= k && isDone(`${t.id}/${l.id}`));
}
// where "Next" should go from lesson i
export function nextTarget(t, i) {
  const cur = t.lessons[i], nxt = t.lessons[i + 1];
  if (!nxt) return { hash: isDone(testKey(t, cur.level)) ? `#/${t.id}/tests` : `#/${t.id}/test/${cur.level}`, label: isDone(testKey(t, cur.level)) ? "See your tests →" : `Final test →` };
  if (nxt.level !== cur.level && !isDone(testKey(t, cur.level))) return { hash: `#/${t.id}/test/${cur.level}`, label: `Take the ${A.LEVEL_NAME[cur.level]} test →` };
  return { hash: `#/${t.id}/${i + 2}`, label: "Next →" };
}

/* ---------- sidebar extras ---------- */
export function sideTestItem(t, lv) {
  const k = testKey(t, lv), passed = isDone(k), b = best(k);
  return `<a class="litem ltest${passed ? " done" : ""}" href="#/${t.id}/test/${lv}"><span class="dot">${passed ? "✓" : "📝"}</span>${A.LEVEL_NAME[lv]} test${b != null ? `<em>${Math.round(b * 100)}%</em>` : ""}</a>`;
}
export function lockCard(t, lv) {
  const prev = LEVELS[LEVELS.indexOf(lv) - 1];
  return `<div class="lockcard"><div class="lock-ico">🔒</div><h2>${A.LEVEL_NAME[lv]} is locked</h2>
    <p>Pass the <b>${A.LEVEL_NAME[prev]} test</b> to unlock it: ${TEST_LEN} questions, and you need ${Math.ceil(TEST_LEN * PASS)} right. Already know this stuff? Take the test now and skip ahead.</p>
    <div class="lock-cta"><a class="btn btn-big" href="#/${t.id}/test/${prev}">Take the ${A.LEVEL_NAME[prev]} test →</a><a class="btn btn-line" href="#/${t.id}/tests">See all tests</a></div></div>`;
}

/* ---------- end-of-lesson quiz ---------- */
let lq = null;
export function renderLessonQuiz(t, l, box) {
  const qs = (QUIZ[t.id] || {})[l.id];
  if (!qs) { box.hidden = true; return; }
  box.hidden = false;
  lq = { t, l, box, items: qs.map((q) => prep(q)), picks: [], earned: false };
  drawLessonQuiz();
}
function drawLessonQuiz() {
  const { t, l, box, items, picks } = lq, k = quizKey(t, l), passed = isDone(k), b = best(k);
  const answered = picks.filter((p) => p != null).length, score = picks.filter((p, i) => p === items[i].right).length;
  const done = answered === items.length;
  box.innerHTML = `<div class="lq-h"><span>🧠</span><div><b>Quick quiz</b><small>${items.length} questions · ${passed ? `passed ✓${b != null ? ` · best ${Math.round(b * items.length)}/${items.length}` : ""}` : `get ${Math.ceil(items.length * 2 / 3)} right for +${QUIZ_XP} XP`}</small></div></div>` +
    items.map((q, i) => {
      const p = picks[i];
      return `<div class="lq-q${p != null ? (p === q.right ? " ok" : " no") : ""}"><p><b>${i + 1}.</b> ${q.q}</p><div class="lq-opts">${q.choices.map((c, j) =>
        `<button type="button" data-q="${i}" data-c="${j}" ${p != null ? "disabled" : ""} class="${p != null && j === q.right ? "right" : ""}${p === j && j !== q.right ? " wrong" : ""}">${c}</button>`).join("")}</div>` +
        (p != null ? `<div class="lq-why">${p === q.right ? "✅ Correct." : "❌ Not quite."} ${q.why}</div>` : "") + `</div>`;
    }).join("") +
    (done ? `<div class="lq-end ${score >= 2 ? "pass" : "fail"}"><b>${score}/${items.length}</b> ${score === items.length ? "Perfect!" : score >= 2 ? "Nice, you passed." : "Read the lesson once more and try again."}
      ${lq.earned ? `<span class="lq-xp">+${QUIZ_XP} XP</span>` : ""}<button type="button" class="btn btn-line" data-retry>Try again</button></div>` : "");
}
document.addEventListener("click", (e) => {
  if (!lq || !lq.box.contains(e.target)) return;
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-retry")) { lq.items = QUIZ[lq.t.id][lq.l.id].map((q) => prep(q)); lq.picks = []; lq.earned = false; drawLessonQuiz(); return; }
  if (b.dataset.q == null) return;
  lq.picks[+b.dataset.q] = +b.dataset.c;
  const answered = lq.picks.filter((p) => p != null).length;
  if (answered === lq.items.length) {
    const score = lq.picks.filter((p, i) => p === lq.items[i].right).length, k = quizKey(lq.t, lq.l);
    record(k, score / lq.items.length);
    if (score >= 2 && grant(k, QUIZ_XP)) { lq.earned = true; A.toast(`Quiz passed! +${QUIZ_XP} XP`); }
    if (score === lq.items.length) A.confetti(lq.t.color);
  }
  drawLessonQuiz();
});

/* ---------- level test ---------- */
let ex = null;
function showView(t) {
  A.$("home").hidden = true; A.$("lesson").hidden = true; A.$("exam").hidden = false;
  document.body.classList.remove("in-lesson");
  A.renderTabs(t.id); A.renderStats();
  A.$("exam").style.setProperty("--c", t.color);
  window.scrollTo(0, 0);
}
export function showTest(t, lv) {
  showView(t);
  document.title = `${A.LEVEL_NAME[lv]} test · ${t.name} · Learn IT the Real Way`;
  const pool = levelLessons(t, lv).flatMap(({ l, i }) => ((QUIZ[t.id] || {})[l.id] || []).map((q) => ({ q, l, i })));
  // spread the questions across lessons: one from each lesson first, then fill up
  const byLesson = {}; shuffle(pool).forEach((x) => (byLesson[x.l.id] = byLesson[x.l.id] || []).push(x));
  const picked = []; let round = 0;
  while (picked.length < Math.min(TEST_LEN, pool.length)) { for (const id of shuffle(Object.keys(byLesson))) { const x = byLesson[id][round]; if (x && picked.length < TEST_LEN) picked.push(x); } round++; }
  ex = { t, lv, items: shuffle(picked).map((x) => prep(x.q, { l: x.l, i: x.i })), picks: [], at: -1 };
  drawTest();
}
function drawTest() {
  const { t, lv, items, picks, at } = ex, k = testKey(t, lv), passed = isDone(k), b = best(k);
  const need = Math.ceil(items.length * PASS), name = A.LEVEL_NAME[lv], last = lv === LEVELS[LEVELS.length - 1];
  const head = `<div class="ex-crumb"><a href="#/${t.id}/tests">← ${t.name} tests</a></div>`;
  let html;
  if (at === -1) {
    html = `${head}<div class="ex-card ex-intro"><span class="ex-badge">${last ? "🏆 Final test" : `📝 ${name} test`}</span>
      <h1>${t.name}: ${name} test</h1>
      <p>${items.length} multiple-choice questions from the ${name} lessons. Get <b>${need} right</b> to pass${last ? ` and finish the ${t.name} track` : ` and unlock <b>${A.LEVEL_NAME[LEVELS[LEVELS.indexOf(lv) + 1]]}</b>`}.</p>
      <ul class="ex-rules"><li>⏱️ No time limit</li><li>🔁 Retake as often as you like</li><li>⭐ +${TEST_XP} XP the first time you pass</li></ul>
      ${passed ? `<p class="ex-note">✓ You already passed this one${b != null ? ` (best ${Math.round(b * 100)}%)` : ""}. Want to try for a better score?</p>` : b != null ? `<p class="ex-note">Your best so far: ${Math.round(b * 100)}%.</p>` : ""}
      <button type="button" class="btn btn-big" data-start>Start the test</button></div>`;
  } else if (at < items.length) {
    const q = items[at], p = picks[at];
    html = `${head}<div class="ex-card"><div class="ex-prog"><span style="width:${(at / items.length) * 100}%"></span></div>
      <p class="ex-n">Question ${at + 1} of ${items.length}</p><h2 class="ex-q">${q.q}</h2>
      <div class="ex-opts">${q.choices.map((c, j) => `<button type="button" data-c="${j}" class="${p === j ? "sel" : ""}"><span>${"ABCD"[j]}</span>${c}</button>`).join("")}</div>
      <div class="ex-nav"><button type="button" class="btn btn-line" data-back ${at === 0 ? "disabled" : ""}>← Back</button>
      <button type="button" class="btn btn-big" data-next ${p == null ? "disabled" : ""}>${at === items.length - 1 ? "Finish test" : "Next →"}</button></div></div>`;
  } else {
    const score = picks.filter((p, i) => p === items[i].right).length, pct = score / items.length, ok = pct >= PASS;
    const nextLv = LEVELS[LEVELS.indexOf(lv) + 1], firstNext = nextLv ? t.lessons.findIndex((l) => l.level === nextLv) : -1;
    const wrong = items.map((q, i) => ({ q, p: picks[i] })).filter((x) => x.p !== x.q.right);
    html = `${head}<div class="ex-card ex-result ${ok ? "pass" : "fail"}">
      <div class="ex-ring" style="--p:${pct * 100}"><b>${score}/${items.length}</b><small>${Math.round(pct * 100)}%</small></div>
      <h1>${ok ? (last ? `You finished ${t.name}! 🏆` : "You passed! 🎉") : "Almost there"}</h1>
      <p>${ok ? (last ? `That's every level of ${t.name}, from your first line to expert-level code. Seriously impressive.` : `<b>${A.LEVEL_NAME[nextLv]}</b> is unlocked. Keep the momentum going.`) : `You need ${need} out of ${items.length} to pass. Review the questions below, brush up on those lessons, and try again. You've got this.`}</p>
      <div class="ex-cta">${ok && firstNext >= 0 ? `<a class="btn btn-big" href="#/${t.id}/${firstNext + 1}">Start ${A.LEVEL_NAME[nextLv]} →</a>` : ""}
        ${ok && last ? `<a class="btn btn-big" href="#/">Pick another language →</a>` : ""}
        <button type="button" class="btn ${ok ? "btn-line" : "btn-big"}" data-retake>${ok ? "Retake" : "Try again"}</button></div>
      ${wrong.length ? `<div class="ex-review"><h3>Review what you missed</h3>${wrong.map(({ q, p }) => `<div class="ex-miss"><p>${q.q}</p>
        <div class="ex-ans">${p != null ? `<span class="no">Your answer: ${q.choices[p]}</span>` : ""}<span class="ok">Correct: ${q.choices[q.right]}</span></div>
        <p class="ex-why">${q.why} <a href="#/${t.id}/${q.i + 1}">Review “${A.esc(q.l.title)}” →</a></p></div>`).join("")}</div>` : `<p class="ex-perfect">Perfect score. Not a single miss. 🔥</p>`}</div>`;
  }
  A.$("examIn").innerHTML = html;
}
document.addEventListener("click", (e) => {
  if (!ex || A.$("exam").hidden || !A.$("examIn").contains(e.target)) return;
  const b = e.target.closest("button"); if (!b) return;
  if (b.hasAttribute("data-start")) { ex.at = 0; return drawTest(); }
  if (b.hasAttribute("data-retake")) return showTest(ex.t, ex.lv);
  if (b.dataset.c != null) { ex.picks[ex.at] = +b.dataset.c; return drawTest(); }
  if (b.hasAttribute("data-back")) { ex.at = Math.max(0, ex.at - 1); return drawTest(); }
  if (b.hasAttribute("data-next")) {
    ex.at++;
    if (ex.at === ex.items.length) {
      const score = ex.picks.filter((p, i) => p === ex.items[i].right).length, pct = score / ex.items.length, k = testKey(ex.t, ex.lv);
      record(k, pct);
      if (pct >= PASS) { if (grant(k, TEST_XP)) A.toast(`Test passed! +${TEST_XP} XP`); A.confetti(ex.t.color); }
    }
    drawTest(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
});
document.addEventListener("keydown", (e) => {
  if (!ex || A.$("exam").hidden || ex.at < 0 || ex.at >= ex.items.length) return;
  const n = "1234abcd".indexOf(e.key.toLowerCase());
  if (n >= 0 && (n % 4) < ex.items[ex.at].choices.length) { ex.picks[ex.at] = n % 4; drawTest(); }
  if (e.key === "Enter" && ex.picks[ex.at] != null) A.$("examIn").querySelector("[data-next]").click();
});

/* ---------- per-language hub: all quizzes and tests ---------- */
export function showHub(t) {
  showView(t); ex = null;
  document.title = `${t.name} quizzes & tests · Learn IT the Real Way`;
  const P = A.getP();
  const quizzesPassed = t.lessons.filter((l) => P.done[quizKey(t, l)]).length;
  const testsPassed = LEVELS.filter((lv) => P.done[testKey(t, lv)]).length;
  A.$("examIn").innerHTML = `<div class="hub-head"><span class="eyebrow">${t.name}</span><h1>Quizzes &amp; tests</h1>
    <p>Every lesson ends with a quick ${QUIZ.python.print.length}-question quiz. Every level ends with a test: score ${Math.round(PASS * 100)}% to unlock the next one.</p>
    <div class="hub-stats"><div><b>${quizzesPassed}/${t.lessons.length}</b><span>quizzes passed</span></div><div><b>${testsPassed}/${LEVELS.length}</b><span>level tests passed</span></div></div></div>
    <div class="hub-levels">${LEVELS.map((lv) => {
      const open = levelUnlocked(t, lv), k = testKey(t, lv), passed = !!P.done[k], b = best(k), ls = levelLessons(t, lv);
      return `<section class="hub-lv ${open ? "" : "locked"}"><div class="hub-lv-h"><h2>${open ? "" : "🔒 "}${A.LEVEL_NAME[lv]}</h2><span>${ls.filter(({ l }) => P.done[`${t.id}/${l.id}`]).length}/${ls.length} lessons</span></div>
        <div class="hub-test ${passed ? "pass" : ""}"><div><b>${passed ? "✓ " : "📝 "}${A.LEVEL_NAME[lv]} test</b><small>${passed ? `Passed${b != null ? ` · best ${Math.round(b * 100)}%` : ""}` : b != null ? `Best ${Math.round(b * 100)}% · need ${Math.round(PASS * 100)}%` : `${TEST_LEN} questions · need ${Math.round(PASS * 100)}%`}</small></div>
          <a class="btn ${passed ? "btn-line" : "btn-ink"}" href="#/${t.id}/test/${lv}">${passed ? "Retake" : open ? "Take test" : "Test out"}</a></div>
        <ul class="hub-quizzes">${ls.map(({ l, i }) => { const qk = quizKey(t, l), qb = best(qk), qp = !!P.done[qk];
          return `<li class="${qp ? "pass" : ""}"><a href="#/${t.id}/${i + 1}/quiz"><span class="hq-dot">${qp ? "✓" : i + 1}</span>${A.esc(l.title)}<em>${qb != null ? `${Math.round(qb * 3)}/3` : open ? "quiz" : "🔒"}</em></a></li>`; }).join("")}</ul></section>`;
    }).join("")}</div>`;
}
