// Glowbug: a maze chase. Collect every spark while three shades hunt you.
// Grab a big star and the shades turn pale for a few seconds, so you can catch them.
Arcade.games.glowbug = {
  MAZE: [
    "#################",
    "#o.....#.#.....o#",
    "#.###.##.##.###.#",
    "#...............#",
    "#.###.#####.###.#",
    "#...#.......#...#",
    "###.#.##=##.#.###",
    "....#.#EEE#.#....",
    "###.#.#####.#.###",
    "#.......#.......#",
    "#.###.#.#.#.###.#",
    "#o..#.......#..o#",
    "##.#.#.###.#.#.##",
    "#....#..P..#....#",
    "#.##...#.#...##.#",
    "#.....#...#.....#",
    "#################"
  ],
  mount(stage){
    const A = Arcade;
    const MAZE = this.MAZE, ROWS = MAZE.length, COLS = MAZE[0].length, T = 24;
    const W = COLS * T, H = ROWS * T + 28;
    const set = A.header(stage, 'Glowbug', 'Guide the firefly through the maze and collect every spark. Grab a big star and the shades turn pale, so you can catch them for bonus points.', ['Score','Level','Best']);
    const cv = A.canvas(stage, W, H, 470);
    const ctx = cv.ctx;
    const ov = A.overlay(cv.wrap);
    const hint = A.el('<p class="hint">Arrow keys or WASD to move, Space to pause. On a phone, swipe on the maze or use the arrows.</p>');

    const DIRS = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} };
    const NONE = {x:0,y:0};
    const DOOR = {x:8, y:6}, EXIT = {x:8, y:5}, HOME = {x:8, y:7};

    let grid, dotsLeft, score = 0, best = A.store('glowbug-best') || 0, lives = 3, level = 1;
    let player, shades, wanted = null, state = 'ready', timer = 0, frightT = 0, chain = 0, modeT = 0, chase = false;
    let popups = [], raf = 0, last = 0, paused = false, clock = 0;
    set('Best', best);

    const wrapX = (x) => ((x % COLS) + COLS) % COLS;
    const tile = (x, y) => (y < 0 || y >= ROWS) ? '#' : grid[y][wrapX(x)];
    const isWall = (x, y, ghostDoor) => { const t = tile(x, y); return t === '#' || (t === '=' && !ghostDoor) || (t === 'E' && !ghostDoor); };

    function buildGrid(){
      grid = MAZE.map(r => r.split(''));
      dotsLeft = 0;
      for(let y = 0; y < ROWS; y++) for(let x = 0; x < COLS; x++){
        if(grid[y][x] === 'P') grid[y][x] = '.';
        if(grid[y][x] === '.' || grid[y][x] === 'o') dotsLeft++;
      }
      // no sparks in the side tunnels
      [0,1,2,14,15,16].forEach(x => { if(grid[7][x] === '.'){ grid[7][x] = ' '; dotsLeft--; } });
    }

    const SHADE_DEFS = [
      { name:'Ember', color:'#FF5A4E', start:{x:8,y:5}, corner:{x:15,y:1}, delay:0 },
      { name:'Moss',  color:'#3CCB7F', start:{x:7,y:7}, corner:{x:1,y:1},  delay:3 },
      { name:'Frost', color:'#4FB6FF', start:{x:9,y:7}, corner:{x:1,y:15}, delay:7 }
    ];

    function placeActors(){
      player = { x:8, y:13, dir:NONE, face:DIRS.left, speed: 6.4 };
      wanted = null;
      shades = SHADE_DEFS.map(d => ({
        def:d, x:d.start.x, y:d.start.y, dir: d.delay === 0 ? DIRS.left : NONE,
        mode: d.delay === 0 ? 'roam' : 'house', wait: d.delay, scared:false
      }));
      frightT = 0; modeT = 0; chase = false;
    }

    function newGame(){ score = 0; lives = 3; level = 1; set('Score', 0); set('Level', 1); buildGrid(); placeActors(); getReady(); }
    function getReady(){ state = 'ready'; timer = 1.6; ov.hide(); paused = false; }

    const atCenter = (e) => Math.abs(e.x - Math.round(e.x)) < 1e-6 && Math.abs(e.y - Math.round(e.y)) < 1e-6;
    function snap(e){ e.x = Math.round(e.x); e.y = Math.round(e.y); }
    const open = (e, d, door) => !isWall(Math.round(e.x) + d.x, Math.round(e.y) + d.y, door);

    // Move an entity along the grid; choose() is called each time it reaches a tile center.
    function travel(e, dist, choose){
      let guard = 0;
      while(dist > 1e-9 && guard++ < 20){
        if(atCenter(e)){
          snap(e);
          if(e.x < 0) e.x += COLS; if(e.x >= COLS) e.x -= COLS;
          choose(e);
          if(e.dir === NONE) return;
        }
        let toCenter;
        if(e.dir.x > 0) toCenter = Math.floor(e.x + 1e-9) + 1 - e.x;
        else if(e.dir.x < 0) toCenter = e.x - Math.ceil(e.x - 1e-9) + 1;
        else if(e.dir.y > 0) toCenter = Math.floor(e.y + 1e-9) + 1 - e.y;
        else toCenter = e.y - Math.ceil(e.y - 1e-9) + 1;
        if(toCenter > 1) toCenter -= 1;
        if(toCenter < 1e-9) toCenter = 1;
        const s = Math.min(dist, toCenter);
        e.x += e.dir.x * s; e.y += e.dir.y * s; dist -= s;
        if(Math.abs(e.x - Math.round(e.x)) < 1e-6) e.x = Math.round(e.x);
        if(Math.abs(e.y - Math.round(e.y)) < 1e-6) e.y = Math.round(e.y);
      }
    }

    function playerChoose(p){
      eat(p.x, p.y);
      if(wanted && open(p, wanted, false)) p.dir = wanted;
      else if(!open(p, p.dir, false)) p.dir = NONE;
      if(p.dir !== NONE) p.face = p.dir;
    }

    function eat(x, y){
      const t = grid[y][wrapX(x)];
      if(t === '.'){ grid[y][wrapX(x)] = ' '; score += 10; dotsLeft--; }
      else if(t === 'o'){
        grid[y][wrapX(x)] = ' '; score += 50; dotsLeft--;
        frightT = Math.max(2.5, 7 - (level - 1) * .8); chain = 0;
        shades.forEach(s => { if(s.mode === 'roam'){ s.scared = true; if(s.dir !== NONE) s.dir = {x:-s.dir.x, y:-s.dir.y}; } });
      } else return;
      set('Score', score);
      if(dotsLeft === 0){ state = 'cleared'; timer = 1.8; }
    }

    // Shortest-path first step from (sx,sy) to target, shades may use the house door.
    function bfsStep(sx, sy, tx, ty){
      if(sx === tx && sy === ty) return NONE;
      const prev = new Map(), q = [[sx, sy]], key = (x, y) => y * COLS + x;
      prev.set(key(sx, sy), null);
      while(q.length){
        const [x, y] = q.shift();
        if(x === tx && y === ty) break;
        for(const d of Object.values(DIRS)){
          const nx = wrapX(x + d.x), ny = y + d.y;
          if(isWall(nx, ny, true) || prev.has(key(nx, ny))) continue;
          prev.set(key(nx, ny), [x, y, d]); q.push([nx, ny]);
        }
      }
      let k = key(tx, ty);
      if(!prev.has(k)) return NONE;
      let step = prev.get(k);
      while(step && !(step[0] === sx && step[1] === sy)) step = prev.get(key(step[0], step[1]));
      return step ? step[2] : NONE;
    }

    function targetFor(s, i){
      const px = Math.round(player.x), py = Math.round(player.y);
      if(!chase) return s.def.corner;
      if(i === 0) return {x:px, y:py};
      if(i === 1) return {x:px + player.face.x * 4, y:py + player.face.y * 4};
      const dx = s.x - px, dy = s.y - py;
      return dx*dx + dy*dy > 36 ? {x:px, y:py} : s.def.corner;
    }

    function shadeChoose(s, i){
      if(s.mode === 'leave'){
        if(s.x === EXIT.x && s.y === EXIT.y){ s.mode = 'roam'; s.dir = DIRS.left; }
        else { s.dir = bfsStep(s.x, s.y, EXIT.x, EXIT.y); return; }
      }
      if(s.mode === 'eaten'){
        if(s.x === HOME.x && s.y === HOME.y){ s.mode = 'leave'; s.scared = false; s.dir = bfsStep(s.x, s.y, EXIT.x, EXIT.y); }
        else s.dir = bfsStep(s.x, s.y, HOME.x, HOME.y);
        return;
      }
      const back = {x:-s.dir.x, y:-s.dir.y};
      let opts = Object.values(DIRS).filter(d => !(d.x === back.x && d.y === back.y) && open(s, d, false));
      if(!opts.length) opts = Object.values(DIRS).filter(d => open(s, d, false));
      if(!opts.length){ s.dir = NONE; return; }
      if(s.scared){ s.dir = opts[Math.floor(Math.random() * opts.length)]; return; }
      const tg = targetFor(s, i);
      let bestD = Infinity, pick = opts[0];
      for(const d of opts){
        const nx = s.x + d.x, ny = s.y + d.y, dd = (nx - tg.x) ** 2 + (ny - tg.y) ** 2;
        if(dd < bestD){ bestD = dd; pick = d; }
      }
      s.dir = pick;
    }

    function shadeSpeed(s){
      const base = Math.min(6.6, 5.3 + (level - 1) * .3);
      if(s.mode === 'eaten') return 12;
      if(s.mode === 'house') return 0;
      if(s.mode === 'leave') return 3.5;
      if(s.scared) return 3.4;
      if(Math.round(s.y) === 7 && (s.x < 3 || s.x > 13)) return base * .55;
      return base;
    }

    function update(dt){
      clock += dt;
      popups.forEach(p => p.t -= dt); popups = popups.filter(p => p.t > 0);
      if(state === 'ready'){ timer -= dt; if(timer <= 0) state = 'play'; return; }
      if(state === 'dying'){ timer -= dt; if(timer <= 0){ if(lives <= 0) gameOver(); else { placeActors(); getReady(); } } return; }
      if(state === 'cleared'){ timer -= dt; if(timer <= 0){ level++; set('Level', level); buildGrid(); placeActors(); getReady(); } return; }
      if(state !== 'play') return;

      if(frightT > 0){ frightT -= dt; if(frightT <= 0) shades.forEach(s => s.scared = false); }
      else {
        modeT += dt;
        const len = chase ? 20 : (level > 2 ? 4 : 7);
        if(modeT > len){ modeT = 0; chase = !chase; shades.forEach(s => { if(s.mode === 'roam' && s.dir !== NONE) s.dir = {x:-s.dir.x, y:-s.dir.y}; }); }
      }

      // player: allow instant reversal between tiles
      if(wanted && player.dir !== NONE && wanted.x === -player.dir.x && wanted.y === -player.dir.y) player.dir = wanted;
      if(player.dir === NONE && wanted && atCenter(player) && open(player, wanted, false)){ player.dir = wanted; player.face = wanted; }
      travel(player, player.speed * dt, playerChoose);
      if(atCenter(player)) eat(Math.round(player.x), Math.round(player.y));
      if(state !== 'play') return;

      shades.forEach((s, i) => {
        if(s.mode === 'house'){
          s.wait -= dt;
          s.bob = Math.sin(clock * 6 + i) * .15;
          if(s.wait <= 0){ s.mode = 'leave'; s.bob = 0; s.dir = bfsStep(s.x, s.y, EXIT.x, EXIT.y); }
          return;
        }
        travel(s, shadeSpeed(s) * dt, (e) => shadeChoose(e, i));
        if(s.dir === NONE && s.mode !== 'house') shadeChoose(s, i);
      });

      for(const s of shades){
        if(s.mode === 'eaten' || s.mode === 'house') continue;
        let dx = Math.abs(s.x - player.x); dx = Math.min(dx, COLS - dx);
        if(dx * dx + (s.y - player.y) ** 2 < .45){
          if(s.scared){
            chain++; const pts = 100 * 2 ** chain; score += pts; set('Score', score);
            popups.push({x:s.x, y:s.y, text:String(pts), t:1});
            s.mode = 'eaten'; s.scared = false;
          } else {
            lives--; state = 'dying'; timer = 1.4; return;
          }
        }
      }
    }

    function gameOver(){
      state = 'over';
      if(score > best){ best = score; A.store('glowbug-best', best); set('Best', best); }
      ov.show('Game over', `You reached level ${level} with ${score} points${score === best && score > 0 ? ', a new best!' : '.'}`, 'Play again', newGame);
    }

    // ---------- drawing ----------
    function drawWalls(light){
      ctx.lineCap = 'round';
      const col = light ? '#6C5CE0' : '#7C6CF0';
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 10;
      for(let y = 0; y < ROWS; y++) for(let x = 0; x < COLS; x++){
        if(MAZE[y][x] !== '#') continue;
        const cx = x*T + T/2, cy = y*T + T/2;
        const W_ = (xx, yy) => MAZE[yy] && MAZE[yy][xx] === '#';
        if(!W_(x-1,y) && !W_(x+1,y) && !W_(x,y-1) && !W_(x,y+1)){
          ctx.beginPath(); ctx.moveTo(cx - 4, cy - 7); ctx.arcTo(cx + 7, cy - 7, cx + 7, cy + 7, 4); ctx.arcTo(cx + 7, cy + 7, cx - 7, cy + 7, 4);
          ctx.arcTo(cx - 7, cy + 7, cx - 7, cy - 7, 4); ctx.arcTo(cx - 7, cy - 7, cx + 7, cy - 7, 4); ctx.closePath(); ctx.fill();
          continue;
        }
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI*2); ctx.fill();
        if(x + 1 < COLS && MAZE[y][x+1] === '#'){ ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + T, cy); ctx.stroke(); }
        if(y + 1 < ROWS && MAZE[y+1][x] === '#'){ ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + T); ctx.stroke(); }
      }
      // house door
      ctx.strokeStyle = light ? '#C9A227' : '#E8B10A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(DOOR.x*T + 3, DOOR.y*T + T/2); ctx.lineTo(DOOR.x*T + T - 3, DOOR.y*T + T/2); ctx.stroke();
    }

    function drawFirefly(light){
      const cx = player.x*T + T/2, cy = player.y*T + T/2;
      const ang = Math.atan2(player.face.y, player.face.x);
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, T*1.1);
      g.addColorStop(0, 'rgba(255,236,120,.65)'); g.addColorStop(1, 'rgba(255,236,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, T*1.1, 0, Math.PI*2); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      const flap = Math.sin(clock * 30) * .35;
      ctx.fillStyle = light ? 'rgba(120,150,200,.55)' : 'rgba(220,235,255,.55)';
      ctx.beginPath(); ctx.ellipse(-1, -6, 7, 3.6, -.5 - flap, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-1, 6, 7, 3.6, .5 + flap, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#FFE45C'; ctx.beginPath(); ctx.ellipse(-3, 0, 7, 5.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#3A2F4A'; ctx.beginPath(); ctx.arc(5, 0, 4.2, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(6.5, -1.8, 1.3, 0, Math.PI*2); ctx.arc(6.5, 1.8, 1.3, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }

    function drawShade(s, i){
      const cx = s.x*T + T/2, cy = (s.y + (s.bob || 0))*T + T/2;
      const d = s.dir === NONE ? {x:0, y:1} : s.dir;
      if(s.mode !== 'eaten'){
        const flash = s.scared && frightT < 2 && Math.floor(clock * 6) % 2;
        const col = s.scared ? (flash ? '#F2F4F8' : '#8FA3C7') : s.def.color;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(clock * (s.scared ? 1 : 2.4) * (i % 2 ? -1 : 1));
        ctx.fillStyle = col; ctx.beginPath();
        for(let k = 0; k < 16; k++){ const r = k % 2 ? 7.5 : 10.5, a = k * Math.PI / 8; ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); }
        ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI*2); ctx.fill();
      }
      // eyes
      [-1, 1].forEach(sg => {
        const ex = cx + sg*3.6, ey = cy - 1;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 3, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = s.scared ? '#5B6B8C' : '#14161B'; ctx.beginPath(); ctx.arc(ex + d.x*1.4, ey + d.y*1.4, 1.6, 0, Math.PI*2); ctx.fill();
      });
    }

    function draw(){
      const light = A.isLight();
      ctx.fillStyle = light ? '#F4F1FA' : '#0E0D18'; ctx.fillRect(0, 0, W, H);
      drawWalls(light);
      for(let y = 0; y < ROWS; y++) for(let x = 0; x < COLS; x++){
        const t = grid[y][x], cx = x*T + T/2, cy = y*T + T/2;
        if(t === '.'){ ctx.fillStyle = light ? '#C98A12' : '#FFD86B'; ctx.beginPath(); ctx.arc(cx, cy, 2.4, 0, Math.PI*2); ctx.fill(); }
        else if(t === 'o'){
          const r = 6 + Math.sin(clock * 6) * 1.2;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(clock);
          ctx.fillStyle = light ? '#E09A00' : '#FFE45C'; ctx.beginPath();
          for(let k = 0; k < 10; k++){ const rr = k % 2 ? r * .45 : r, a = k * Math.PI / 5; ctx.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); }
          ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
      if(state !== 'dying' || Math.floor(clock * 8) % 2) drawFirefly(light);
      if(state !== 'dying') shades.forEach(drawShade);
      ctx.textAlign = 'center'; ctx.font = '800 13px Archivo, sans-serif';
      popups.forEach(p => { ctx.fillStyle = light ? '#14161B' : '#fff'; ctx.fillText(p.text, p.x*T + T/2, p.y*T + T/2 - (1 - p.t) * 14); });
      // lives bar
      const by = ROWS * T + 14;
      ctx.textAlign = 'left'; ctx.font = '600 12px Instrument Sans, sans-serif'; ctx.fillStyle = light ? '#6B6A65' : '#9AA1AC';
      ctx.fillText('Lives', 8, by + 4);
      for(let i = 0; i < lives; i++){ ctx.fillStyle = '#FFE45C'; ctx.beginPath(); ctx.arc(52 + i*18, by, 5.5, 0, Math.PI*2); ctx.fill(); }
      ctx.textAlign = 'right';
      if(frightT > 0) ctx.fillText(`Shades pale: ${frightT.toFixed(1)}s`, W - 8, by + 4);
      if(state === 'ready' || state === 'cleared' || paused){
        ctx.textAlign = 'center'; ctx.font = '800 22px Archivo, sans-serif'; ctx.fillStyle = '#FFE45C';
        ctx.fillText(paused ? 'Paused' : state === 'cleared' ? `Level ${level} cleared!` : `Level ${level}, get ready`, W/2, 11 * T - 6);
      }
    }

    function loop(t){
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if(!paused && state !== 'over' && state !== 'menu') update(dt);
      else clock += dt;
      draw();
    }

    function steer(name){
      if(state === 'menu' || state === 'over'){ if(ov.visible) newGame(); }
      wanted = DIRS[name];
    }
    function onKey(e){
      if(e.key === ' ' || e.key === 'p' || e.key === 'P'){
        if(state !== 'menu' && state !== 'over'){ paused = !paused; e.preventDefault(); }
        return;
      }
      const d = A.KEYDIR[e.key];
      if(d){ e.preventDefault(); steer(d); }
    }
    A.swipe(cv.canvas, steer);
    A.dpad(stage, steer);
    stage.appendChild(hint);
    window.addEventListener('keydown', onKey);
    const onVis = () => { if(document.hidden && state === 'play') paused = true; };
    document.addEventListener('visibilitychange', onVis);

    buildGrid(); placeActors(); state = 'menu';
    ov.show('Glowbug', 'Collect every spark. Avoid the shades until you grab a big star.', 'Play', newGame);
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
    };
  }
};
