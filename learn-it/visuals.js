// Animated picture tiles for the home page: each one is a small live visualization of something
// you learn (sorting, binary search, recursion, clustering, JOINs…), drawn on a canvas. No image files.
const C = { bg: "#0C0C0E", grid: "rgba(255,255,255,.07)", blue: "#4C8DFF", teal: "#5FD3B5", coral: "#FF6B5E", yellow: "#FFC857", purple: "#A78BFA", ink: "#EDECE8", dim: "rgba(237,236,232,.42)" };
const MONO = "500 11px 'JetBrains Mono', ui-monospace, monospace";

// tiny seeded random so every visit looks the same
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function mix(c1, c2, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;
}
// rotate around the vertical axis (a) then tilt (b), with a little perspective
function proj(x, y, z, a, b, cx, cy, s) {
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const X = x * ca - z * sa; let Z = x * sa + z * ca;
  const Y = y * cb - Z * sb; Z = y * sb + Z * cb;
  const f = 5 / (5 + Z * 0.35);
  return [cx + X * s * f, cy - Y * s * f, Z];
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

/* ---------------- the tiles ---------------- */
const SCENES = {
  // 1. a rotating 3D wave surface
  surface() {
    const N = 22;
    return (g, w, h, t, m) => {
      const a = 0.65 + t * 0.18 + m.x * 1.1, b = 0.62 + m.y * 0.35, cx = w * 0.56, cy = h * 0.5, s = Math.min(w, h) * 0.13;
      const pt = (i, j) => { const x = -3 + (6 * i) / (N - 1), z = -3 + (6 * j) / (N - 1); const y = Math.sin(x * 1.25 + t * 1.3) * Math.cos(z * 1.05 - t * 0.8) * 1.15; return [proj(x, y, z, a, b, cx, cy, s), y]; };
      g.lineWidth = 1.1;
      for (let i = 0; i < N; i++) for (let j = 0; j < N - 1; j++) {
        for (const [p, q] of [[pt(i, j), pt(i, j + 1)], [pt(j, i), pt(j + 1, i)]]) {
          g.strokeStyle = mix(C.blue, C.teal, (p[1] + q[1] + 2.3) / 4.6);
          g.globalAlpha = 0.55 + 0.4 * ((p[1] + 1.15) / 2.3);
          g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(q[0][0], q[0][1]); g.stroke();
        }
      }
      g.globalAlpha = 1;
    };
  },

  // 2. merge sort, step by step
  sorting() {
    const n = 30; let r = rng(7), arr, steps, k, hold;
    const reset = () => {
      arr = Array.from({ length: n }, () => 0.08 + r() * 0.92); steps = []; k = 0; hold = 0;
      const a = arr.slice();
      (function ms(lo, hi) {
        if (hi - lo < 2) return;
        const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid, hi);
        const merged = []; let i = lo, j = mid;
        while (i < mid || j < hi) merged.push(j >= hi || (i < mid && a[i] <= a[j]) ? a[i++] : a[j++]);
        for (let q = 0; q < merged.length; q++) { a[lo + q] = merged[q]; steps.push({ arr: a.slice(), hi: lo + q, lo, top: hi }); }
      })(0, n);
    };
    reset(); let last = 0;
    return (g, w, h, t) => {
      if (t - last > 0.045) { last = t; if (k < steps.length) k++; else if (++hold > 40) reset(); }
      const s = steps[Math.max(0, k - 1)] || { arr, hi: -1 }, done = k >= steps.length;
      const bw = (w - 40) / n, base = h - 34;
      s.arr.forEach((v, i) => {
        const inRange = i >= s.lo && i < s.top && !done;
        g.fillStyle = done ? C.teal : i === s.hi ? C.coral : inRange ? C.yellow : C.blue;
        g.globalAlpha = done || inRange || i === s.hi ? 1 : 0.55;
        rr(g, 20 + i * bw + 1.5, base - v * (h - 70), bw - 3, v * (h - 70), 3); g.fill();
      });
      g.globalAlpha = 1;
    };
  },

  // 3. binary search halving the range
  binary() {
    const n = 34, vals = Array.from({ length: n }, (_, i) => 0.1 + (0.88 * (i + 1)) / n);
    let r = rng(11), target, lo, hi, mid, phase, last = 0, found;
    const reset = () => { target = Math.floor(r() * n); lo = 0; hi = n - 1; mid = -1; found = false; phase = 0; };
    reset();
    return (g, w, h, t) => {
      if (t - last > 0.75) {
        last = t;
        if (found) { if (++phase > 3) reset(); }
        else if (mid === -1) mid = (lo + hi) >> 1;
        else if (mid === target) found = true;
        else { if (mid < target) lo = mid + 1; else hi = mid - 1; mid = (lo + hi) >> 1; }
      }
      const bw = (w - 40) / n, base = h - 34;
      vals.forEach((v, i) => {
        const live = i >= lo && i <= hi;
        g.fillStyle = found && i === target ? C.teal : i === mid ? C.yellow : i === target ? C.coral : C.blue;
        g.globalAlpha = live || i === target ? 1 : 0.16;
        rr(g, 20 + i * bw + 1.5, base - v * (h - 78), bw - 3, v * (h - 78), 3); g.fill();
      });
      g.globalAlpha = 1; g.font = MONO; g.fillStyle = C.dim;
      g.fillText(found ? `found it in a few steps ✓` : `searching ${hi - lo + 1} of ${n} items`, 20, 24);
    };
  },

  // 4. a rotating 3D point cloud with colored clusters
  clusters() {
    const r = rng(21), cols = [C.coral, C.teal, C.blue, C.yellow, C.purple];
    const centers = [[-1.6, 0.6, -0.8], [1.4, -0.4, 1.1], [0.3, 1.5, 1.4], [-0.6, -1.3, 1.3], [1.5, 1.2, -1.2]];
    const pts = centers.flatMap((c, k) => Array.from({ length: 70 }, () => [c[0] + gauss(r) * 0.45, c[1] + gauss(r) * 0.45, c[2] + gauss(r) * 0.45, k]));
    return (g, w, h, t, m) => {
      const a = t * 0.3 + m.x * 1.4, b = 0.35 + m.y * 0.5, cx = w * 0.55, cy = h * 0.5, s = Math.min(w, h) * 0.16;
      // faint axes box
      g.strokeStyle = C.grid; g.lineWidth = 1;
      const E = [[-2.4, -2.4, -2.4], [2.4, -2.4, -2.4], [2.4, -2.4, 2.4], [-2.4, -2.4, 2.4]];
      g.beginPath(); E.forEach((e, i) => { const p = proj(...e, a, b, cx, cy, s); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.stroke();
      const proj2 = pts.map((p) => [...proj(p[0], p[1], p[2], a, b, cx, cy, s), p[3]]).sort((m, n) => n[2] - m[2]);
      for (const [x, y, z, k] of proj2) { g.fillStyle = cols[k]; g.globalAlpha = 0.55 + 0.4 * (1 - (z + 3) / 6); g.beginPath(); g.arc(x, y, 2.3 - z * 0.25, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    };
  },

  // 5. a recursive tree swaying in the wind
  tree() {
    return (g, w, h, t, m) => {
      const sway = Math.sin(t * 0.9) * 0.07 - m.x * 0.12;
      const branch = (x, y, len, ang, d) => {
        const x2 = x + Math.cos(ang) * len, y2 = y - Math.sin(ang) * len;
        g.strokeStyle = mix(C.teal, C.blue, d / 9); g.lineWidth = Math.max(0.6, 5 - d * 0.55);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
        if (d >= 9) { g.fillStyle = d % 2 ? C.coral : C.yellow; g.globalAlpha = 0.8; g.beginPath(); g.arc(x2, y2, 1.8, 0, 7); g.fill(); g.globalAlpha = 1; return; }
        const spread = 0.42 + Math.sin(t * 0.6 + d) * 0.04;
        branch(x2, y2, len * 0.74, ang + spread + sway, d + 1);
        branch(x2, y2, len * 0.74, ang - spread + sway, d + 1);
      };
      branch(w * 0.62, h - 14, h * 0.22, Math.PI / 2, 1);
    };
  },

  // 6. SQL JOIN: matching IDs light up a link between two tables
  join() {
    const left = ["Ayan · 1", "Maya · 2", "Jordan · 3", "Priya · 4", "Sam · 5", "Noah · 9"];
    const right = ["1 · CYBER 221", "2 · CMPSC 131", "3 · IST 210", "4 · CYBER 451", "9 · DS 200"];
    const pairs = [[0, 0], [1, 1], [2, 2], [3, 3], [5, 4]];
    return (g, w, h, t) => {
      const rowH = (h - 112) / 6, lx = 22, rx = w - 22 - w * 0.36, cw = w * 0.36;
      g.font = MONO;
      g.fillStyle = C.dim; g.fillText("students", lx, 26); g.fillText("enrollments", rx, 26);
      const active = Math.floor(t / 0.9) % pairs.length;
      pairs.forEach(([a, b], i) => {
        const y1 = 40 + a * rowH + rowH / 2, y2 = 40 + b * rowH + rowH / 2, on = i === active;
        g.strokeStyle = on ? C.yellow : "rgba(95,211,181,.28)"; g.lineWidth = on ? 2.2 : 1.2;
        g.beginPath(); g.moveTo(lx + cw, y1); g.bezierCurveTo(w / 2, y1, w / 2, y2, rx, y2); g.stroke();
        if (on) { const k = (t % 0.9) / 0.9, x = lerp(lx + cw, rx, k); g.fillStyle = C.yellow; g.beginPath(); g.arc(x, lerp(y1, y2, ease(k)), 3, 0, 7); g.fill(); }
      });
      const row = (x, y, label, on, miss) => {
        g.fillStyle = on ? "rgba(255,200,87,.16)" : "rgba(255,255,255,.05)"; rr(g, x, y + 3, cw, rowH - 6, 7); g.fill();
        g.fillStyle = miss ? "rgba(237,236,232,.25)" : on ? C.ink : C.dim; g.fillText(label, x + 10, y + rowH / 2 + 4);
      };
      left.forEach((s, i) => row(lx, 40 + i * rowH, s, pairs[active][0] === i, i === 4));
      right.forEach((s, i) => row(rx, 40 + i * rowH, s, pairs[active][1] === i));
    };
  },

  // 7. await one by one vs Promise.all
  async() {
    return (g, w, h, t) => {
      const cyc = t % 7, par = cyc >= 3.5, k = (par ? cyc - 3.5 : cyc) / 3;
      g.font = MONO; g.fillStyle = C.dim;
      g.fillText(par ? "await Promise.all([...])" : "await one by one", 22, 28);
      g.fillStyle = par ? C.teal : C.coral; g.fillText(par ? "≈ 100ms" : "≈ 500ms", w - 80, 28);
      for (let i = 0; i < 5; i++) {
        const y = 44 + i * ((h - 118) / 5), bh = (h - 118) / 5 - 7;
        const p = par ? Math.min(1, k * 1.25) : Math.max(0, Math.min(1, k * 5 - i));
        g.fillStyle = "rgba(255,255,255,.06)"; rr(g, 22, y, w - 44, bh, 6); g.fill();
        g.fillStyle = p >= 1 ? C.teal : par ? C.blue : C.coral; rr(g, 22, y, (w - 44) * p, bh, 6); g.fill();
        g.fillStyle = C.ink; g.fillText(`fetchUser(${i + 1})${p >= 1 ? "  ✓" : ""}`, 32, y + bh / 2 + 4);
      }
    };
  },

  // 8. scrolling auth log with regex matches highlighted
  regex() {
    const r = rng(5), users = ["root", "admin", "ayan", "test", "maya", "guest"], ips = ["203.0.113.7", "198.51.100.23", "10.0.0.5", "192.0.2.44", "203.0.113.7"];
    const lines = Array.from({ length: 40 }, () => { const bad = r() < 0.6; return { bad, u: users[Math.floor(r() * users.length)], ip: ips[Math.floor(r() * ips.length)] }; });
    return (g, w, h, t) => {
      const lh = 19, off = (t * 22) % lh, first = Math.floor((t * 22) / lh);
      g.font = MONO;
      for (let i = 0; i < Math.ceil(h / lh) + 1; i++) {
        const L = lines[(first + i) % lines.length], y = 22 + i * lh - off;
        const pre = `${L.bad ? "Failed" : "Accepted"} password for ${L.u} from `;
        g.fillStyle = L.bad ? "rgba(255,107,94,.75)" : "rgba(237,236,232,.35)"; g.fillText(pre, 18, y);
        const x = 18 + g.measureText(pre).width;
        if (L.bad) { g.fillStyle = "rgba(255,200,87,.22)"; rr(g, x - 3, y - 12, g.measureText(L.ip).width + 6, 16, 4); g.fill(); g.fillStyle = C.yellow; }
        else g.fillStyle = "rgba(237,236,232,.35)";
        g.fillText(L.ip, x, y);
      }
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, C.bg); grd.addColorStop(0.15, "rgba(12,12,14,0)"); grd.addColorStop(0.75, "rgba(12,12,14,0)"); grd.addColorStop(1, C.bg);
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
    };
  },

  // 9. a stack: push and pop from the top
  stack() {
    const ops = [1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0];
    const cols = [C.blue, C.teal, C.purple, C.yellow, C.coral, C.blue, C.teal];
    return (g, w, h, t) => {
      const T = 0.8, step = Math.floor(t / T) % ops.length, k = ease((t % T) / T);
      let size = 0; for (let i = 0; i < step; i++) size += ops[i] ? 1 : -1;
      const op = ops[step], bw = w * 0.34, bh = 16, x = w * 0.6 - bw / 2, base = h - 34;
      g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - 8, base - 118); g.lineTo(x - 8, base + 4); g.lineTo(x + bw + 8, base + 4); g.lineTo(x + bw + 8, base - 118); g.stroke();
      for (let i = 0; i < size; i++) {
        let y = base - (i + 1) * (bh + 4);
        if (!op && i === size - 1) y = lerp(y, 12, k);
        g.globalAlpha = !op && i === size - 1 ? 1 - k * 0.7 : 1;
        g.fillStyle = cols[i % cols.length]; rr(g, x, y, bw, bh, 6); g.fill();
      }
      if (op) { const y = lerp(10, base - (size + 1) * (bh + 4), k); g.fillStyle = cols[size % cols.length]; rr(g, x, y, bw, bh, 6); g.fill(); }
      g.globalAlpha = 1; g.font = "700 14px 'JetBrains Mono', monospace"; g.fillStyle = op ? C.teal : C.coral;
      g.fillText(op ? "push()" : "pop()", 20, 30);
    };
  },

  // 10. CSS Grid: tiles sliding between layouts
  grid() {
    const layouts = [
      { cols: 3, spans: [3, 1, 1, 1, 1, 1, 1] },
      { cols: 4, spans: [2, 2, 1, 1, 1, 1, 2] },
      { cols: 2, spans: [1, 1, 2, 1, 1, 1, 1] },
    ];
    const cols = [C.yellow, C.blue, C.teal, C.purple, C.coral, C.blue, C.teal];
    const place = (L, w, h) => {
      const gap = 8, pad = 18, cw = (w - pad * 2 - gap * (L.cols - 1)) / L.cols, rh = 38; let c = 0, r = 0;
      return L.spans.map((s) => { if (c + s > L.cols) { c = 0; r++; } const box = [pad + c * (cw + gap), pad + 6 + r * (rh + gap), s * cw + (s - 1) * gap, rh]; c += s; if (c >= L.cols) { c = 0; r++; } return box; });
    };
    return (g, w, h, t) => {
      const T = 2.6, i = Math.floor(t / T) % layouts.length, k = ease(Math.min(1, ((t % T) / T) * 2.2));
      const A = place(layouts[i], w, h), B = place(layouts[(i + 1) % layouts.length], w, h);
      A.forEach((a, n) => { const b = B[n]; g.fillStyle = cols[n]; g.globalAlpha = 0.85; rr(g, lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), 8); g.fill(); });
      g.globalAlpha = 1;
    };
  },

  // 11. a hash map: keys flying into their buckets
  hashmap() {
    const keys = ["ssh", "http", "dns", "smtp", "ftp", "https", "rdp", "ldap", "snmp", "sql"];
    const hash = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 5;
    return (g, w, h, t) => {
      const T = 1.1, n = Math.floor(t / T), k = ease((t % T) / T), shown = n % (keys.length + 3);
      const bx = w * 0.56, bw = w * 0.4, bh = (h - 40) / 5;
      g.font = MONO;
      for (let b = 0; b < 5; b++) {
        const y = 22 + b * bh;
        g.fillStyle = "rgba(255,255,255,.05)"; rr(g, bx, y + 3, bw, bh - 6, 7); g.fill();
        g.fillStyle = C.dim; g.fillText(`[${b}]`, bx - 30, y + bh / 2 + 4);
        let cx = bx + 8;
        keys.slice(0, Math.min(shown, keys.length)).forEach((key, i) => {
          if (hash(key) !== b || (i === shown - 1 && k < 1)) return;
          const tw = g.measureText(key).width + 12;
          if (cx + tw < bx + bw - 4) { g.fillStyle = "rgba(95,211,181,.2)"; rr(g, cx, y + bh / 2 - 9, tw, 18, 5); g.fill(); g.fillStyle = C.teal; g.fillText(key, cx + 6, y + bh / 2 + 4); }
          cx += tw + 5;
        });
      }
      if (shown > 0 && shown <= keys.length && k < 1) {
        const key = keys[shown - 1], b = hash(key), x = lerp(26, bx + 8, k), y = lerp(h * 0.38, 22 + b * bh + bh / 2, k);
        g.fillStyle = C.yellow; g.font = "600 13px 'JetBrains Mono', monospace"; g.fillText(`"${key}"`, x, y + 4);
        g.font = MONO; g.fillStyle = C.dim; g.fillText(`hash("${key}") → bucket ${b}`, 22, 26);
      }
    };
  },

  // 12. a scrolling candlestick market chart
  market() {
    const r = rng(42); let price = 50; const candles = [];
    const add = () => { const o = price; price = Math.max(15, Math.min(85, price + gauss(r) * 4)); candles.push({ o, c: price, hi: Math.max(o, price) + r() * 3, lo: Math.min(o, price) - r() * 3 }); };
    for (let i = 0; i < 80; i++) add();
    let shift = 0, last = 0;
    return (g, w, h, t) => {
      if (t - last > 0.35) { last = t; candles.shift(); add(); shift = 0; } else shift = (t - last) / 0.35;
      const n = 34, cw = (w - 30) / n, seen = candles.slice(-n - 1);
      const lo = Math.min(...seen.map((c) => c.lo)) - 2, hi = Math.max(...seen.map((c) => c.hi)) + 2;
      const y = (v) => 30 + (1 - (v - lo) / (hi - lo)) * (h - 130);
      g.strokeStyle = C.grid; g.lineWidth = 1;
      for (let i = 0; i < 4; i++) { const gy = 30 + i * ((h - 130) / 3); g.beginPath(); g.moveTo(0, gy); g.lineTo(w, gy); g.stroke(); }
      const vis = candles.slice(-n - 1);
      g.beginPath();
      vis.forEach((c, i) => {
        const x = 15 + (i - shift) * cw, up = c.c >= c.o;
        g.strokeStyle = up ? C.teal : C.coral; g.fillStyle = up ? C.teal : C.coral;
        g.beginPath(); g.moveTo(x + cw / 2, y(c.hi)); g.lineTo(x + cw / 2, y(c.lo)); g.stroke();
        rr(g, x + 2, y(Math.max(c.o, c.c)), cw - 4, Math.max(2, Math.abs(y(c.o) - y(c.c))), 2); g.fill();
      });
      // moving average line
      g.strokeStyle = C.yellow; g.lineWidth = 1.6; g.beginPath();
      vis.forEach((c, i) => { const win = vis.slice(Math.max(0, i - 6), i + 1); const avg = win.reduce((a, q) => a + q.c, 0) / win.length; const x = 15 + (i - shift) * cw + cw / 2; i ? g.lineTo(x, y(avg)) : g.moveTo(x, y(avg)); });
      g.stroke();
    };
  },
};

/* which lesson each tile opens */
export const TILES = [
  { scene: "surface", title: "3D data surfaces", sub: "loops + math", track: "python", n: 7 },
  { scene: "sorting", title: "Sorting, visualized", sub: "merge sort", track: "javascript", n: 18 },
  { scene: "clusters", title: "Grouping data", sub: "GROUP BY", track: "sql", n: 7 },
  { scene: "tree", title: "Recursion trees", sub: "functions that call themselves", track: "python", n: 14 },
  { scene: "join", title: "Joining tables", sub: "INNER JOIN", track: "sql", n: 8 },
  { scene: "binary", title: "Binary search", sub: "find it in 5 steps, not 34", track: "python", n: 21 },
  { scene: "async", title: "Async in parallel", sub: "Promise.all", track: "javascript", n: 16 },
  { scene: "regex", title: "Hunting through logs", sub: "regex", track: "python", n: 20 },
  { scene: "grid", title: "Layouts with CSS Grid", sub: "grid-template-columns", track: "web", n: 12 },
  { scene: "stack", title: "Build a stack", sub: "push / pop", track: "java", n: 17 },
  { scene: "market", title: "Trends over time", sub: "LAG + window functions", track: "sql", n: 17 },
  { scene: "hashmap", title: "Hash maps", sub: "instant lookups", track: "java", n: 18 },
];

/* ---------------- render loop: only draws tiles that are on screen ---------------- */
const live = new Set();
let raf = 0;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
function size(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(r.width * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
  return [r.width, r.height, d];
}
function paint(cv, t) {
  const [w, h, d] = size(cv); if (!w) return;
  const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
  g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
  const m = cv._m || (cv._m = { x: 0, y: 0, tx: 0, ty: 0 });
  m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08;
  g.save(); cv._draw(g, w, h, t, m); g.restore();
}
// each tile keeps its own clock, which runs faster while you hover it
let lastNow = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
  live.forEach((cv) => { cv._t = (cv._t || 0) + dt * (cv._hover ? 2.4 : 1); paint(cv, cv._t); });
  raf = live.size ? requestAnimationFrame(loop) : 0;
}
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { live.add(e.target); if (still) paint(e.target, 4); else if (!raf) raf = requestAnimationFrame(loop); }
  else live.delete(e.target);
}), { rootMargin: "60px" });

export function mountVisuals(root, tracks, esc) {
  const byId = Object.fromEntries(tracks.map((t) => [t.id, t]));
  const html = TILES.map((v) => {
    const tr = byId[v.track];
    return `<a class="vtile" href="#/${v.track}/${v.n}" style="--c:${tr.color}" data-scene="${v.scene}">
      <canvas aria-hidden="true"></canvas>
      <span class="vt-text"><b>${esc(v.title)}</b><small><span class="vt-lang"><i></i>${esc(tr.name)}</span>${esc(v.sub)}</small></span></a>`;
  }).join("");
  root.innerHTML = html + html.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ');
  root.querySelectorAll("canvas").forEach((cv) => {
    const tile = cv.parentElement, scene = tile.dataset.scene;
    cv._draw = SCENES[scene]();
    cv._t = Math.random() * 3;
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect(), m = cv._m || (cv._m = { x: 0, y: 0, tx: 0, ty: 0 });
      m.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; m.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      cv._hover = true;
    });
    tile.addEventListener("pointerleave", () => { cv._hover = false; if (cv._m) cv._m.tx = cv._m.ty = 0; });
    io.observe(cv);
  });
}
