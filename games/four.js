// Four in a Row: drop discs and line up four before the computer does.
Arcade.games.four = {
  mount(stage){
    const A = Arcade;
    const C = 7, R = 6, CELL = 66, PAD = 12, W = C * CELL + PAD * 2, H = R * CELL + PAD * 2 + CELL;
    const YOU = 1, AI = 2, COL = { 1:'#E2445C', 2:'#F2C230' };
    const DEPTH = { 1:1, 2:4, 3:7 };
    const saved = A.store('four-settings') || {};
    let level = saved.level || 2, youFirst = saved.first !== false;
    let board, turn, over, hover = -1, drop = null, winLine = null, record = A.store('four-record') || { w:0, l:0, d:0 }, aiTimer = 0, raf = 0;

    const set = A.header(stage, 'Four in a Row', 'Take turns dropping discs into the grid. Line up four of your red discs across, down or diagonally before the computer lines up its yellow ones.', ['Wins','Losses','Draws']);
    const showRec = () => { set('Wins', record.w); set('Losses', record.l); set('Draws', record.d); };
    showRec();
    const bar = A.el(`
      <div class="row" style="justify-content:center;margin-top:0">
        <label class="inline">Level <select data-lv><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select></label>
        <label class="inline">First move <select data-first><option value="you">You</option><option value="ai">Computer</option></select></label>
        <button class="btn small" type="button" data-new>New game</button>
      </div>`);
    stage.appendChild(bar);
    const status = A.el('<div class="status" style="text-align:center;max-width:470px;margin:0 auto 12px" aria-live="polite"></div>');
    stage.appendChild(status);
    const cv = A.canvas(stage, W, H, 470);
    const ctx = cv.ctx;
    stage.appendChild(A.el('<p class="hint">Click or tap a column to drop a disc. On a keyboard, use the left and right arrows and press Enter.</p>'));
    bar.querySelector('[data-lv]').value = level;
    bar.querySelector('[data-first]').value = youFirst ? 'you' : 'ai';

    const save = () => A.store('four-settings', { level, first: youFirst });
    function newGame(){
      clearTimeout(aiTimer);
      board = Array.from({ length: R }, () => Array(C).fill(0));
      over = false; winLine = null; drop = null;
      turn = youFirst ? YOU : AI;
      say(); if(turn === AI) aiMove();
    }
    function say(t){
      status.classList.toggle('end', !!over);
      status.textContent = t || (turn === YOU ? 'Your move: drop a red disc' : 'The computer is thinking…');
    }
    const openRow = (b, c) => { for(let r = R - 1; r >= 0; r--) if(!b[r][c]) return r; return -1; };

    function findWin(b, p){
      const dirs = [[0,1],[1,0],[1,1],[1,-1]];
      for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
        if(b[r][c] !== p) continue;
        for(const [dr, dc] of dirs){
          const line = [[r, c]];
          for(let k = 1; k < 4; k++){ const rr = r + dr * k, cc = c + dc * k;
            if(rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr][cc] !== p) break; line.push([rr, cc]); }
          if(line.length === 4) return line;
        }
      }
      return null;
    }
    const full = (b) => b[0].every(v => v);

    // scoring for the computer: count open windows of four
    function evalWin(w, p){
      const o = p === AI ? YOU : AI, mine = w.filter(v => v === p).length, theirs = w.filter(v => v === o).length, empty = 4 - mine - theirs;
      if(mine === 4) return 1000;
      if(mine === 3 && empty === 1) return 6;
      if(mine === 2 && empty === 2) return 2;
      if(theirs === 3 && empty === 1) return -5;
      return 0;
    }
    function score(b){
      let s = 0;
      for(let r = 0; r < R; r++) if(b[r][3] === AI) s += 3; else if(b[r][3] === YOU) s -= 3;
      for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
        if(c + 3 < C) s += evalWin([b[r][c], b[r][c+1], b[r][c+2], b[r][c+3]], AI);
        if(r + 3 < R) s += evalWin([b[r][c], b[r+1][c], b[r+2][c], b[r+3][c]], AI);
        if(r + 3 < R && c + 3 < C) s += evalWin([b[r][c], b[r+1][c+1], b[r+2][c+2], b[r+3][c+3]], AI);
        if(r + 3 < R && c - 3 >= 0) s += evalWin([b[r][c], b[r+1][c-1], b[r+2][c-2], b[r+3][c-3]], AI);
      }
      return s;
    }
    const ORDER = [3, 2, 4, 1, 5, 0, 6];
    function minimax(b, depth, alpha, beta, maxi){
      if(findWin(b, AI)) return 100000 + depth;
      if(findWin(b, YOU)) return -100000 - depth;
      if(full(b) || depth === 0) return score(b);
      if(maxi){
        let v = -Infinity;
        for(const c of ORDER){ const r = openRow(b, c); if(r < 0) continue;
          b[r][c] = AI; v = Math.max(v, minimax(b, depth - 1, alpha, beta, false)); b[r][c] = 0;
          alpha = Math.max(alpha, v); if(alpha >= beta) break; }
        return v;
      } else {
        let v = Infinity;
        for(const c of ORDER){ const r = openRow(b, c); if(r < 0) continue;
          b[r][c] = YOU; v = Math.min(v, minimax(b, depth - 1, alpha, beta, true)); b[r][c] = 0;
          beta = Math.min(beta, v); if(alpha >= beta) break; }
        return v;
      }
    }
    function pickColumn(){
      const b = board.map(r => r.slice());
      const legal = ORDER.filter(c => openRow(b, c) >= 0);
      if(level === 1 && Math.random() < .45) return legal[Math.floor(Math.random() * legal.length)];
      let best = -Infinity, pick = legal[0];
      for(const c of legal){
        const r = openRow(b, c); b[r][c] = AI;
        const v = minimax(b, DEPTH[level] - 1, -Infinity, Infinity, false) + (level === 1 ? Math.random() * 8 : 0);
        b[r][c] = 0;
        if(v > best){ best = v; pick = c; }
      }
      return pick;
    }
    function aiMove(){
      say();
      aiTimer = setTimeout(() => { if(!over) place(pickColumn(), AI); }, 380);
    }
    function place(c, p){
      const r = openRow(board, c); if(r < 0) return false;
      drop = { c, r, p, y: PAD + CELL / 2, ty: PAD + CELL + r * CELL + CELL / 2, v: 0 };
      return true;
    }
    function landed(){
      const { c, r, p } = drop; board[r][c] = p; drop = null;
      const line = findWin(board, p);
      if(line){
        over = true; winLine = line;
        if(p === YOU){ record.w++; say('You win! Four in a row.'); } else { record.l++; say('The computer got four in a row. Rematch?'); }
        A.store('four-record', record); showRec(); return;
      }
      if(full(board)){ over = true; record.d++; A.store('four-record', record); showRec(); say("It's a draw, the board is full."); return; }
      turn = p === YOU ? AI : YOU;
      if(turn === AI) aiMove(); else say();
    }
    function humanPlay(c){
      if(over || drop || turn !== YOU || c < 0) return;
      if(place(c, YOU)) say('…');
    }

    function draw(){
      const light = A.isLight();
      ctx.clearRect(0, 0, W, H);
      // hover disc
      if(!over && !drop && turn === YOU && hover >= 0){
        ctx.fillStyle = COL[YOU]; ctx.globalAlpha = .55;
        ctx.beginPath(); ctx.arc(PAD + hover * CELL + CELL / 2, PAD + CELL / 2, CELL * .38, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
      if(drop){ ctx.fillStyle = COL[drop.p]; ctx.beginPath(); ctx.arc(PAD + drop.c * CELL + CELL / 2, drop.y, CELL * .38, 0, 7); ctx.fill(); }
      // board with holes
      const top = PAD + CELL;
      ctx.save();
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(PAD - 6, top - 6, C * CELL + 12, R * CELL + 12, 16) : ctx.rect(PAD - 6, top - 6, C * CELL + 12, R * CELL + 12);
      for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
        const x = PAD + c * CELL + CELL / 2, y = top + r * CELL + CELL / 2;
        ctx.moveTo(x + CELL * .38, y); ctx.arc(x, y, CELL * .38, 0, Math.PI * 2, true);
      }
      ctx.fillStyle = light ? '#3557B8' : '#2A3F86'; ctx.fill('evenodd');
      ctx.restore();
      for(let r = 0; r < R; r++) for(let c = 0; c < C; c++){
        const v = board[r][c], x = PAD + c * CELL + CELL / 2, y = top + r * CELL + CELL / 2;
        ctx.beginPath(); ctx.arc(x, y, CELL * .38, 0, 7);
        ctx.fillStyle = v ? COL[v] : (light ? '#F3F2EE' : '#0F1014'); ctx.fill();
        if(v){ ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.arc(x - 6, y - 7, CELL * .12, 0, 7); ctx.fill(); }
      }
      if(winLine){
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        const [a, b] = [winLine[0], winLine[3]];
        ctx.beginPath(); ctx.moveTo(PAD + a[1] * CELL + CELL / 2, top + a[0] * CELL + CELL / 2);
        ctx.lineTo(PAD + b[1] * CELL + CELL / 2, top + b[0] * CELL + CELL / 2); ctx.stroke();
      }
    }
    let last = 0;
    function loop(t){
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.033, (t - last) / 1000 || 0); last = t;
      if(drop){ drop.v += 2600 * dt; drop.y += drop.v * dt; if(drop.y >= drop.ty){ drop.y = drop.ty; landed(); } }
      draw();
    }
    const colAt = (e) => { const x = cv.point(e).x - PAD; const c = Math.floor(x / CELL); return c >= 0 && c < C ? c : -1; };
    cv.canvas.addEventListener('pointermove', (e) => { hover = colAt(e); });
    cv.canvas.addEventListener('pointerleave', () => { hover = -1; });
    cv.canvas.addEventListener('click', (e) => humanPlay(colAt(e)));
    function onKey(e){
      if(e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') return;
      if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); hover = hover < 0 ? 3 : (hover + (e.key === 'ArrowRight' ? 1 : C - 1)) % C; }
      else if((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && hover >= 0){ e.preventDefault(); humanPlay(hover); }
    }
    window.addEventListener('keydown', onKey);
    bar.querySelector('[data-lv]').addEventListener('change', (e) => { level = +e.target.value; save(); });
    bar.querySelector('[data-first]').addEventListener('change', (e) => { youFirst = e.target.value === 'you'; save(); newGame(); });
    bar.querySelector('[data-new]').addEventListener('click', newGame);

    newGame();
    last = performance.now(); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); clearTimeout(aiTimer); window.removeEventListener('keydown', onKey); };
  }
};
