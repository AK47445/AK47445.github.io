// Chess vs AI: tap a piece, then tap where it should go.
Arcade.games.chess = {
  mount(stage){
    const A = Arcade, E = ChessEngine;
    const GLYPH = { k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟︎' };
    const LEVELS = { 1:'Easy', 2:'Medium', 3:'Hard' };

    const saved = A.store('chess-settings') || {};
    let level = saved.level || 2, human = saved.color || 'w';
    let s, selected = -1, targets = [], lastMove = null, thinking = false, over = null, sans = [], aiTimer = 0, record = A.store('chess-record') || { w:0, l:0, d:0 };

    const set = A.header(stage, 'Chess vs AI', 'Play a full game of chess against the computer. Tap a piece to see where it can go, then tap a square to move. Pick a difficulty and which side you want to play.', ['Wins','Losses','Draws']);
    const showRecord = () => { set('Wins', record.w); set('Losses', record.l); set('Draws', record.d); };
    showRecord();

    const layout = A.el(`
      <div class="chess-layout">
        <div style="position:relative">
          <div class="board" role="grid" aria-label="Chess board"></div>
          <div class="promo" hidden><div></div></div>
        </div>
        <div class="side">
          <div class="status" aria-live="polite"></div>
          <div class="caps"><small>You captured</small><span data-caps="me"></span></div>
          <div class="caps" style="margin-top:8px"><small>The AI captured</small><span data-caps="ai"></span></div>
          <div class="row">
            <label class="inline">Level
              <select data-level><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select>
            </label>
            <label class="inline">Play as
              <select data-color><option value="w">White</option><option value="b">Black</option></select>
            </label>
          </div>
          <div class="row">
            <button class="btn small" type="button" data-new>New game</button>
            <button class="btn small ghost" type="button" data-undo>Undo move</button>
          </div>
          <h2 style="font-size:15px;margin-top:6px">Moves</h2>
          <div class="moves"></div>
        </div>
      </div>`);
    stage.appendChild(layout);
    const boardEl = layout.querySelector('.board'), statusEl = layout.querySelector('.status');
    const promoEl = layout.querySelector('.promo'), movesEl = layout.querySelector('.moves');
    const levelSel = layout.querySelector('[data-level]'), colorSel = layout.querySelector('[data-color]');
    levelSel.value = level; colorSel.value = human;

    // build 64 squares once
    const squares = [];
    for(let i = 0; i < 64; i++){
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sq';
      b.addEventListener('click', () => clickSquare(Number(b.dataset.sq)));
      boardEl.appendChild(b); squares.push(b);
    }

    function newGame(){
      clearTimeout(aiTimer);
      s = E.fromFEN(E.START); selected = -1; targets = []; lastMove = null; thinking = false; over = null; sans = [];
      promoEl.hidden = true;
      render();
      maybeAI();
    }

    const ai = () => human === 'w' ? 'b' : 'w';

    function render(){
      const flip = human === 'b';
      const checkSq = E.inCheck(s) ? E.kingSq(s.b, s.turn) : -1;
      for(let v = 0; v < 64; v++){
        const sq = flip ? 63 - v : v, el = squares[v], p = s.b[sq];
        const r = sq >> 3, f = sq & 7;
        el.dataset.sq = sq;
        let cls = 'sq ' + ((r + f) % 2 ? 'd' : 'l');
        if(lastMove && (sq === lastMove.from || sq === lastMove.to)) cls += ' last';
        if(sq === selected) cls += ' sel';
        if(sq === checkSq) cls += ' check';
        el.className = cls;
        const name = E.sqName(sq);
        let html = p ? `<span class="pc ${E.colorOf(p)}">${GLYPH[p.toLowerCase()]}</span>` : '';
        const tm = targets.find(m => m.to === sq);
        if(tm) html += s.b[sq] || tm.flag === 'ep' ? '<span class="ring"></span>' : '<span class="dot"></span>';
        if(v % 8 === 0) html += `<span class="coord r">${name[1]}</span>`;
        if(v >= 56) html += `<span class="coord f">${name[0]}</span>`;
        el.innerHTML = html;
        el.setAttribute('aria-label', name + (p ? ' ' + (E.colorOf(p) === 'w' ? 'white ' : 'black ') + ({k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'})[p.toLowerCase()] : ''));
      }
      // captured pieces
      const count = (c) => { const start = { p:8, n:2, b:2, r:2, q:1 }; const left = {}; s.b.forEach(p => { if(p && E.colorOf(p) === c) left[p.toLowerCase()] = (left[p.toLowerCase()] || 0) + 1; }); return Object.keys(start).map(t => GLYPH[t].repeat(Math.max(0, start[t] - (left[t] || 0)))).join(''); };
      layout.querySelector('[data-caps="me"]').textContent = count(ai());
      layout.querySelector('[data-caps="ai"]').textContent = count(human);
      // status
      statusEl.classList.toggle('end', !!over);
      if(over){
        statusEl.textContent = over.winner === human ? `You win by ${over.reason}! 🎉` : over.winner ? `The AI wins by ${over.reason}.` : `Draw by ${over.reason}.`;
      } else if(thinking) statusEl.textContent = `AI (${LEVELS[level]}) is thinking…`;
      else statusEl.textContent = (s.turn === human ? 'Your move' : 'AI to move') + (E.inCheck(s) ? ' (check!)' : '');
      // move list
      movesEl.innerHTML = '';
      for(let i = 0; i < sans.length; i += 2){
        const sp = document.createElement('span');
        sp.textContent = `${i / 2 + 1}. ${sans[i]} ${sans[i + 1] || ''}`;
        movesEl.appendChild(sp);
      }
      movesEl.scrollTop = movesEl.scrollHeight;
    }

    function clickSquare(sq){
      if(over || thinking || s.turn !== human || !promoEl.hidden) return;
      const p = s.b[sq];
      if(selected >= 0){
        const options = targets.filter(m => m.to === sq);
        if(options.length){
          if(options.length > 1) return askPromotion(options);
          return doMove(options[0]);
        }
      }
      if(p && E.colorOf(p) === human){
        selected = sq === selected ? -1 : sq;
        targets = selected >= 0 ? E.legal(s).filter(m => m.from === sq) : [];
      } else { selected = -1; targets = []; }
      render();
    }

    function askPromotion(options){
      const box = promoEl.querySelector('div');
      box.innerHTML = '';
      'qrbn'.split('').forEach(t => {
        const m = options.find(o => o.promo.toLowerCase() === t);
        const b = document.createElement('button');
        b.type = 'button'; b.innerHTML = `<span class="pc ${human}">${GLYPH[t]}</span>`;
        b.setAttribute('aria-label', 'Promote to ' + ({q:'queen',r:'rook',b:'bishop',n:'knight'})[t]);
        b.onclick = () => { promoEl.hidden = true; doMove(m); };
        box.appendChild(b);
      });
      promoEl.hidden = false;
    }

    function doMove(m){
      sans.push(E.san(s, m));
      E.play(s, m);
      lastMove = m; selected = -1; targets = [];
      over = E.result(s);
      if(over) finish();
      render();
      maybeAI();
    }

    function finish(){
      if(over.winner === human) record.w++; else if(over.winner) record.l++; else record.d++;
      A.store('chess-record', record); showRecord();
    }

    function maybeAI(){
      if(over || s.turn !== ai()) return;
      thinking = true; render();
      // small delay so the board updates before the search runs
      aiTimer = setTimeout(() => {
        const m = E.bestMove(s, level);
        thinking = false;
        if(m) doMove(m);
      }, 380);
    }

    layout.querySelector('[data-new]').onclick = newGame;
    layout.querySelector('[data-undo]').onclick = () => {
      if(thinking || !s.hist.length) return;
      // take back the AI's reply and your last move, so it's your turn again
      E.takeBack(s); sans.pop();
      while(s.turn !== human && s.hist.length){ E.takeBack(s); sans.pop(); }
      const h = s.hist[s.hist.length - 1];
      lastMove = h ? h.m : null; over = null; selected = -1; targets = [];
      render();
      maybeAI();
    };
    levelSel.onchange = () => { level = +levelSel.value; A.store('chess-settings', { level, color: human }); render(); };
    colorSel.onchange = () => { human = colorSel.value; A.store('chess-settings', { level, color: human }); newGame(); };

    newGame();
    return () => clearTimeout(aiTimer);
  }
};
