// AI Vision: a live, top-down braking simulation using the same rules as safety_system.py and brake_controller.py.
(function () {
  var root = document.getElementById('sim');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var cv = $('canvas'), ctx = cv.getContext('2d');
  var MPH = 0.44704, AI_DT = 0.2, CAR_LEN = 4.6;

  var S;
  function reset() {
    var sc = $('#simScenario').value, mph = +$('#simSpeed').value, d0 = +$('#simDist').value;
    S = {
      t: 0, running: false, done: false, sc: sc, aiT: 0, obsId: 0,
      ego: { x: 0, v: mph * MPH, target: mph * MPH },
      ob: null, online: true, offlineSince: null,
      safety: { risk: 'LOW', req: false, strength: 0, stop: 0, d: null, ttc: null, closing: 0 },
      conf: 0, hits: 0, lastD: null, lastT: null, closing: null,
      br: { state: 'AUTOPILOT', emergency: false, strength: 0, clearFrames: 0, clearSince: null, brakeStart: null, unknownSince: null },
      log: [], dash: 0, stops: 0
    };
    if (sc === 'stopped') S.ob = { kind: 'car', x: d0 + CAR_LEN, v: 0, lat: 0, active: true };
    if (sc === 'slow') S.ob = { kind: 'car', x: d0 + CAR_LEN, v: mph * MPH * 0.35, lat: 0, active: true, leaveAt: 16 };
    if (sc === 'person') S.ob = { kind: 'person', x: d0 + CAR_LEN, v: 0, lat: -3.0, walk: 1.4, active: true };
    if (sc === 'dropout') S.ob = null;
    $('#simLog').innerHTML = '<li class="muted">Press <b>Start</b>. Events appear here, like rows in braking_events_v60.csv.</li>';
    action();
    evaluate(); render(); readouts(); btn();
  }

  function gap() { return S.ob && S.ob.active ? S.ob.x - S.ego.x - CAR_LEN : null; }
  function inPath() {
    if (!S.ob || !S.ob.active) return false;
    if (S.ob.kind === 'car') return true;
    return Math.abs(S.ob.lat) < 1.8; // the car's corridor, about lane width
  }

  // safety_system.py, simplified: runs on each new AI observation (5 per second)
  function evaluate() {
    var v = S.ego.v, mph = v / MPH;
    var stop = v * 0.5 + v * v / 10 + 1.5;
    var r = { risk: 'LOW', req: false, strength: 0, stop: stop, d: null, ttc: null, closing: 0 };
    if (!S.online) { r.risk = 'UNKNOWN'; S.conf = 0; S.safety = r; return; }
    var d = gap(), seen = d !== null && d < 70 && inPath();
    if (seen) {
      S.conf++; S.hits++;
      if (S.lastD !== null) {
        var dt = S.t - S.lastT;
        if (dt >= 0.05 && dt <= 1) { var raw = (S.lastD - d) / dt; S.closing = S.closing === null ? raw : S.closing * 0.75 + raw * 0.25; }
      }
      S.lastD = d; S.lastT = S.t;
      r.d = d; r.closing = S.closing || 0;
      var confirmed = S.conf >= 2;
      if (S.closing !== null && S.closing > 0.8 && S.hits >= 3) r.ttc = d / S.closing;
      if (d <= 2.5 || (r.ttc !== null && r.ttc <= 1 && d <= stop + 3)) { r.risk = 'CRITICAL'; r.req = true; r.strength = 1.0; }
      else if (confirmed && d <= stop) { r.risk = 'CRITICAL'; r.req = true; r.strength = 0.75; }
      else if (d <= stop + 3) { r.risk = 'ELEVATED'; if (confirmed && r.closing > 0.8 && mph > 3) { r.req = true; r.strength = 0.30; } }
    } else { S.conf = 0; S.hits = 0; S.lastD = null; S.closing = null; if (d !== null && d < 70) r.d = d; }
    S.safety = r;
  }

  function logEv(name) {
    S.log.unshift({ t: S.t, e: name, mph: S.ego.v / MPH, risk: S.safety.risk, d: S.safety.d, s: S.br.strength });
    var html = S.log.slice(0, 7).map(function (l) {
      return '<li><span class="mono">' + l.t.toFixed(1) + 's</span> <b>' + l.e + '</b> <span class="muted">' + l.mph.toFixed(1) + ' mph · ' + l.risk +
        (l.d !== null ? ' · ' + l.d.toFixed(1) + ' m' : '') + ' · brake ' + Math.round(l.s * 100) + '%</span></li>';
    }).join('');
    $('#simLog').innerHTML = html;
  }

  // brake_controller.py, simplified
  function control(dt, newObs) {
    var b = S.br, sf = S.safety, clear = sf.risk === 'LOW' && !sf.req;
    if (newObs) {
      if (clear) { b.clearFrames++; if (b.clearSince === null) b.clearSince = S.t; }
      else { b.clearFrames = 0; b.clearSince = null; }
      if (sf.risk === 'UNKNOWN') { if (b.unknownSince === null) b.unknownSince = S.t; } else b.unknownSince = null;
    }
    var sensorFail = b.unknownSince !== null && S.t - b.unknownSince >= 1.0;
    var clearFor = b.clearSince === null ? 0 : S.t - b.clearSince;
    var v = S.ego.v;
    if (b.state === 'AUTOPILOT') {
      if (sensorFail) { b.state = 'BRAKING'; b.emergency = true; b.strength = 0.75; b.brakeStart = S.t; logEv('SENSOR_FAILURE'); }
      else if (sf.req) { b.state = 'BRAKING'; b.emergency = sf.strength >= 0.75; b.strength = sf.strength; b.brakeStart = S.t; logEv(b.emergency ? 'EMERGENCY_BRAKE' : 'BRAKE_COMMAND'); }
      else {
        // CARLA's autopilot keeps its own following distance behind cars (it doesn't know about people here)
        var tgt = S.ego.target, g0 = gap();
        if (S.ob && S.ob.active && S.ob.kind === 'car' && g0 !== null) tgt = Math.min(tgt, Math.max(0, (g0 - 7) * 0.8 + S.ob.v));
        S.ego.v = tgt > v ? Math.min(tgt, v + 2.5 * dt) : Math.max(tgt, v - 3 * dt);
        b.strength = 0;
      }
    }
    if (b.state === 'BRAKING') {
      var esc = !b.emergency && sf.req && sf.strength >= 0.75;
      if (esc) b.emergency = true;
      if (b.emergency) b.strength = Math.max(0.75, sf.req ? sf.strength : 0.75);
      else b.strength = sf.req ? Math.max(0.30, sf.strength) : (clear ? 0.15 : 0.30);
      if (esc) logEv('EMERGENCY_ESCALATION');
      S.ego.v = Math.max(0, v - b.strength * 9 * dt);
      if (S.ego.v < 0.5 * MPH) { S.ego.v = 0; b.state = 'HOLDING'; S.stops++; logEv('VEHICLE_STOPPED'); }
      else if (!b.emergency && clear && b.clearFrames >= 5 && clearFor >= 1.0) { b.state = 'AUTOPILOT'; b.strength = 0; logEv('MOVING_RECOVERY'); }
    } else if (b.state === 'HOLDING') {
      b.strength = 1; S.ego.v = 0;
      if (clear && b.clearFrames >= 5 && clearFor >= 3.0 && S.t - b.brakeStart >= 1.5) { b.state = 'AUTOPILOT'; b.emergency = false; b.strength = 0; logEv('AUTOPILOT_RESUMED'); }
    }
  }

  function step(dt) {
    if (S.crashed) return;
    S.t += dt;
    // the world
    if (S.ob && S.ob.active) {
      S.ob.x += S.ob.v * dt;
      if (S.ob.kind === 'person') { S.ob.lat += S.ob.walk * dt; if (S.ob.lat > 5.5) S.ob.active = false; }
      if (S.ob.leaveAt && S.t > S.ob.leaveAt) { S.ob.active = false; }
      if (S.ob.x - S.ego.x < -10) S.ob.active = false;
    }
    if (S.sc === 'dropout') {
      var off = S.t > 3 && S.t < 5.5;
      if (off !== !S.online) { S.online = !off; logEv(off ? 'AI_OFFLINE' : 'AI_ONLINE'); }
    }
    S.ego.x += S.ego.v * dt; S.dash = (S.dash + S.ego.v * dt) % 6;
    S.aiT += dt; var newObs = false;
    if (S.aiT >= AI_DT) { S.aiT -= AI_DT; S.obsId++; evaluate(); newObs = true; }
    control(dt, newObs);
    var g = gap();
    if (g !== null && g <= 0) { S.crashed = true; S.ob.x = S.ego.x + CAR_LEN; S.ego.v = 0; S.br.strength = 0; logEv('COLLISION: too fast to stop in time'); pause(); }
    if (S.t > 40) pause();
  }

  // drawing
  function render() {
    var r = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight || 380;
    cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    var egoY = H - 60, scale = (egoY - 20) / 75, cx = W / 2, laneW = 46, roadW = laneW * 2.8, CW = 18;
    ctx.fillStyle = '#121513'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1e2124'; ctx.fillRect(cx - roadW / 2, 0, roadW, H);
    ctx.strokeStyle = '#6d7176'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - roadW / 2, 0); ctx.lineTo(cx - roadW / 2, H); ctx.moveTo(cx + roadW / 2, 0); ctx.lineTo(cx + roadW / 2, H); ctx.stroke();
    ctx.strokeStyle = '#555a60'; ctx.setLineDash([3 * scale, 3 * scale]); ctx.lineDashOffset = -S.dash * scale;
    ctx.beginPath(); ctx.moveTo(cx - laneW / 2 - 4, 0); ctx.lineTo(cx - laneW / 2 - 4, H); ctx.moveTo(cx + laneW / 2 + 4, 0); ctx.lineTo(cx + laneW / 2 + 4, H); ctx.stroke(); ctx.setLineDash([]);
    var sf = S.safety, col = { LOW: '#5FD38F', ELEVATED: '#F4C76B', CRITICAL: '#FF6B5E', UNKNOWN: '#9aa1ac' }[sf.risk];
    var zone = Math.min(sf.stop * scale, egoY - 10);
    ctx.globalAlpha = 0.16; ctx.fillStyle = col; ctx.fillRect(cx - laneW / 2, egoY - zone, laneW, zone); ctx.globalAlpha = 1;
    ctx.strokeStyle = col; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx - laneW / 2, egoY - zone); ctx.lineTo(cx + laneW / 2, egoY - zone); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '11px JetBrains Mono, monospace'; ctx.fillStyle = '#8b8e93'; ctx.textAlign = 'right';
    ctx.fillText('stop line ' + sf.stop.toFixed(1) + ' m', cx - roadW / 2 - 8, Math.max(14, egoY - zone + 4));
    // obstacle
    var g = gap();
    if (S.ob && S.ob.active && g !== null && g < 80) {
      var oy = egoY - (g + CAR_LEN) * scale;
      if (S.ob.kind === 'car') {
        ctx.fillStyle = '#646b74'; ctx.fillRect(cx - CW / 2, oy, CW, CAR_LEN * scale); ctx.fillStyle = '#30343a'; ctx.fillRect(cx - CW / 2 + 2, oy + 4, CW - 4, 6);
        if (inPath() && S.online && g < 70) { ctx.strokeStyle = '#5aa0ff'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - CW / 2 - 5, oy - 5, CW + 10, CAR_LEN * scale + 10); ctx.fillStyle = '#5aa0ff'; ctx.textAlign = 'left'; ctx.fillText('car ' + g.toFixed(1) + ' m', cx + roadW / 2 + 8, oy + 10); }
      } else {
        var px = cx + S.ob.lat * (laneW / 3.6), py = oy + CAR_LEN * scale;
        ctx.fillStyle = inPath() ? '#FF6B5E' : '#d0a2a0'; ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill();
        if (S.online && g < 70) { ctx.strokeStyle = '#FF6B5E'; ctx.lineWidth = 1.5; ctx.strokeRect(px - 9, py - 10, 18, 20); ctx.fillStyle = '#FF6B5E'; ctx.textAlign = 'left'; ctx.fillText('person ' + g.toFixed(1) + ' m', cx + roadW / 2 + 8, py + 4); }
      }
    }
    // ego car
    ctx.fillStyle = '#e9e8e4'; ctx.fillRect(cx - CW / 2, egoY, CW, CAR_LEN * scale);
    ctx.fillStyle = '#30343a'; ctx.fillRect(cx - CW / 2 + 2, egoY + 4, CW - 4, 6);
    if (S.br.strength > 0) { ctx.fillStyle = '#ff3b30'; ctx.fillRect(cx - CW / 2, egoY + CAR_LEN * scale - 3, 6, 3); ctx.fillRect(cx + CW / 2 - 6, egoY + CAR_LEN * scale - 3, 6, 3); }
    if (!S.online) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#F4C76B'; ctx.textAlign = 'center'; ctx.font = '13px JetBrains Mono, monospace'; ctx.fillText('AI OFFLINE: the car can\u2019t see', cx, 30); }
  }

  function readouts() {
    var sf = S.safety, b = S.br;
    $('[data-s=speed]').textContent = (S.ego.v / MPH).toFixed(0) + ' mph';
    $('[data-s=dist]').textContent = sf.d === null ? '—' : sf.d.toFixed(1) + ' m';
    $('[data-s=stop]').textContent = sf.stop.toFixed(1) + ' m';
    $('[data-s=ttc]').textContent = sf.ttc === null ? '—' : sf.ttc.toFixed(1) + ' s';
    var rk = $('[data-s=risk]'); rk.textContent = sf.risk; rk.className = 'risk-' + sf.risk.toLowerCase();
    $('[data-s=brake]').textContent = Math.round(b.strength * 100) + '%';
    root.querySelectorAll('.sim-state span').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-st') === b.state); });
    $('[data-s=time]').textContent = S.t.toFixed(1) + ' s';
  }

  var last = null, raf = null;
  function loop(ts) {
    if (!S.running) return;
    var dt = last === null ? 0.016 : Math.min(0.05, (ts - last) / 1000); last = ts;
    var n = 2; for (var i = 0; i < n; i++) if (S.running) step(dt / n);
    render(); readouts();
    raf = requestAnimationFrame(loop);
  }
  function start() { if (S.crashed) reset(); S.running = true; last = null; raf = requestAnimationFrame(loop); btn(); }
  function pause() { S.running = false; if (raf) cancelAnimationFrame(raf); btn(); }
  function btn() { $('#simGo').textContent = S.running ? '❚❚ Pause' : (S.t > 0 ? '▶ Resume' : '▶ Start'); }
  function action() {
    var a = $('#simAction'), sc = $('#simScenario').value;
    var map = { stopped: 'Tow the car away', slow: '', person: '', dropout: '' };
    a.hidden = !map[sc]; a.textContent = map[sc];
    var tip = { stopped: 'A broken-down car sits in your lane. Watch it brake, stop, and wait. Tow the car away and it drives off 3 seconds later.',
      slow: 'A slow car ahead. Light braking, recovering while still moving, then braking again: stop-and-go. The slow car turns off after 16 seconds.',
      person: 'Someone walks across the road. The car only reacts while they\u2019re in its path, then waits for a clear road.',
      dropout: 'Nothing in the road, but the AI goes quiet for 2.5 seconds. After 1 second of UNKNOWN the car treats it as a sensor failure and stops.' }[sc];
    $('#simTip').textContent = tip;
  }

  $('#simGo').addEventListener('click', function () { S.running ? pause() : start(); });
  $('#simReset').addEventListener('click', function () { pause(); reset(); });
  $('#simAction').addEventListener('click', function () { if (S.ob && S.ob.active) { S.ob.active = false; logEv('ROAD_CLEARED'); render(); } });
  ['#simScenario', '#simSpeed', '#simDist'].forEach(function (id) {
    $(id).addEventListener('input', function () {
      $('#simSpeedOut').textContent = $('#simSpeed').value + ' mph'; $('#simDistOut').textContent = $('#simDist').value + ' m';
      pause(); reset();
    });
  });
  addEventListener('resize', function () { render(); });
  window.AVSim = { get: function () { return S; }, start: start, pause: pause, step: step, reset: reset, draw: function () { render(); readouts(); } };
  reset();
})();
