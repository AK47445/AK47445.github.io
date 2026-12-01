import python from "./lessons/python.js";
import javascript from "./lessons/javascript.js";
import java from "./lessons/java.js";
import web from "./lessons/web.js";
import sql from "./lessons/sql.js";

const TRACKS = [python, javascript, java, web, sql];
const BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
const XP = { b: 10, i: 20, a: 30, e: 40 };
const LEVEL_NAME = { b: "Beginner", i: "Intermediate", a: "Advanced", e: "Expert" };
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------------- progress (saved in this browser) ---------------- */
const KEY = "learnit-progress-v1";
let P = { done: {}, xp: 0, days: [], code: {} };
try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} if (window.LearnIT && window.LearnIT.onSave) window.LearnIT.onSave(); };
const today = () => new Date().toISOString().slice(0, 10);
function streak() {
  const set = new Set(P.days); let n = 0; const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const doneCount = (t) => t.lessons.filter((l) => P.done[`${t.id}/${l.id}`]).length;
function renderStats() { $("xp").textContent = P.xp; $("streak").textContent = streak(); }

/* ---------------- theme ---------------- */
$("themeBtn").addEventListener("click", () => {
  const r = document.documentElement, n = r.getAttribute("data-theme") === "light" ? "dark" : "light";
  r.setAttribute("data-theme", n); try { localStorage.setItem("theme", n); } catch (e) {}
});

/* ---------------- language tabs ---------------- */
function renderTabs(active) {
  $("langTabs").innerHTML = TRACKS.map((t) =>
    `<a href="#/${t.id}" class="${t.id === active ? "on" : ""}" style="--c:${t.color}"><i></i>${t.name}</a>`).join("");
}

/* ---------------- routing ---------------- */
let track = null, lesson = null, idx = 0;
window.addEventListener("hashchange", route);
function route() {
  const [, tid, n] = location.hash.split("/");
  const t = BY_ID[tid];
  if (!t) { if (tid === "maker" || location.hash === "#maker") { showHome(); document.getElementById("maker").scrollIntoView({ behavior: "smooth" }); return; } return showHome(); }
  let i = parseInt(n, 10);
  if (!(i >= 1 && i <= t.lessons.length)) {
    const firstOpen = t.lessons.findIndex((l) => !P.done[`${t.id}/${l.id}`]);
    i = (firstOpen === -1 ? 0 : firstOpen) + 1;
    history.replaceState(null, "", `#/${t.id}/${i}`);
  }
  showLesson(t, i - 1);
  window.dispatchEvent(new CustomEvent("learnit:lesson"));
}

/* ---------------- home ---------------- */
function showHome() {
  $("lesson").hidden = true; $("home").hidden = false; renderTabs(null); renderStats();
  document.title = "Learn IT the Real Way · Python, JavaScript, Java, HTML/CSS and SQL";
  const total = TRACKS.reduce((a, t) => a + t.lessons.length, 0);
  const done = Object.keys(P.done).length;
  $("heroStats").innerHTML = `<div><b>${total}</b><span>lessons</span></div><div><b>${TRACKS.length}</b><span>languages</span></div><div><b>${done}</b><span>you've finished</span></div>`;
  $("langCards").innerHTML = TRACKS.map((t) => {
    const d = doneCount(t), pct = Math.round((d / t.lessons.length) * 100);
    return `<a class="lcard" href="#/${t.id}" style="--c:${t.color}">
      <span class="badge">${esc(t.badge)}</span><h3>${t.name}</h3><p>${t.blurb}</p>
      <div class="levels">${t.topics.map((x) => `<span>${x}</span>`).join("")}</div>
      <div class="bar"><span style="width:${pct}%"></span></div>
      <div class="meta"><span>${d} of ${t.lessons.length} done</span><span>${pct}%</span></div>
      <span class="go">${d === 0 ? "Start learning →" : d === t.lessons.length ? "Review →" : "Continue →"}</span></a>`;
  }).join("");
  if (!location.hash.includes("maker")) window.scrollTo(0, 0);
  window.dispatchEvent(new CustomEvent("learnit:home"));
}

/* ---------------- lesson view ---------------- */
function showLesson(t, i) {
  track = t; idx = i; lesson = t.lessons[i];
  $("home").hidden = true; $("lesson").hidden = false; renderTabs(t.id); renderStats();
  document.title = `${lesson.title} · ${t.name} · Learn IT the Real Way`;
  document.querySelector(".lesson").style.setProperty("--c", t.color);
  $("side").classList.remove("open");

  const d = doneCount(t);
  $("sideLang").innerHTML = `<i></i>${t.name}`;
  $("sideBar").style.width = `${(d / t.lessons.length) * 100}%`;
  $("sideCount").textContent = `${d} of ${t.lessons.length} lessons done`;
  let html = "", lastLv = "";
  t.lessons.forEach((l, j) => {
    if (l.level !== lastLv) { html += `<div class="lvl">${LEVEL_NAME[l.level]}</div>`; lastLv = l.level; }
    const done = P.done[`${t.id}/${l.id}`];
    html += `<a class="litem${j === i ? " on" : ""}${done ? " done" : ""}" href="#/${t.id}/${j + 1}"><span class="dot">${done ? "✓" : j + 1}</span>${esc(l.title)}</a>`;
  });
  $("sideList").innerHTML = html;

  $("crumb").innerHTML = `<span>${t.name}</span><span>·</span><span>Lesson ${i + 1} of ${t.lessons.length}</span><span class="lv ${lesson.level}">${LEVEL_NAME[lesson.level]} · +${XP[lesson.level]} XP</span>`;
  $("lTitle").textContent = lesson.title;
  $("lChips").innerHTML = lesson.learn.map((x) => `<span>${esc(x)}</span>`).join("");
  $("lExplain").innerHTML = lesson.body;
  $("lTask").innerHTML = lesson.task;
  $("prevBtn").disabled = i === 0;
  $("nextBtn").textContent = i === t.lessons.length - 1 ? "Back to all languages" : "Next →";

  $("edFile").textContent = t.file;
  setCode(P.code[`${t.id}/${lesson.id}`] ?? lesson.starter);
  $("hintBox").hidden = true; $("result").hidden = true;
  resetOutput();
  $("learn").scrollTop = 0; window.scrollTo(0, 0);
  if (t.id === "python") warmPython().catch(() => {});
  if (t.id === "sql") loadSqlJs().catch(() => {});
}
$("prevBtn").addEventListener("click", () => { if (idx > 0) location.hash = `#/${track.id}/${idx}`; });
$("nextBtn").addEventListener("click", () => { location.hash = idx < track.lessons.length - 1 ? `#/${track.id}/${idx + 2}` : "#/"; });
$("sideToggle").addEventListener("click", () => $("side").classList.toggle("open"));

/* ---------------- editor ---------------- */
const ta = $("code");
function setCode(s) { ta.value = s; syncGutter(); }
function syncGutter() {
  const n = ta.value.split("\n").length;
  $("gutter").textContent = Array.from({ length: n }, (_, k) => k + 1).join("\n");
  ta.style.height = "auto"; ta.style.height = Math.max(260, ta.scrollHeight) + "px";
}
ta.addEventListener("input", () => { syncGutter(); P.code[`${track.id}/${lesson.id}`] = ta.value; save(); });
ta.addEventListener("keydown", (e) => {
  const indent = track && track.id === "python" ? "    " : "  ";
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(false); return; }
  if (e.key === "Tab") {
    e.preventDefault();
    const s = ta.selectionStart, en = ta.selectionEnd;
    if (e.shiftKey) {
      const ls = ta.value.lastIndexOf("\n", s - 1) + 1;
      if (ta.value.slice(ls, ls + indent.length) === indent) { ta.setRangeText("", ls, ls + indent.length, "end"); }
    } else ta.setRangeText(indent, s, en, "end");
    ta.dispatchEvent(new Event("input")); return;
  }
  if (e.key === "Enter") {
    const s = ta.selectionStart, ls = ta.value.lastIndexOf("\n", s - 1) + 1, line = ta.value.slice(ls, s);
    let pad = line.match(/^\s*/)[0];
    if (/[:{(\[]\s*$/.test(line)) pad += indent;
    if (/^\s*<[a-z][^>/]*>\s*$/i.test(line) && !/<(br|img|input|meta|link|hr)/i.test(line)) pad += indent;
    e.preventDefault(); ta.setRangeText("\n" + pad, s, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input"));
  }
});
$("resetBtn").addEventListener("click", () => {
  setCode(lesson.starter); delete P.code[`${track.id}/${lesson.id}`]; save();
  $("result").hidden = true; resetOutput(); toast("Code reset to the starting point");
});
$("hintBtn").addEventListener("click", () => { $("hintBox").innerHTML = `💡 ${lesson.hint}`; $("hintBox").hidden = false; });
$("solBtn").addEventListener("click", () => {
  if (!confirm("Show the full solution? Try the hint first if you haven't.")) return;
  setCode(lesson.solution); P.code[`${track.id}/${lesson.id}`] = lesson.solution; save();
});
$("runBtn").addEventListener("click", () => run(false));
$("checkBtn").addEventListener("click", () => run(true));

/* ---------------- output helpers ---------------- */
function resetOutput() {
  const isWeb = track.id === "web", isSql = track.id === "sql";
  $("out").hidden = isWeb || isSql; $("preview").hidden = !isWeb; $("sqlOut").hidden = !isSql;
  $("outLabel").textContent = isWeb ? "Your page" : isSql ? "Query results" : "Output";
  $("out").innerHTML = `<span class="dim">Press Run to see what your code prints.</span>`;
  $("sqlOut").innerHTML = `<div class="msg">Press Run to query the practice database.</div>`;
  if (isWeb) $("preview").srcdoc = "";
  status("");
}
function status(s, busy) { const el = $("runStatus"); el.textContent = s; el.classList.toggle("busy", !!busy); }
function showResult(pass, title, msg) {
  const r = $("result");
  r.className = "result " + (pass ? "pass" : "fail");
  r.innerHTML = `<span style="font-size:22px">${pass ? "🎉" : "🤔"}</span><div><b>${esc(title)}</b>${msg ? `<p>${msg}</p>` : ""}</div>` +
    (pass ? `<button class="btn btn-ink" type="button" id="goNext">${idx < track.lessons.length - 1 ? "Next lesson →" : "Finish track"}</button>` : "");
  r.hidden = false;
  if (pass) $("goNext").onclick = () => $("nextBtn").click();
  r.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------------- run + check dispatcher ---------------- */
let running = false;
async function run(check) {
  if (running) return;
  running = true; $("runBtn").disabled = $("checkBtn").disabled = true; $("result").hidden = true;
  const code = ta.value;
  try {
    const r = await RUNNERS[track.id](code, check ? lesson.check : null);
    if (check) {
      if (r.pass) award();
      else showResult(false, "Not quite yet", r.msg || "Compare your output with what the task asks for, or open the hint.");
    }
  } catch (e) {
    $("out").innerHTML = `<span class="err">${esc(e.message || e)}</span>`;
  } finally {
    running = false; $("runBtn").disabled = $("checkBtn").disabled = false;
  }
}
function award() {
  const key = `${track.id}/${lesson.id}`, first = !P.done[key];
  if (first) {
    P.done[key] = Date.now(); P.xp += XP[lesson.level];
    if (!P.days.includes(today())) P.days.push(today());
    P.days = P.days.slice(-400); save();
    ["xp", "streak"].forEach((id) => { const s = $(id).parentElement; s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); });
  }
  renderStats(); confetti();
  if (first) window.dispatchEvent(new CustomEvent("learnit:award"));
  const d = doneCount(track);
  $("sideBar").style.width = `${(d / track.lessons.length) * 100}%`;
  $("sideCount").textContent = `${d} of ${track.lessons.length} lessons done`;
  const item = $("sideList").querySelectorAll(".litem")[idx];
  if (item) { item.classList.add("done"); item.querySelector(".dot").textContent = "✓"; }
  const lines = ["Nailed it.", "Clean work.", "That's it!", "Look at you go.", "Correct!"];
  showResult(true, lines[Math.floor(Math.random() * lines.length)],
    first ? `+${XP[lesson.level]} XP. ${d === track.lessons.length ? `You finished the whole ${track.name} track! 🏆` : ""}` : "You already finished this one. Nice refresher.");
}

/* ---------------- Python (Pyodide in a worker) ---------------- */
let pyWorker = null, pyReady = null, pyId = 0;
function warmPython() {
  if (pyWorker) return pyReady;
  pyWorker = new Worker("py-worker.js", { type: "module" });
  pyReady = new Promise((res, rej) => {
    pyWorker.onmessage = (e) => { if (e.data.type === "ready") res(); };
    pyWorker.onerror = (e) => { e.preventDefault && e.preventDefault(); killPython(); rej(new Error("Python couldn't load. Check your connection and refresh.")); };
  });
  return pyReady;
}
function killPython() { if (pyWorker) pyWorker.terminate(); pyWorker = null; pyReady = null; }
async function runPython(code, check) {
  status("Starting Python… (first run takes a few seconds)", true);
  await warmPython();
  status("Running…", true);
  const id = ++pyId;
  const r = await new Promise((res) => {
    const t = setTimeout(() => { killPython(); res({ timeout: true }); }, 10000);
    pyWorker.onmessage = (e) => { if (e.data.type === "done" && e.data.id === id) { clearTimeout(t); res(e.data); } };
    pyWorker.postMessage({ id, code, test: check ? check.test : null });
  });
  status("");
  if (r.timeout) {
    $("out").innerHTML = `<span class="err">Your code ran for more than 10 seconds, so it was stopped. Is there a loop that never ends?</span>`;
    return { pass: false, msg: "Your code didn't finish. Look for a loop that never stops." };
  }
  $("out").innerHTML = (r.stdout ? esc(r.stdout) : `<span class="dim">(nothing was printed)</span>`) + (r.error ? `\n<span class="err">${esc(r.error)}</span>` : "");
  if (!check) return {};
  if (r.error) return { pass: false, msg: "Your code hit an error. Read the red message in the output, fix that line and try again." };
  if (r.testError) return { pass: false, msg: esc(r.testError) };
  return { pass: true };
}

/* ---------------- SQL (sql.js) ---------------- */
const SQLJS = "https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/";
let SQL = null;
function loadSqlJs() {
  if (SQL) return Promise.resolve(SQL);
  return new Promise((res, rej) => {
    if (window.initSqlJs) return window.initSqlJs({ locateFile: (f) => SQLJS + f }).then((s) => res(SQL = s), rej);
    const s = document.createElement("script"); s.src = SQLJS + "sql-wasm.js";
    s.onload = () => window.initSqlJs({ locateFile: (f) => SQLJS + f }).then((x) => res(SQL = x), rej);
    s.onerror = () => rej(new Error("The SQL engine couldn't load. Check your connection and refresh."));
    document.head.appendChild(s);
  });
}
function freshDb() { const db = new SQL.Database(); db.run(sql.seed); return db; }
function tableHtml(r) {
  return `<table><thead><tr>${r.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
    r.values.slice(0, 200).map((row) => `<tr>${row.map((v) => `<td>${v === null ? '<span style="opacity:.5">NULL</span>' : esc(v)}</td>`).join("")}</tr>`).join("") +
    `</tbody></table><div class="rows">${r.values.length} row${r.values.length === 1 ? "" : "s"}</div>`;
}
const norm = (rows, ordered) => { const s = rows.map((r) => JSON.stringify(r.map((v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)))); return ordered ? s : s.sort(); };
async function runSql(code, check) {
  status("Loading the SQL engine…", true);
  await loadSqlJs(); status("");
  const db = freshDb();
  let results = [], error = null;
  try { results = db.exec(code); } catch (e) { error = e.message; }
  const box = $("sqlOut");
  box.innerHTML = (results.length ? results.map(tableHtml).join("") : (!error ? `<div class="msg">✓ Ran without errors. ${db.getRowsModified()} row(s) changed. (No SELECT results to show.)</div>` : "")) +
    (error ? `<div class="msg err">Error: ${esc(error)}</div>` : "");
  if (!check) { db.close(); return {}; }
  if (error) { db.close(); return { pass: false, msg: "Your SQL has an error. Read the red message, fix it and try again." }; }
  const ref = freshDb(); let want;
  try {
    if (check.verify) {
      ref.exec(lesson.solution);
      want = ref.exec(check.verify)[0] || { values: [] };
      const got = db.exec(check.verify)[0] || { values: [] };
      db.close(); ref.close();
      const ok = JSON.stringify(norm(got.values, true)) === JSON.stringify(norm(want.values, true));
      return ok ? { pass: true } : { pass: false, msg: "The data doesn't end up the way the task describes. Run it and compare the table with what's asked." };
    }
    const wr = ref.exec(lesson.solution); want = wr[wr.length - 1];
  } finally { try { ref.close(); } catch (e) {} }
  const got = results[results.length - 1];
  db.close();
  if (!got) return { pass: false, msg: "Your code didn't return any rows. This task needs a SELECT query." };
  if (got.values.length !== want.values.length) return { pass: false, msg: `Your query returned ${got.values.length} row(s), but the answer has ${want.values.length}.` };
  if (got.columns.length !== want.columns.length) return { pass: false, msg: `Your query returned ${got.columns.length} column(s), but the answer has ${want.columns.length}. Check which columns you SELECT.` };
  if (JSON.stringify(norm(got.values, check.ordered)) !== JSON.stringify(norm(want.values, check.ordered)))
    return { pass: false, msg: check.ordered ? "Right number of rows, but the values or the order don't match yet." : "Right number of rows, but some values don't match yet." };
  return { pass: true };
}

/* ---------------- HTML / CSS (live iframe) ---------------- */
async function runWeb(code, check) {
  const f = $("preview");
  const base = "<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d1d1f}</style>";
  await new Promise((res) => { f.onload = () => setTimeout(res, 120); f.srcdoc = base + code; });
  if (!check) return {};
  try {
    const r = check.fn(f.contentDocument, f.contentWindow);
    return r === true ? { pass: true } : { pass: false, msg: esc(r) };
  } catch (e) { return { pass: false, msg: "Something in your page couldn't be checked. Make sure the tags are closed properly." }; }
}

/* ---------------- Java (CheerpJ + javac, in the browser) ---------------- */
const CJ_LOADER = "https://cjrtnc.leaningtech.com/5.0/loader.js";
let cjReady = null;
function loadJava() {
  if (cjReady) return cjReady;
  cjReady = new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = CJ_LOADER;
    s.onload = async () => {
      try { await cheerpjInit({ status: "none" }); cheerpjCreateDisplay(-1, -1, $("cjDisplay")); res(); }
      catch (e) { rej(e); }
    };
    s.onerror = () => rej(new Error("Java couldn't load. Check your connection and refresh."));
    document.head.appendChild(s);
  }).catch((e) => { cjReady = null; throw e; });
  return cjReady;
}
const toolsJar = () => "/app" + location.pathname.replace(/[^/]*$/, "") + "tools.jar";
async function runJava(code, check) {
  status("Starting Java… (the first run can take 20–30 seconds)", true);
  $("out").innerHTML = `<span class="dim">Warming up the Java compiler in your browser…</span>`;
  await loadJava();
  const m = code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/);
  const cls = m ? m[1] : "Main";
  const con = $("console"); con.textContent = "";
  status("Compiling…", true);
  cheerpjAddStringFile(`/str/${cls}.java`, new TextEncoder().encode(code));
  const cp = `${toolsJar()}:/files/`;
  const compiled = await cheerpjRunMain("com.sun.tools.javac.Main", cp, `/str/${cls}.java`, "-d", "/files/");
  let out = con.textContent, ok = compiled === 0;
  if (ok) {
    con.textContent = ""; status("Running…", true);
    const exit = await Promise.race([cheerpjRunMain(cls, cp), new Promise((r) => setTimeout(() => r("timeout"), 15000))]);
    out = con.textContent;
    if (exit === "timeout") out += "\n[Stopped after 15 seconds. Is there a loop that never ends?]";
  }
  status("");
  out = out.replace(/\r/g, "").replace(/\n+$/, "");
  $("out").innerHTML = ok ? (out ? esc(out) : `<span class="dim">(nothing was printed)</span>`) : `<span class="err">${esc(out.replace(/\/str\//g, "")) || "Your code didn't compile."}</span>`;
  if (!check) return {};
  if (!ok) return { pass: false, msg: "Your code didn't compile. The red message tells you the line number and what Java expected." };
  const clean = (s) => s.split("\n").map((l) => l.trimEnd()).join("\n").trim();
  if (clean(out) === clean(check.expect)) return { pass: true };
  return { pass: false, msg: `Expected output:<br><code style="white-space:pre-wrap">${esc(check.expect)}</code>` };
}

/* ---------------- JavaScript (in a worker) ---------------- */
async function runJs(code, check) {
  status("Running…", true);
  const w = new Worker("js-worker.js");
  const r = await new Promise((res) => {
    const t = setTimeout(() => res({ timeout: true }), 5000);
    w.onmessage = (e) => { if (e.data.type === "done") { clearTimeout(t); res(e.data); } };
    w.onerror = (e) => { e.preventDefault && e.preventDefault(); clearTimeout(t); res({ error: e.message || "Your code couldn't run." }); };
    w.postMessage({ id: 1, code, test: check ? check.test : null });
  });
  w.terminate(); status("");
  if (r.timeout) {
    $("out").innerHTML = `<span class="err">Your code ran for more than 5 seconds, so it was stopped. Is there a loop that never ends, or a promise that never resolves?</span>`;
    return { pass: false, msg: "Your code didn't finish. Look for a loop that never stops." };
  }
  $("out").innerHTML = (r.stdout ? esc(r.stdout) : `<span class="dim">(nothing was logged)</span>`) + (r.error ? `\n<span class="err">${esc(r.error)}</span>` : "");
  if (!check) return {};
  if (r.error) return { pass: false, msg: "Your code hit an error. Read the red message in the output, fix that line and try again." };
  if (r.testError) return { pass: false, msg: esc(r.testError).replace(/\n/g, "<br>") };
  return { pass: true };
}

const RUNNERS = { python: runPython, javascript: runJs, sql: runSql, web: runWeb, java: runJava };

/* ---------------- toast + confetti ---------------- */
let tt;
function toast(m) { const t = $("toast"); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => (t.hidden = true), 2200); }
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("confetti"), ctx = cv.getContext("2d"), W = (cv.width = innerWidth), H = (cv.height = innerHeight);
  const cols = [track.color, "#46C37B", "#FFD166", "#FF6B5E", "#7C9CFF"];
  const ps = Array.from({ length: 130 }, () => ({ x: W * (0.3 + Math.random() * 0.4), y: H * 0.45, vx: (Math.random() - 0.5) * 16, vy: -8 - Math.random() * 12, s: 5 + Math.random() * 6, c: cols[(Math.random() * cols.length) | 0], r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4 }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p) => { p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - f / 110); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.restore(); });
    if (++f < 110) requestAnimationFrame(tick); else ctx.clearRect(0, 0, W, H);
  })();
}

renderStats();
route();
window.LearnIT = {
  TRACKS, XP, current: () => (lesson && !$("lesson").hidden ? { track, lesson, idx } : null),
  getProgress: () => P,
  // Replace progress (e.g. after merging with the cloud copy) and refresh whatever is on screen.
  setProgress: (next) => {
    P = Object.assign({ done: {}, xp: 0, days: [], code: {} }, next);
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
    renderStats();
    if (!$("lesson").hidden && track) {
      const keep = ta.value; showLesson(track, idx);
      if (P.code[`${track.id}/${lesson.id}`] === undefined) setCode(keep);
    } else if (!$("home").hidden) showHome();
  },
  onSave: null,
};
window.dispatchEvent(new CustomEvent("learnit:ready"));
