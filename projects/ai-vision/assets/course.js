// AI Vision course: progress, roadmap, tabs, checklists, quizzes and the lesson 6 widgets.
(function () {
  var KEY = 'av-course', TOTAL = 8;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = load(); S.done = S.done || {}; S.checks = S.checks || {};
  function doneCount() { var n = 0; for (var i = 1; i <= TOTAL; i++) if (S.done[i]) n++; return n; }
  function nextLesson() { for (var i = 1; i <= TOTAL; i++) if (!S.done[i]) return i; return null; }

  function paint() {
    var n = doneCount(), nx = nextLesson();
    document.querySelectorAll('[data-lesson]').forEach(function (el) {
      var id = +el.getAttribute('data-lesson');
      el.classList.toggle('done', !!S.done[id]);
      el.classList.toggle('next', id === nx);
    });
    document.querySelectorAll('.prog').forEach(function (p) {
      p.querySelector('i').style.width = (n / TOTAL * 100) + '%';
      p.querySelector('.prog-t').textContent = n + ' of ' + TOTAL + ' lessons done';
    });
    var c = document.getElementById('continueBtn');
    if (c) {
      if (nx) { var a = document.querySelector('.lesson-card[data-lesson="' + nx + '"]'); c.href = a ? a.getAttribute('href') : '#'; c.textContent = n ? 'Continue: lesson ' + nx + ' →' : 'Start lesson 1 →'; }
      else { c.textContent = 'All done. Make it yours →'; c.href = c.getAttribute('data-last'); }
    }
    var cb = document.querySelector('.complete');
    if (cb) {
      var id = +cb.getAttribute('data-id');
      cb.classList.toggle('is-done', !!S.done[id]);
      cb.querySelector('button').textContent = S.done[id] ? '✓ Lesson complete' : 'Mark lesson complete';
    }
  }

  // complete button
  var cb = document.querySelector('.complete button');
  if (cb) cb.addEventListener('click', function () {
    var id = +cb.parentNode.getAttribute('data-id');
    S.done[id] = !S.done[id]; save(S); paint();
  });

  // checklists
  document.querySelectorAll('.check').forEach(function (ul) {
    var key = ul.getAttribute('data-key'), boxes = ul.querySelectorAll('input');
    var counter = document.querySelector('[data-count="' + key + '"]');
    function upd() {
      var k = 0; boxes.forEach(function (b) { if (b.checked) k++; });
      if (counter) counter.textContent = k + ' / ' + boxes.length;
    }
    boxes.forEach(function (b, i) {
      b.checked = !!S.checks[key + '-' + i];
      b.addEventListener('change', function () { S.checks[key + '-' + i] = b.checked; save(S); upd(); });
    });
    upd();
  });

  // tabs (remember the last OS picked)
  var osPref = S.os || null;
  document.querySelectorAll('.tabs').forEach(function (t) {
    var btns = t.querySelectorAll('.tab-btns button'), panels = t.querySelectorAll('.tab-panel');
    function pick(i) {
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', i === j); });
      panels.forEach(function (p, j) { p.hidden = i !== j; });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () {
        pick(i);
        if (t.hasAttribute('data-os')) { S.os = b.textContent.trim(); save(S); }
      });
    });
    var start = 0;
    if (osPref && t.hasAttribute('data-os')) btns.forEach(function (b, i) { if (b.textContent.trim() === osPref) start = i; });
    pick(start);
  });

  // quizzes
  document.querySelectorAll('.quiz').forEach(function (qz) {
    var qs = qz.querySelectorAll('.q'), score = qz.querySelector('.quiz-score'), right = 0, answered = 0;
    qs.forEach(function (q) {
      var ans = +q.getAttribute('data-a');
      q.querySelectorAll('.opt').forEach(function (o, i) {
        o.addEventListener('click', function () {
          if (q.classList.contains('answered')) return;
          q.classList.add('answered'); answered++;
          if (i === ans) { o.classList.add('right'); right++; }
          else { o.classList.add('wrong'); q.querySelectorAll('.opt')[ans].classList.add('right'); }
          if (score) score.textContent = answered === qs.length ? 'You got ' + right + ' of ' + qs.length + '. ' + (right === qs.length ? 'Nice.' : 'Read the explanations, then try the lesson again later.') : right + ' right so far';
        });
      });
    });
  });

  // roadmap nodes are links; keyboard support
  document.querySelectorAll('.rm-node').forEach(function (n) {
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.href = n.getAttribute('data-href'); } });
    n.addEventListener('click', function () { location.href = n.getAttribute('data-href'); });
  });

  paint();

  /* ---------------- widgets ---------------- */
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function setupCanvas(cv, h) {
    var r = window.devicePixelRatio || 1, w = cv.clientWidth;
    cv.width = w * r; cv.height = h * r; cv.style.height = h + 'px';
    var c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); return { c: c, w: w, h: h };
  }

  // 1. Journey of one frame
  var J = document.getElementById('journey');
  if (J) {
    var steps = [].slice.call(J.querySelectorAll('.journey div')), say = J.querySelector('.say');
    var texts = JSON.parse(J.getAttribute('data-say')), k = -1;
    var prev = J.querySelector('[data-j=prev]'), next = J.querySelector('[data-j=next]'), play = J.querySelector('[data-j=play]'), timer = null;
    function show(i) {
      k = Math.max(-1, Math.min(steps.length - 1, i));
      steps.forEach(function (s, j) { s.classList.toggle('on', j === k); s.classList.toggle('past', j < k); });
      say.innerHTML = k < 0 ? texts.start : texts.steps[k];
      prev.disabled = k < 0; next.disabled = k === steps.length - 1;
    }
    prev.onclick = function () { stop(); show(k - 1); };
    next.onclick = function () { stop(); show(k + 1); };
    function stop() { if (timer) { clearInterval(timer); timer = null; play.textContent = '▶ Play'; } }
    play.onclick = function () {
      if (timer) return stop();
      if (k >= steps.length - 1) show(-1);
      play.textContent = '❚❚ Pause';
      timer = setInterval(function () { if (k >= steps.length - 1) return stop(); show(k + 1); }, 2200);
    };
    show(-1);
  }

  // 2. Depth box widget: drag the box over a fake depth image
  var D = document.getElementById('depthW');
  if (D) {
    var cv = D.querySelector('canvas'), box = { x: 0.40, y: 0.42, w: 0.22, h: 0.36 }, drag = null, g;
    // build a fake depth map: far background, road getting closer toward the bottom, a car at 12 m
    var GW = 80, GH = 45, depth = new Float32Array(GW * GH);
    for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) {
      var d = y < GH * 0.45 ? 999 : 4 + (GH - y) * 1.6; // sky = 999 (no return), road
      if (x > GW * 0.43 && x < GW * 0.59 && y > GH * 0.44 && y < GH * 0.74) d = 12 + ((x * 7 + y * 3) % 5) * 0.1; // the car
      if ((x * 31 + y * 17) % 263 === 0 && y > GH * 0.45) d = 0.05; // a few broken pixels
      depth[y * GW + x] = d;
    }
    function col(d) {
      if (d >= 999) return '#111';
      if (d < 0.1) return '#ff00ff';
      var t = Math.max(0, Math.min(1, (d - 3) / 40)); var v = Math.round(235 - t * 190);
      return 'rgb(' + v + ',' + Math.round(v * 0.86) + ',' + Math.round(v * 0.62) + ')';
    }
    function stats() {
      var x0 = Math.round(box.x * GW), y0 = Math.round(box.y * GH), x1 = Math.round((box.x + box.w) * GW), y1 = Math.round((box.y + box.h) * GH);
      var cx0 = Math.round(x0 + (x1 - x0) * 0.3), cx1 = Math.round(x0 + (x1 - x0) * 0.7), cy0 = Math.round(y0 + (y1 - y0) * 0.3), cy1 = Math.round(y0 + (y1 - y0) * 0.7);
      var all = [], mid = [], bad = 0;
      for (var y = Math.max(0, y0); y < Math.min(GH, y1); y++) for (var x = Math.max(0, x0); x < Math.min(GW, x1); x++) {
        var v = depth[y * GW + x];
        all.push(v);
        if (x >= cx0 && x < cx1 && y >= cy0 && y < cy1) { if (v > 0.1 && v < 999) mid.push(v); else bad++; }
      }
      var mean = all.length ? all.reduce(function (a, b) { return a + b; }, 0) / all.length : 0;
      mid.sort(function (a, b) { return a - b; });
      var med = mid.length ? mid[Math.floor(mid.length / 2)] : null;
      return { mean: mean, med: med, n: mid.length, bad: bad, c: [cx0, cy0, cx1, cy1] };
    }
    function draw() {
      g = setupCanvas(cv, Math.round(cv.clientWidth * 0.5625));
      var c = g.c, cw = g.w / GW, ch = g.h / GH;
      for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) { c.fillStyle = col(depth[y * GW + x]); c.fillRect(x * cw, y * ch, cw + 0.6, ch + 0.6); }
      c.fillStyle = 'rgba(0,0,0,.55)'; c.font = '12px JetBrains Mono, monospace'; c.fillText('car · 12 m', 0.445 * g.w, 0.5 * g.h);
      var s = stats();
      c.strokeStyle = '#FF6B5E'; c.lineWidth = 2; c.strokeRect(box.x * g.w, box.y * g.h, box.w * g.w, box.h * g.h);
      c.setLineDash([5, 4]); c.strokeStyle = '#5FD38F'; c.strokeRect(s.c[0] * cw, s.c[1] * ch, (s.c[2] - s.c[0]) * cw, (s.c[3] - s.c[1]) * ch); c.setLineDash([]);
      c.fillStyle = '#FF6B5E'; c.font = '12px JetBrains Mono, monospace'; c.fillText('YOLO box (drag me)', box.x * g.w, Math.max(12, box.y * g.h - 6));
      D.querySelector('[data-o=mean]').textContent = s.mean > 500 ? 'broken (sky)' : s.mean.toFixed(1) + ' m';
      D.querySelector('[data-o=med]').textContent = s.med === null ? 'no depth' : s.med.toFixed(1) + ' m';
      D.querySelector('[data-o=n]').textContent = s.n + ' used, ' + s.bad + ' thrown out';
    }
    function pos(e) { var r = cv.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) / r.width, y: (p.clientY - r.top) / r.height }; }
    function down(e) { var p = pos(e); if (p.x > box.x && p.x < box.x + box.w && p.y > box.y && p.y < box.y + box.h) { drag = { dx: p.x - box.x, dy: p.y - box.y }; cv.style.cursor = 'grabbing'; e.preventDefault(); } }
    function move(e) { if (!drag) return; var p = pos(e); box.x = Math.max(0, Math.min(1 - box.w, p.x - drag.dx)); box.y = Math.max(0, Math.min(1 - box.h, p.y - drag.dy)); draw(); e.preventDefault(); }
    function up() { drag = null; cv.style.cursor = 'grab'; }
    cv.addEventListener('mousedown', down); addEventListener('mousemove', move); addEventListener('mouseup', up);
    cv.addEventListener('touchstart', down, { passive: false }); cv.addEventListener('touchmove', move, { passive: false }); cv.addEventListener('touchend', up);
    D.querySelector('[data-w=size]').addEventListener('input', function (e) { var s = +e.target.value / 100; var cx = box.x + box.w / 2, cy = box.y + box.h / 2; box.w = 0.22 * s; box.h = 0.36 * s; box.x = Math.max(0, Math.min(1 - box.w, cx - box.w / 2)); box.y = Math.max(0, Math.min(1 - box.h, cy - box.h / 2)); draw(); });
    D.querySelector('[data-w=reset]').onclick = function () { box = { x: 0.40, y: 0.42, w: 0.22, h: 0.36 }; D.querySelector('[data-w=size]').value = 100; draw(); };
    addEventListener('resize', draw); draw();
  }

  // 3. IoU / tracking widget
  var T = document.getElementById('iouW');
  if (T) {
    var tv = T.querySelector('canvas'), A = { x: 0.25, y: 0.25, w: 0.28, h: 0.45 }, B = { x: 0.33, y: 0.3, w: 0.28, h: 0.45 }, tdrag = null;
    function iou(a, b) {
      var ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)), iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      var inter = ix * iy, uni = a.w * a.h + b.w * b.h - inter; return inter / uni;
    }
    function tdraw() {
      var g = setupCanvas(tv, Math.round(tv.clientWidth * 0.5)), c = g.c, W = g.w, H = g.h;
      c.fillStyle = '#121211'; c.fillRect(0, 0, W, H);
      function rect(r, col, lab) { c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(r.x * W, r.y * H, r.w * W, r.h * H); c.fillStyle = col; c.font = '12px JetBrains Mono, monospace'; c.fillText(lab, r.x * W + 4, r.y * H - 6); }
      var ix0 = Math.max(A.x, B.x), iy0 = Math.max(A.y, B.y), ix1 = Math.min(A.x + A.w, B.x + B.w), iy1 = Math.min(A.y + A.h, B.y + B.h);
      if (ix1 > ix0 && iy1 > iy0) { c.fillStyle = 'rgba(95,211,143,.25)'; c.fillRect(ix0 * W, iy0 * H, (ix1 - ix0) * W, (iy1 - iy0) * H); }
      rect(A, '#8b8983', 'last frame: car #7'); rect(B, '#FF6B5E', 'new box (drag me)');
      var v = iou(A, B), ca = { x: (A.x + A.w / 2) * 800, y: (A.y + A.h / 2) * 450 }, cb2 = { x: (B.x + B.w / 2) * 800, y: (B.y + B.h / 2) * 450 };
      var dist = Math.hypot(ca.x - cb2.x, ca.y - cb2.y);
      c.strokeStyle = '#F4C76B'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(ca.x / 800 * W, ca.y / 450 * H); c.lineTo(cb2.x / 800 * W, cb2.y / 450 * H); c.stroke(); c.setLineDash([]);
      var same = dist <= 100 && !(v < 0.05 && dist > 50);
      T.querySelector('[data-o=iou]').textContent = v.toFixed(2);
      T.querySelector('[data-o=dist]').textContent = Math.round(dist) + ' px';
      var verdict = T.querySelector('[data-o=same]');
      verdict.textContent = same ? 'Same car (#7)' : 'New object (#8)';
      verdict.style.color = same ? css('--green') : css('--accent');
    }
    function tpos(e) { var r = tv.getBoundingClientRect(); var p = e.touches ? e.touches[0] : e; return { x: (p.clientX - r.left) / r.width, y: (p.clientY - r.top) / r.height }; }
    function tdown(e) { var p = tpos(e); if (p.x > B.x && p.x < B.x + B.w && p.y > B.y && p.y < B.y + B.h) { tdrag = { dx: p.x - B.x, dy: p.y - B.y }; e.preventDefault(); } }
    function tmove(e) { if (!tdrag) return; var p = tpos(e); B.x = Math.max(0, Math.min(1 - B.w, p.x - tdrag.dx)); B.y = Math.max(0.06, Math.min(1 - B.h, p.y - tdrag.dy)); tdraw(); e.preventDefault(); }
    tv.addEventListener('mousedown', tdown); addEventListener('mousemove', tmove); addEventListener('mouseup', function () { tdrag = null; });
    tv.addEventListener('touchstart', tdown, { passive: false }); tv.addEventListener('touchmove', tmove, { passive: false }); tv.addEventListener('touchend', function () { tdrag = null; });
    addEventListener('resize', tdraw); tdraw();
  }

  // 4. Stopping distance bars
  var SD = document.getElementById('stopW');
  if (SD) {
    var sl = SD.querySelector('input'), bars = SD.querySelector('.bars');
    function sdraw() {
      var mph = +sl.value, v = mph * 0.44704, r = v * 0.5, b = v * v / 10, buf = 1.5, tot = r + b + buf, max = 75;
      SD.querySelector('[data-o=mph]').textContent = mph + ' mph';
      SD.querySelector('[data-o=r]').textContent = r.toFixed(1) + ' m';
      SD.querySelector('[data-o=b]').textContent = b.toFixed(1) + ' m';
      SD.querySelector('[data-o=t]').textContent = tot.toFixed(1) + ' m';
      var is = bars.querySelectorAll('i');
      is[0].style.width = (r / max * 100) + '%'; is[1].style.width = (b / max * 100) + '%'; is[2].style.width = (buf / max * 100) + '%';
    }
    sl.addEventListener('input', sdraw); sdraw();
  }

  // 5. Brake state machine
  var BM = document.getElementById('brakeW');
  if (BM) {
    var state = 'AUTOPILOT', clear = 0, emerg = false, sts = BM.querySelectorAll('.st'), log = BM.querySelector('.say');
    function set(s, msg) { state = s; sts.forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-s') === s); }); log.innerHTML = msg; btns(); }
    function btns() {
      BM.querySelector('[data-b=light]').disabled = state !== 'AUTOPILOT';
      BM.querySelector('[data-b=hard]').disabled = state === 'HOLDING';
      BM.querySelector('[data-b=stop]').disabled = state !== 'BRAKING';
      BM.querySelector('[data-b=clear]').disabled = state === 'AUTOPILOT';
    }
    BM.querySelector('[data-b=light]').onclick = function () { emerg = false; clear = 0; set('BRAKING', 'Something is just past the stopping distance and getting closer. Autopilot is switched off and the car brakes <b>gently (30%)</b>.'); };
    BM.querySelector('[data-b=hard]').onclick = function () { emerg = true; clear = 0; set('BRAKING', 'Hazard inside the stopping distance. That\'s an <b>emergency</b>: it brakes hard and won\'t let go until the car has fully stopped.'); };
    BM.querySelector('[data-b=stop]').onclick = function () { clear = 0; set('HOLDING', 'Under 0.5 mph. Now it holds full brake and starts counting clear time. It needs <b>3 seconds</b> of clear road and 5 fresh clear readings.'); };
    BM.querySelector('[data-b=clear]').onclick = function () {
      if (state === 'BRAKING' && emerg) { log.innerHTML = 'The road cleared, but this was an emergency, so it keeps braking until the car stops. Press <b>Car stops</b>.'; return; }
      if (state === 'BRAKING') { set('AUTOPILOT', 'The road stayed clear for 1 second while still rolling, so it hands back to autopilot early (a <b>moving recovery</b>).'); return; }
      clear++;
      if (clear < 3) { log.innerHTML = 'Clear for ' + clear + ' second' + (clear > 1 ? 's' : '') + '… (needs 3). Press again.'; return; }
      set('AUTOPILOT', 'Three seconds clear. Autopilot is back on and the car drives off. That\'s logged as <b>AUTOPILOT_RESUMED</b>.');
    };
    BM.querySelector('[data-b=reset]').onclick = function () { emerg = false; clear = 0; set('AUTOPILOT', 'Driving normally. CARLA\'s autopilot is in control. Pick something to happen.'); };
    set('AUTOPILOT', 'Driving normally. CARLA\'s autopilot is in control. Pick something to happen.');
  }
})();
