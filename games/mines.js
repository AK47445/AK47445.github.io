// Mines: open every safe square. Numbers tell you how many mines touch that square.
Arcade.games.mines = {
  mount(stage){
    const A = Arcade;
    const LEVELS = { easy:{ c:9, r:9, m:10, name:'Easy' }, medium:{ c:12, r:12, m:22, name:'Medium' }, hard:{ c:16, r:16, m:40, name:'Hard' } };
    const NUMC = ['', '#3A8DDE', '#2EAD62', '#E2445C', '#7C5CE0', '#B5532A', '#1AA3A3', '#333', '#888'];
    let lv = A.store('mines-level') || 'easy'; if(!LEVELS[lv]) lv = 'easy';
    let cells, first, over, opened, flags, flagMode = false, timer = 0, secs = 0;

    const set = A.header(stage, 'Mines', 'Open every square that does not hide a mine. Each number shows how many mines touch that square. Right-click, long-press or use Flag mode to mark a mine. Your first click is always safe.', ['Mines left','Time','Best']);
    const box = A.el(`
      <div>
        <div class="row" style="justify-content:center;margin-top:0">
          <label class="inline">Level <select data-lv><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
          <button class="btn small ghost" type="button" data-flag aria-pressed="false">🚩 Flag mode: off</button>
          <button class="btn small" type="button" data-new>New game</button>
        </div>
        <div class="mines-wrap"><div class="mines" role="grid" aria-label="Mines board"></div><div class="mines-msg" hidden></div></div>
      </div>`);
    stage.appendChild(box);
    const grid = box.querySelector('.mines'), msg = box.querySelector('.mines-msg');
    const lvSel = box.querySelector('[data-lv]'), flagBtn = box.querySelector('[data-flag]');
    lvSel.value = lv;
    stage.appendChild(A.el('<p class="hint">Tip: click an opened number whose flags are all placed to open the rest of its neighbours.</p>'));

    const bestKey = () => 'mines-best-' + lv;
    const showBest = () => { const b = A.store(bestKey()); set('Best', b ? b + 's' : '—'); };

    function neighbours(i){
      const L = LEVELS[lv], x = i % L.c, y = Math.floor(i / L.c), out = [];
      for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){
        if(!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if(nx >= 0 && ny >= 0 && nx < L.c && ny < L.r) out.push(ny * L.c + nx);
      }
      return out;
    }
    function newGame(){
      const L = LEVELS[lv];
      clearInterval(timer); secs = 0; set('Time', 0);
      cells = Array.from({ length: L.c * L.r }, () => ({ mine:false, open:false, flag:false, n:0 }));
      first = true; over = false; opened = 0; flags = 0;
      set('Mines left', L.m); showBest();
      msg.hidden = true;
      grid.style.setProperty('--cols', L.c);
      grid.innerHTML = '';
      cells.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'mc'; b.dataset.i = i;
        grid.appendChild(b); c.el = b;
      });
    }
    function plant(safe){
      const L = LEVELS[lv], banned = new Set([safe, ...neighbours(safe)]);
      let placed = 0;
      while(placed < L.m){
        const i = Math.floor(Math.random() * cells.length);
        if(cells[i].mine || banned.has(i)) continue;
        cells[i].mine = true; placed++;
      }
      cells.forEach((c, i) => { c.n = neighbours(i).filter(j => cells[j].mine).length; });
      timer = setInterval(() => { secs++; set('Time', secs); }, 1000);
    }
    function paint(i){
      const c = cells[i], b = c.el;
      b.className = 'mc' + (c.open ? ' open' : '') + (c.flag ? ' flag' : '');
      b.textContent = c.flag && !c.open ? '🚩' : (c.open ? (c.mine ? '💣' : (c.n || '')) : '');
      b.style.color = c.open && !c.mine ? NUMC[c.n] : '';
    }
    function open(i){
      const stack = [i];
      while(stack.length){
        const j = stack.pop(), c = cells[j];
        if(c.open || c.flag) continue;
        c.open = true; opened++; paint(j);
        if(c.mine){ return lose(j); }
        if(c.n === 0) neighbours(j).forEach(k => { if(!cells[k].open) stack.push(k); });
      }
      if(opened === cells.length - LEVELS[lv].m) win();
    }
    function lose(i){
      over = true; clearInterval(timer);
      cells.forEach((c, j) => { if(c.mine){ c.open = true; paint(j); } else if(c.flag){ c.el.textContent = '❌'; } });
      cells[i].el.classList.add('boom');
      say('Boom! That was a mine. Try again?');
    }
    function win(){
      over = true; clearInterval(timer);
      cells.forEach((c, j) => { if(c.mine && !c.flag){ c.flag = true; paint(j); } });
      set('Mines left', 0);
      const prev = A.store(bestKey());
      const rec = !prev || secs < prev;
      if(rec){ A.store(bestKey(), secs); showBest(); }
      say(`Cleared in ${secs}s${rec ? ', a new best!' : '.'}`);
    }
    function say(t){ msg.innerHTML = ''; msg.appendChild(document.createTextNode(t + ' '));
      const b = A.el('<button class="btn small" type="button">New game</button>'); b.onclick = newGame; msg.appendChild(b); msg.hidden = false; }
    function toggleFlag(i){
      const c = cells[i]; if(c.open || over) return;
      c.flag = !c.flag; flags += c.flag ? 1 : -1; paint(i);
      set('Mines left', LEVELS[lv].m - flags);
    }
    function chord(i){
      const nb = neighbours(i), f = nb.filter(j => cells[j].flag).length;
      if(f === cells[i].n) nb.forEach(j => { if(!over && !cells[j].open && !cells[j].flag) open(j); });
    }
    function click(i){
      if(over) return;
      const c = cells[i];
      if(flagMode && !c.open) return toggleFlag(i);
      if(c.flag) return;
      if(first){ first = false; plant(i); }
      if(c.open){ if(c.n) chord(i); return; }
      open(i);
    }

    let pressT = 0, longFired = false;
    grid.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.mc'); if(!b || e.button === 2) return;
      longFired = false; clearTimeout(pressT);
      if(e.pointerType !== 'mouse') pressT = setTimeout(() => { longFired = true; toggleFlag(+b.dataset.i); if(navigator.vibrate) navigator.vibrate(15); }, 420);
    });
    const cancelPress = () => clearTimeout(pressT);
    grid.addEventListener('pointerup', cancelPress); grid.addEventListener('pointerleave', cancelPress); grid.addEventListener('pointercancel', cancelPress);
    grid.addEventListener('click', (e) => { const b = e.target.closest('.mc'); if(!b) return; if(longFired){ longFired = false; return; } click(+b.dataset.i); });
    grid.addEventListener('contextmenu', (e) => { const b = e.target.closest('.mc'); if(!b) return; e.preventDefault(); toggleFlag(+b.dataset.i); });

    lvSel.addEventListener('change', () => { lv = lvSel.value; A.store('mines-level', lv); newGame(); });
    flagBtn.addEventListener('click', () => {
      flagMode = !flagMode; flagBtn.setAttribute('aria-pressed', flagMode);
      flagBtn.textContent = '🚩 Flag mode: ' + (flagMode ? 'on' : 'off');
      flagBtn.classList.toggle('ghost', !flagMode);
    });
    box.querySelector('[data-new]').addEventListener('click', newGame);

    newGame();
    return () => { clearInterval(timer); clearTimeout(pressT); };
  }
};
