// Runs a student's JavaScript off the main thread (an endless loop gets killed, not the page).
// console.log output is captured and formatted like Node does it.
function fmt(v, d = 0, top = false) {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (typeof v === "function") return v.toString().startsWith("class") ? `[class ${v.name || "anonymous"}]` : `[Function: ${v.name || "anonymous"}]`;
  if (v === null) return "null";
  if (v === undefined) return "undefined";
  if (typeof v === "bigint") return v + "n";
  if (typeof v === "symbol") return v.toString();
  if (typeof v !== "object") return String(v);
  if (d > 3) return Array.isArray(v) ? "[Array]" : "[Object]";
  if (Array.isArray(v)) return v.length ? `[ ${v.map((x) => fmt(x, d + 1)).join(", ")} ]` : "[]";
  if (v instanceof Map) return `Map(${v.size}) {${v.size ? " " + [...v].map(([k, x]) => `${fmt(k, d + 1)} => ${fmt(x, d + 1)}`).join(", ") + " " : ""}}`;
  if (v instanceof Set) return `Set(${v.size}) {${v.size ? " " + [...v].map((x) => fmt(x, d + 1)).join(", ") + " " : ""}}`;
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (v instanceof Promise) return "Promise { <pending> }";
  if (v instanceof Date) return v.toISOString();
  if (v instanceof RegExp) return String(v);
  const keys = Object.keys(v);
  const name = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + " " : "";
  if (!keys.length) return name + "{}";
  return `${name}{ ${keys.map((k) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${fmt(v[k], d + 1)}`).join(", ")} }`;
}

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const HEADER_LINES = 3; // "function anonymous(...\n) {\n" + "use strict" line

function where(e, codeLines) {
  const m = String((e && e.stack) || "").match(/<anonymous>:(\d+):\d+/);
  if (!m) return "";
  const line = Number(m[1]) - HEADER_LINES;
  return line >= 1 && line <= codeLines ? ` (line ${line})` : "";
}

self.onmessage = async (ev) => {
  const { id, code, test } = ev.data;
  const out = [];
  const log = (...a) => out.push(a.map((x) => fmt(x, 0, true)).join(" "));
  const con = { log, info: log, warn: log, error: log, debug: log, table: log };
  const ctx = { phase: 0 };
  const assert = (c, m) => { if (!c) throw { __test: true, msg: m || "Not quite right yet." }; };
  const codeLines = code.split("\n").length;
  let error = null, testError = null;
  try {
    const body = '"use strict";\n' + code + (test ? `\n;__ctx.phase = 1;\n${test}` : "");
    const fn = new AsyncFunction("console", "__ctx", "__assert", "__out", body);
    await fn(con, ctx, assert, () => out.join("\n"));
  } catch (e) {
    if (e && e.__test) testError = e.msg;
    else if (ctx.phase === 1) testError = `While checking, your code threw ${e && e.name ? `${e.name}: ${e.message}` : fmt(e)}`;
    else if (e instanceof Error) error = `${e.name}: ${e.message}${where(e, codeLines)}`;
    else error = `Uncaught ${fmt(e)}`;
  }
  postMessage({ type: "done", id, stdout: out.join("\n"), error, testError });
};
postMessage({ type: "ready" });
