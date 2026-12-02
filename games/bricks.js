// Brick Break: bounce the ball off your paddle and clear every brick.
Arcade.games.bricks = {
  mount(stage){
    const A = Arcade;
    const W = 480, H = 600, COLS = 8, BW = 52, BH = 20, GAP = 6, TOP = 70;
    const COLORS = ['#E2445C','#F07A2B','#E8B10A','#2EAD62','#3A8DDE','#7C5CE0'];
    const set = A.header(stage, 'Brick Break', 'Move the paddle to keep the ball in play and clear every brick. Where the ball hits the paddle changes its angle. Each level gets faster.', ['Score','Lives','Level','Best']);
    const cv = A.canvas(stage, W, H, 440);
    const ctx = cv.ctx;
    const ov = A.overlay(cv.wrap);
    stage.appendChild(A.el('<p class="hint">Move your mouse or finger across the board, or use the arrow keys. Click, tap or press Space to launch. P pauses.</p>'));

    let paddle, ball, bricks, score, lives, level, best = A.store('bricks-best') || 0, state = 'ready', paused = false;
    let keys = {}, raf = 0, last = 0, sparks = [];
    set('Best', best);

    function buildLevel(){
      bricks = [];
      const rows = Math.min(6, 3 + level);
      const left = (W - (COLS * BW + (COLS - 1) * GAP)) / 2;
      for(let r = 0; r < rows; r++) for(let c = 0; c < COLS; c++){
        if(level > 1 && (r + c + level) % 7 === 0) continue; // a few gaps on later levels
        const tough = level >= 3 && r === 0;
        bricks.push({ x: left + c * (BW + GAP), y: TOP + r * (BH + GAP), hp: tough ? 2 : 1, color: COLORS[r % COLORS.length] });
      }
    }
    function resetBall(){
      paddle.w = Math.max(64, 96 - (level - 1) * 6);
      ball = { x: paddle.x, y: H - 60, r: 8, vx: 0, vy: 0, stuck: true };
    }
    function newGame(){
      score = 0; lives = 3; level = 1;
      paddle = { x: W / 2, y: H - 40, w: 96, h: 12 };
      buildLevel(); resetBall();
      set('Score', 0); set('Lives', lives); set('Level', level);
    }
    function launch(){
      if(state !== 'play' || !ball.stuck || paused) return;
      const sp = 330 + (level - 1) * 35, ang = -Math.PI / 2 + (Math.random() - .5) * .7;
      ball.vx = Math.cos(ang) * sp; ball.vy = Math.sin(ang) * sp; ball.stuck = false;
    }
    function start(){ newGame(); state = 'play'; paused = false; ov.hide(); }

    function addScore(n){
      score += n; set('Score', score);
      if(score > best){ best = score; A.store('bricks-best', best); set('Best', best); }
    }
    function burst(x, y, color){
      for(let i = 0; i < 8; i++){ const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 120;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, color }); }
    }

    function update(dt){
      // paddle by keyboard
      const kv = (keys.ArrowRight || keys.d || keys.D ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.A ? 1 : 0);
      if(kv) paddle.x += kv * 520 * dt;
      paddle.x = Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, paddle.x));
      if(ball.stuck){ ball.x = paddle.x; ball.y = paddle.y - paddle.h / 2 - ball.r - 1; return; }

      const steps = 4;
      for(let s = 0; s < steps; s++){
        const d = dt / steps;
        ball.x += ball.vx * d; ball.y += ball.vy * d;
        if(ball.x < ball.r){ ball.x = ball.r; ball.vx = Math.abs(ball.vx); }
        if(ball.x > W - ball.r){ ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx); }
        if(ball.y < ball.r){ ball.y = ball.r; ball.vy = Math.abs(ball.vy); }
        // paddle
        if(ball.vy > 0 && ball.y + ball.r >= paddle.y - paddle.h / 2 && ball.y < paddle.y + paddle.h / 2 &&
           Math.abs(ball.x - paddle.x) < paddle.w / 2 + ball.r){
          const hit = (ball.x - paddle.x) / (paddle.w / 2);
          const sp = Math.hypot(ball.vx, ball.vy) * 1.01, ang = -Math.PI / 2 + Math.max(-1, Math.min(1, hit)) * 1.05;
          ball.vx = Math.cos(ang) * sp; ball.vy = Math.sin(ang) * sp;
          ball.y = paddle.y - paddle.h / 2 - ball.r;
        }
        // bricks
        for(const b of bricks){
          if(b.hp <= 0) continue;
          const cx = Math.max(b.x, Math.min(ball.x, b.x + BW)), cy = Math.max(b.y, Math.min(ball.y, b.y + BH));
          const dx = ball.x - cx, dy = ball.y - cy;
          if(dx * dx + dy * dy <= ball.r * ball.r){
            if(Math.abs(dx) > Math.abs(dy)) ball.vx = Math.sign(dx || -ball.vx) * Math.abs(ball.vx);
            else ball.vy = Math.sign(dy || -ball.vy) * Math.abs(ball.vy);
            b.hp--;
            if(b.hp <= 0){ addScore(10 * level); burst(b.x + BW / 2, b.y + BH / 2, b.color); }
            else addScore(5);
            break;
          }
        }
      }
      if(ball.y - ball.r > H){
        lives--; set('Lives', lives);
        if(lives <= 0){
          state = 'over';
          ov.show('Game over', `You scored ${score}${score === best && score > 0 ? ', a new best!' : '.'}`, 'Play again', start);
        } else resetBall();
      }
      if(bricks.every(b => b.hp <= 0)){
        level++; set('Level', level); addScore(100);
        buildLevel(); resetBall();
      }
    }

    function rr(x, y, w, h, r){
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function draw(){
      const light = A.isLight();
      ctx.fillStyle = light ? '#F1EEF6' : '#14121C'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = light ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)';
      for(let x = 0; x <= W; x += 30){ ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for(const b of bricks){
        if(b.hp <= 0) continue;
        ctx.fillStyle = b.color; rr(b.x, b.y, BW, BH, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(b.x + 3, b.y + 3, BW - 6, 5, 2); ctx.fill();
        if(b.hp > 1){ ctx.strokeStyle = light ? '#222' : '#fff'; ctx.lineWidth = 2; rr(b.x + 1, b.y + 1, BW - 2, BH - 2, 5); ctx.stroke(); }
      }
      sparks.forEach(p => { ctx.globalAlpha = Math.max(0, 1 - p.t * 2); ctx.fillStyle = p.color; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); });
      ctx.globalAlpha = 1;
      // paddle
      ctx.fillStyle = light ? '#24212E' : '#ECEEF2';
      rr(paddle.x - paddle.w / 2, paddle.y - paddle.h / 2, paddle.w, paddle.h, 6); ctx.fill();
      // ball
      ctx.fillStyle = '#E2445C'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(ball.x - 2.5, ball.y - 2.5, 2.5, 0, 7); ctx.fill();
      if(state === 'play' && ball.stuck && !paused){
        ctx.fillStyle = light ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.6)'; ctx.font = '600 15px "Instrument Sans",sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Click, tap or press Space to launch', W / 2, H - 90);
      }
      if(paused){
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = '800 30px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Paused', W / 2, H / 2);
      }
    }
    function loop(t){
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
      sparks = sparks.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.t < .5; });
      if(state === 'play' && !paused) update(dt);
      draw();
    }

    const onMove = (e) => { if(state !== 'play' || paused) return; paddle.x = cv.point(e).x; };
    cv.canvas.addEventListener('pointermove', onMove);
    cv.canvas.addEventListener('pointerdown', (e) => { onMove(e); launch(); });
    function onKey(e){
      if(e.key === 'p' || e.key === 'P'){ if(state === 'play'){ paused = !paused; e.preventDefault(); } return; }
      if(e.key === ' '){ if(state === 'play'){ e.preventDefault(); launch(); } return; }
      if(['ArrowLeft','ArrowRight','a','d','A','D'].includes(e.key)){ if(state === 'play') e.preventDefault(); keys[e.key] = true; }
    }
    const onKeyUp = (e) => { keys[e.key] = false; };
    const onVis = () => { if(document.hidden && state === 'play') paused = true; };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onVis);

    newGame();
    ov.show('Brick Break', 'Clear every brick without letting the ball drop.', 'Play', start);
    last = performance.now(); raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onVis);
    };
  }
};
