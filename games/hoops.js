// Hoops: drag back from the ball and let go to shoot. 60 seconds on the clock.
Arcade.games.hoops = {
  mount(stage){
    const A = Arcade;
    const W = 420, H = 560, FLOOR = H - 46, R = 15, G = 1500, GAME_LEN = 60;
    const set = A.header(stage, 'Hoops', 'Pull back from the ball and let go to shoot, like a slingshot. Two points a basket, three from long range, and a bonus point for a clean swish. You have 60 seconds.', ['Score','Time','Best']);
    const cv = A.canvas(stage, W, H, 440);
    const ctx = cv.ctx;
    const ov = A.overlay(cv.wrap);
    stage.appendChild(A.el('<p class="hint">Drag anywhere on the court, away from where you want the ball to go. The dotted arc shows the start of your shot.</p>'));

    let best = A.store('hoops-best') || 0, score = 0, timeLeft = GAME_LEN, state = 'menu', streak = 0;
    let ball, hoop, drag = null, flash = null, raf = 0, last = 0, clock = 0, net = 0, particles = [];
    set('Best', best); set('Time', GAME_LEN);

    function newHoop(){
      const lvl = Math.min(1, score / 30);
      hoop = { x: 280 + Math.random() * 60, y: 170 + Math.random() * (110 + lvl * 40), w: 30, move: score >= 20 ? (40 + lvl * 30) : 0, phase: Math.random() * 6 };
      hoop.baseY = hoop.y;
    }
    function newBall(){
      const far = Math.random() < .35;
      ball = { x: far ? 40 + Math.random() * 40 : 70 + Math.random() * 90, y: FLOOR - R - (Math.random() < .5 ? 0 : 60 + Math.random() * 90),
               vx: 0, vy: 0, live: false, touched: false, scored: false, rest: 0, spin: 0, rot: 0 };
      ball.startX = ball.x; ball.startY = ball.y;
    }
    function rimL(){ return { x: hoop.x - hoop.w, y: hoop.y }; }
    function rimR(){ return { x: hoop.x + hoop.w, y: hoop.y }; }
    function board(){ return { x: hoop.x + hoop.w + 9, y1: hoop.y - 78, y2: hoop.y + 14 }; }

    function start(){
      score = 0; timeLeft = GAME_LEN; streak = 0; particles = [];
      set('Score', 0); set('Time', GAME_LEN);
      newHoop(); newBall(); state = 'play'; ov.hide();
    }

    function shotValue(){ return Math.abs(hoop.x - ball.startX) > 230 ? 3 : 2; }

    function velFromDrag(d){
      let vx = (d.sx - d.x) * 6.2, vy = (d.sy - d.y) * 6.2;
      const sp = Math.hypot(vx, vy), max = 1250;
      if(sp > max){ vx *= max / sp; vy *= max / sp; }
      return { vx, vy };
    }

    // ---------- input ----------
    cv.canvas.addEventListener('pointerdown', (e) => {
      if(state !== 'play' || ball.live) return;
      const p = cv.point(e);
      drag = { sx: p.x, sy: p.y, x: p.x, y: p.y };
      cv.canvas.setPointerCapture(e.pointerId);
    });
    cv.canvas.addEventListener('pointermove', (e) => { if(drag){ const p = cv.point(e); drag.x = p.x; drag.y = p.y; } });
    const release = () => {
      if(!drag) return;
      const v = velFromDrag(drag);
      drag = null;
      if(Math.hypot(v.vx, v.vy) < 120) return;
      Object.assign(ball, { vx: v.vx, vy: v.vy, live: true, spin: -v.vx / 300 });
    };
    cv.canvas.addEventListener('pointerup', release);
    cv.canvas.addEventListener('pointercancel', () => { drag = null; });

    // ---------- physics ----------
    function bouncePoint(px, py, pr, rest){
      const dx = ball.x - px, dy = ball.y - py, d = Math.hypot(dx, dy), min = R + pr;
      if(d >= min || d === 0) return false;
      const nx = dx / d, ny = dy / d;
      ball.x = px + nx * min; ball.y = py + ny * min;
      const vn = ball.vx * nx + ball.vy * ny;
      if(vn < 0){ ball.vx -= (1 + rest) * vn * nx; ball.vy -= (1 + rest) * vn * ny; ball.vx *= .92; }
      return true;
    }

    function physics(dt){
      if(hoop.move){ hoop.y = hoop.baseY + Math.sin(clock * 1.4 + hoop.phase) * hoop.move * .5; }
      if(!ball.live) return;
      const steps = 6, h = dt / steps;
      for(let i = 0; i < steps; i++){
        const prevY = ball.y;
        ball.vy += G * h;
        ball.x += ball.vx * h; ball.y += ball.vy * h;
        ball.rot += ball.spin * h * 10;
        const L = rimL(), Rr = rimR(), b = board();
        if(bouncePoint(L.x, L.y, 3, .55)) ball.touched = true;
        if(bouncePoint(Rr.x, Rr.y, 3, .55)) ball.touched = true;
        // backboard: a vertical segment
        if(ball.y > b.y1 - R && ball.y < b.y2 + R){
          const cy = Math.max(b.y1, Math.min(b.y2, ball.y));
          if(bouncePoint(b.x, cy, 3, .5)) ball.touched = true;
        }
        // basket: ball center crosses the rim line going down, between the rim points
        if(!ball.scored && ball.vy > 0 && prevY < hoop.y && ball.y >= hoop.y && ball.x > L.x + 4 && ball.x < Rr.x - 4){
          ball.scored = true; scoreBasket();
        }
        if(ball.y > FLOOR - R){
          ball.y = FLOOR - R;
          if(ball.vy > 0) ball.vy *= -.55;
          ball.vx *= .8; ball.spin *= .8;
          if(Math.abs(ball.vy) < 60) ball.vy = 0;
        }
        if(ball.x > W - R){ ball.x = W - R; ball.vx *= -.5; }
      }
      if(ball.vy === 0 && Math.abs(ball.vx) < 30) ball.rest += dt;
      if(ball.x < -40 || ball.rest > .35 || (ball.scored && ball.y > FLOOR - R - 2 && ball.rest > .1) || ball.y > H + 50){
        if(!ball.scored){ streak = 0; }
        if(ball.scored) newHoop();
        newBall();
      }
    }

    function scoreBasket(){
      let pts = shotValue(), label = pts === 3 ? '3 pointer!' : 'Bucket!';
      if(!ball.touched){ pts += 1; label = pts === 4 ? 'Swish from deep!' : 'Swish!'; }
      streak++;
      if(streak >= 3){ pts += 1; label += ` ${streak} in a row`; }
      score += pts; set('Score', score);
      net = 1;
      flash = { text: `${label} +${pts}`, t: 1.3 };
      for(let i = 0; i < 18; i++) particles.push({ x: hoop.x, y: hoop.y + 10, vx: (Math.random() - .5) * 260, vy: -Math.random() * 260, t: .9, c: ['#F07A2B','#FFD23F','#2EAD62','#4FB6FF'][i % 4] });
    }

    // ---------- drawing ----------
    function drawCourt(light){
      const sky = ctx.createLinearGradient(0, 0, 0, FLOOR);
      sky.addColorStop(0, light ? '#DCEBFA' : '#141A2C'); sky.addColorStop(1, light ? '#F4EEDF' : '#1E1B26');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, FLOOR);
      // wood floor
      ctx.fillStyle = light ? '#D9A066' : '#8A5A33'; ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.strokeStyle = light ? 'rgba(120,70,30,.25)' : 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
      for(let x = 0; x < W; x += 34){ ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x - 18, H); ctx.stroke(); }
      ctx.fillStyle = light ? '#B97A45' : '#6A4325'; ctx.fillRect(0, FLOOR, W, 4);
    }

    function drawHoop(front){
      const L = rimL(), Rr = rimR(), b = board();
      if(!front){
        // pole and board
        ctx.fillStyle = '#596070'; ctx.fillRect(b.x + 6, b.y1 + 30, 8, FLOOR - b.y1 - 30);
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = '#3A4150'; ctx.lineWidth = 3;
        ctx.fillRect(b.x - 2, b.y1, 8, b.y2 - b.y1); ctx.strokeRect(b.x - 2, b.y1, 8, b.y2 - b.y1);
        // net
        const sway = Math.sin(clock * 20) * net * 4, drop = 30 + net * 8;
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4;
        for(let i = 0; i <= 5; i++){
          const tx = L.x + (Rr.x - L.x) * i / 5, bx = L.x + 9 + (Rr.x - L.x - 18) * i / 5 + sway;
          ctx.beginPath(); ctx.moveTo(tx, L.y); ctx.lineTo(bx, L.y + drop); ctx.stroke();
        }
        for(let j = 1; j <= 3; j++){
          const yy = L.y + drop * j / 3, inset = 9 * j / 3;
          ctx.beginPath(); ctx.moveTo(L.x + inset + sway * j / 3, yy); ctx.lineTo(Rr.x - inset + sway * j / 3, yy); ctx.stroke();
        }
        // back of rim
        ctx.strokeStyle = '#C2410C'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(hoop.x, hoop.y, hoop.w, 5, 0, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(Rr.x, Rr.y); ctx.lineTo(b.x, Rr.y - 2); ctx.stroke();
      } else {
        ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(hoop.x, hoop.y, hoop.w, 5, 0, 0, Math.PI); ctx.stroke();
      }
    }

    function drawBall(){
      const sh = Math.max(.15, 1 - (FLOOR - ball.y) / 400);
      ctx.fillStyle = `rgba(0,0,0,${.25 * sh})`; ctx.beginPath(); ctx.ellipse(ball.x, FLOOR + 3, R * sh, 4 * sh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ball.rot);
      const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, R);
      g.addColorStop(0, '#FFA25C'); g.addColorStop(1, '#D9581A');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4A1F08'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-R, 0); ctx.lineTo(R, 0); ctx.moveTo(0, -R); ctx.lineTo(0, R); ctx.stroke();
      ctx.beginPath(); ctx.arc(-R * 1.25, 0, R * .9, -.75, .75); ctx.stroke();
      ctx.beginPath(); ctx.arc(R * 1.25, 0, R * .9, Math.PI - .75, Math.PI + .75); ctx.stroke();
      ctx.restore();
    }

    function drawAim(light){
      if(!drag) return;
      const v = velFromDrag(drag);
      let x = ball.x, y = ball.y, vx = v.vx, vy = v.vy;
      ctx.fillStyle = light ? 'rgba(20,22,27,.55)' : 'rgba(255,255,255,.7)';
      for(let i = 1; i <= 14; i++){
        const t = .035;
        for(let k = 0; k < 3; k++){ vy += G * t; x += vx * t; y += vy * t; }
        ctx.globalAlpha = 1 - i / 15;
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const pw = Math.min(1, Math.hypot(v.vx, v.vy) / 1250);
      ctx.fillStyle = light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.15)'; ctx.fillRect(16, 16, 90, 8);
      ctx.fillStyle = `hsl(${120 - pw * 120} 70% 48%)`; ctx.fillRect(16, 16, 90 * pw, 8);
    }

    function draw(){
      const light = A.isLight();
      drawCourt(light);
      drawHoop(false);
      if(ball){
        const behind = ball.live && ball.y < hoop.y + 4 && ball.vy > 0 && ball.x > hoop.x - hoop.w && ball.x < hoop.x + hoop.w;
        if(behind){ drawBall(); drawHoop(true); } else { drawHoop(true); drawBall(); }
        if(!ball.live && state === 'play'){
          const v = shotValue();
          ctx.font = '700 12px Instrument Sans, sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = light ? '#14161B' : '#fff';
          ctx.fillText(v === 3 ? '3 PT RANGE' : '2 PT', ball.x, ball.y - R - 10);
        }
      }
      drawAim(light);
      particles.forEach(p => { ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, p.t); ctx.fillRect(p.x, p.y, 5, 5); });
      ctx.globalAlpha = 1;
      if(flash){
        ctx.font = '800 26px Archivo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = light ? '#14161B' : '#fff'; ctx.globalAlpha = Math.min(1, flash.t * 2);
        ctx.fillText(flash.text, W / 2, 90 - (1.3 - flash.t) * 16); ctx.globalAlpha = 1;
      }
      if(state === 'play' && timeLeft <= 10){
        ctx.font = '800 64px Archivo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(234,88,12,.18)'; ctx.fillText(Math.ceil(timeLeft), W / 2, H / 2);
      }
    }

    function loop(t){
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.033, (t - last) / 1000); last = t; clock += dt;
      if(state === 'play'){
        timeLeft -= dt;
        set('Time', Math.max(0, Math.ceil(timeLeft)));
        if(timeLeft <= 0 && !ball.live) return end();
        if(timeLeft <= -4) return end();
      }
      if(ball && hoop) physics(dt);
      net = Math.max(0, net - dt * 1.5);
      if(flash){ flash.t -= dt; if(flash.t <= 0) flash = null; }
      particles.forEach(p => { p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; });
      particles = particles.filter(p => p.t > 0);
      draw();
    }

    function end(){
      state = 'over'; drag = null;
      if(score > best){ best = score; A.store('hoops-best', best); set('Best', best); }
      draw();
      ov.show("Time's up", `You scored ${score}${score === best && score > 0 ? ', a new best!' : '.'}`, 'Play again', start);
    }

    newHoop(); newBall();
    ov.show('Hoops', 'Drag back from the ball and release to shoot. Make as many as you can in 60 seconds.', 'Play', start);
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }
};
