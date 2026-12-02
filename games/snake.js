// Snake: eat the apples, don't hit the walls or yourself.
Arcade.games.snake = {
  mount(stage){
    const A = Arcade;
    const N = 20, CELL = 22, W = N * CELL, H = N * CELL;
    const set = A.header(stage, 'Snake', 'Eat the apples to grow. Hitting a wall or your own tail ends the run. It speeds up as you grow.', ['Score','Best']);
    const cv = A.canvas(stage, W, H, 460);
    const ctx = cv.ctx;
    const ov = A.overlay(cv.wrap);
    const hint = A.el('<p class="hint">Arrow keys or WASD to steer, Space to pause. On a phone, swipe on the board or use the arrows.</p>');

    let snake, dir, queue, food, score, best = A.store('snake-best') || 0, alive = false, paused = false;
    let stepMs, acc = 0, last = 0, raf = 0, bonus = null, eaten = 0;
    set('Best', best);

    function reset(){
      snake = [{x:7,y:10},{x:6,y:10},{x:5,y:10}];
      dir = {x:1,y:0}; queue = []; score = 0; eaten = 0; stepMs = 125; bonus = null;
      set('Score', 0);
      placeFood();
    }
    function free(){
      while(true){
        const p = {x: Math.floor(Math.random()*N), y: Math.floor(Math.random()*N)};
        if(!snake.some(s => s.x === p.x && s.y === p.y) && !(food && food.x === p.x && food.y === p.y)) return p;
      }
    }
    function placeFood(){ food = null; food = free(); }

    const VEC = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
    function turn(name){
      if(!alive){ if(!ov.visible) return; start(); }
      if(paused) return;
      const v = VEC[name];
      const lastDir = queue.length ? queue[queue.length-1] : dir;
      if(v.x === -lastDir.x && v.y === -lastDir.y) return;
      if(v.x === lastDir.x && v.y === lastDir.y) return;
      if(queue.length < 3) queue.push(v);
    }

    function step(){
      if(queue.length) dir = queue.shift();
      const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
      const willEat = head.x === food.x && head.y === food.y;
      const body = willEat ? snake : snake.slice(0, -1);
      if(head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some(s => s.x === head.x && s.y === head.y)){
        return die();
      }
      snake.unshift(head);
      if(willEat){
        score += 10; eaten++;
        stepMs = Math.max(62, 125 - eaten * 2.2);
        placeFood();
        if(eaten % 5 === 0 && !bonus){ bonus = Object.assign(free(), {ttl: 40}); }
      } else snake.pop();
      if(bonus){
        if(head.x === bonus.x && head.y === bonus.y){ score += 50; bonus = null; }
        else if(--bonus.ttl <= 0) bonus = null;
      }
      set('Score', score);
    }

    function die(){
      alive = false;
      if(score > best){ best = score; A.store('snake-best', best); set('Best', best); }
      draw();
      ov.show('Game over', `You scored ${score}${score === best && score > 0 ? ', a new best!' : '.'}`, 'Play again', start);
    }

    function start(){
      reset(); alive = true; paused = false; ov.hide(); acc = 0; last = performance.now();
    }

    function loop(t){
      raf = requestAnimationFrame(loop);
      const dt = Math.min(100, t - last); last = t;
      if(alive && !paused){
        acc += dt;
        while(acc >= stepMs && alive){ acc -= stepMs; step(); }
      }
      draw(t);
    }

    function roundRect(x, y, w, h, r){
      ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r);
      ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath();
    }

    function draw(t = 0){
      const light = A.isLight();
      ctx.fillStyle = light ? '#E9F2E4' : '#121A15';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = light ? '#DFEBD8' : '#16211A';
      for(let y = 0; y < N; y++) for(let x = (y % 2); x < N; x += 2) ctx.fillRect(x*CELL, y*CELL, CELL, CELL);
      if(!snake) return;
      // apple
      const fx = food.x*CELL + CELL/2, fy = food.y*CELL + CELL/2, pulse = 1 + Math.sin(t/180) * .06;
      ctx.fillStyle = '#E8473B';
      ctx.beginPath(); ctx.arc(fx, fy + 1, CELL*.38*pulse, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#2EAD62';
      ctx.beginPath(); ctx.ellipse(fx + 3, fy - CELL*.36, 4, 2.2, -.6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.arc(fx - 3, fy - 2, 2.4, 0, Math.PI*2); ctx.fill();
      // bonus star
      if(bonus){
        const bx = bonus.x*CELL + CELL/2, by = bonus.y*CELL + CELL/2;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(t/400);
        ctx.fillStyle = bonus.ttl < 12 && Math.floor(t/120) % 2 ? 'rgba(232,177,10,.35)' : '#E8B10A';
        ctx.beginPath();
        for(let i = 0; i < 10; i++){ const r = i % 2 ? 4 : 10, a = i * Math.PI / 5; ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      // snake body
      const n = snake.length;
      snake.forEach((s, i) => {
        const k = i / Math.max(1, n - 1);
        ctx.fillStyle = `hsl(${145 - k*25} 55% ${light ? 38 + k*12 : 45 + k*10}%)`;
        const pad = i === 0 ? 1 : 2 + k*1.5;
        roundRect(s.x*CELL + pad, s.y*CELL + pad, CELL - pad*2, CELL - pad*2, 7);
        ctx.fill();
      });
      // eyes
      const h = snake[0], cx = h.x*CELL + CELL/2, cy = h.y*CELL + CELL/2;
      const px = -dir.y, py = dir.x;
      [-1, 1].forEach(sgn => {
        const ex = cx + dir.x*4 + px*5*sgn, ey = cy + dir.y*4 + py*5*sgn;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex + dir.x*1.3, ey + dir.y*1.3, 1.7, 0, Math.PI*2); ctx.fill();
      });
      if(paused && alive){
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = '800 30px Archivo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Paused', W/2, H/2);
      }
    }

    function onKey(e){
      if(e.key === ' ' || e.key === 'p' || e.key === 'P'){
        if(alive){ paused = !paused; e.preventDefault(); }
        return;
      }
      const d = A.KEYDIR[e.key];
      if(d){ e.preventDefault(); turn(d); }
    }

    A.swipe(cv.canvas, turn);
    A.dpad(stage, turn);
    stage.appendChild(hint);
    window.addEventListener('keydown', onKey);
    reset();
    ov.show('Snake', 'Press any arrow key or tap Play.', 'Play', start);
    last = performance.now();
    raf = requestAnimationFrame(loop);
    const onVis = () => { if(document.hidden && alive) paused = true; };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
    };
  }
};
