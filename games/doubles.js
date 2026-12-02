// Doubles: slide the tiles, merge matching numbers, and build up to 2048.
Arcade.games.doubles = {
  mount(stage){
    const A = Arcade, N = 4;
    let grid, score, best = A.store('doubles-best') || 0, over, won, keepGoing, undoState = null, id = 0;

    const set = A.header(stage, 'Doubles', 'Slide every tile in one direction. Two tiles with the same number merge into one worth double. Reach the 2048 tile to win, then keep going for a high score.', ['Score','Best']);
    set('Best', best);
    const wrap = A.el(`<div class="play dbl-play"><div class="dbl" aria-label="Doubles board"></div></div>`);
    stage.appendChild(wrap);
    const board = wrap.querySelector('.dbl');
    const ov = A.overlay(wrap);
    const ctrls = A.el('<div class="controls"><button class="btn small" type="button" data-new>New game</button><button class="btn small ghost" type="button" data-undo>Undo</button></div>');
    stage.appendChild(ctrls);
    stage.appendChild(A.el('<p class="hint">Arrow keys or WASD to slide. On a phone, swipe on the board.</p>'));

    for(let i = 0; i < N * N; i++) board.appendChild(A.el('<div class="dbl-cell"></div>'));
    const layer = A.el('<div class="dbl-layer"></div>'); board.appendChild(layer);

    function empty(){ const out = []; for(let r = 0; r < N; r++) for(let c = 0; c < N; c++) if(!grid[r][c]) out.push([r, c]); return out; }
    function addTile(){
      const e = empty(); if(!e.length) return;
      const [r, c] = e[Math.floor(Math.random() * e.length)];
      grid[r][c] = { v: Math.random() < .9 ? 2 : 4, id: ++id, isNew: true };
    }
    function newGame(){
      grid = Array.from({ length: N }, () => Array(N).fill(null));
      score = 0; over = false; won = false; keepGoing = false; undoState = null;
      addTile(); addTile(); set('Score', 0); ov.hide(); render();
    }
    const snapshot = () => ({ g: grid.map(r => r.map(t => t ? { v: t.v, id: t.id } : null)), score });

    function move(dir){
      if(over || (won && !keepGoing)) return;
      const before = snapshot();
      let moved = false, gained = 0;
      const get = (i, k) => dir === 'left' ? [i, k] : dir === 'right' ? [i, N - 1 - k] : dir === 'up' ? [k, i] : [N - 1 - k, i];
      for(let i = 0; i < N; i++){
        const line = [];
        for(let k = 0; k < N; k++){ const [r, c] = get(i, k); if(grid[r][c]) line.push(grid[r][c]); }
        const out = [];
        for(let k = 0; k < line.length; k++){
          const t = { v: line[k].v, id: line[k].id };
          if(k + 1 < line.length && line[k + 1].v === t.v){
            t.v *= 2; t.merged = true; t.id = ++id; gained += t.v; k++;
            if(t.v === 2048 && !keepGoing) won = true;
          }
          out.push(t);
        }
        for(let k = 0; k < N; k++){
          const [r, c] = get(i, k), nt = out[k] || null, old = grid[r][c];
          if((old && old.id) !== (nt && nt.id) || (old && nt && old.v !== nt.v)) moved = true;
          grid[r][c] = nt;
        }
      }
      if(!moved) return;
      undoState = before;
      score += gained; set('Score', score);
      if(score > best){ best = score; A.store('doubles-best', best); set('Best', best); }
      addTile(); render();
      if(won && !keepGoing){ ov.show('You made 2048!', 'Nice work. Keep going to chase a higher score?', 'Keep going', () => { keepGoing = true; ov.hide(); }); return; }
      if(!canMove()){ over = true; ov.show('No moves left', `You scored ${score}${score === best && score > 0 ? ', a new best!' : '.'}`, 'Play again', newGame); }
    }
    function canMove(){
      if(empty().length) return true;
      for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){
        const v = grid[r][c].v;
        if((c + 1 < N && grid[r][c + 1].v === v) || (r + 1 < N && grid[r + 1][c].v === v)) return true;
      }
      return false;
    }
    function undo(){
      if(!undoState) return;
      grid = undoState.g; score = undoState.score; undoState = null; over = false; ov.hide();
      set('Score', score); render();
    }
    function render(){
      layer.innerHTML = '';
      for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){
        const t = grid[r][c]; if(!t) continue;
        const el = A.el(`<div class="dbl-tile v${Math.min(t.v, 4096)}${t.isNew ? ' new' : ''}${t.merged ? ' merged' : ''}"></div>`);
        el.style.setProperty('--r', r); el.style.setProperty('--c', c);
        el.textContent = t.v; if(t.v >= 1024) el.classList.add('small');
        layer.appendChild(el);
        delete t.isNew; delete t.merged;
      }
    }

    function onKey(e){
      if(e.target.tagName === 'SELECT') return;
      const d = A.KEYDIR[e.key];
      if(d){ e.preventDefault(); move(d); }
    }
    window.addEventListener('keydown', onKey);
    A.swipe(board, move);
    ctrls.querySelector('[data-new]').addEventListener('click', newGame);
    ctrls.querySelector('[data-undo]').addEventListener('click', undo);
    newGame();
    return () => { window.removeEventListener('keydown', onKey); };
  }
};
