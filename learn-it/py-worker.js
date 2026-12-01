// Runs Python with Pyodide off the main thread, so an infinite loop can't freeze the page.
const PYODIDE_URL = "https://cdn.jsdelivr.net/npm/pyodide@314.0.8/";
const { loadPyodide } = await import(PYODIDE_URL + "pyodide.mjs");
let ready = loadPyodide({ indexURL: PYODIDE_URL }).then((py) => { postMessage({ type: "ready" }); return py; });

function lastLine(e) {
  const msg = String((e && e.message) || e);
  const lines = msg.trim().split("\n");
  // Keep the traceback lines that point at the student's code plus the final error line
  const keep = lines.filter((l) => /File "<exec>"/.test(l) || l === lines[lines.length - 1]);
  return keep.map((l) => l.replace('File "<exec>", ', "")).join("\n").trim();
}

self.onmessage = async (ev) => {
  const { id, code, test } = ev.data;
  const py = await ready;
  const out = [];
  py.setStdout({ batched: (s) => out.push(s) });
  py.setStderr({ batched: (s) => out.push(s) });
  const ns = py.globals.get("dict")();
  let error = null, testError = null;
  try {
    await py.runPythonAsync(code, { globals: ns });
  } catch (e) { error = lastLine(e); }
  if (!error && test) {
    try {
      ns.set("_output", out.join("\n"));
      await py.runPythonAsync(test, { globals: ns });
    } catch (e) {
      const m = String(e.message || e).trim().split("\n").pop();
      testError = m.replace(/^AssertionError:?\s*/, "") || "Not quite right yet.";
    }
  }
  ns.destroy();
  postMessage({ type: "done", id, stdout: out.join("\n"), error, testError });
};
