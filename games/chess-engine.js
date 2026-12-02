// A small, complete chess engine: legal moves (castling, en passant, promotion),
// check/mate/draw detection, SAN notation and an alpha-beta search for the AI.
(function(root){
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const VAL = { p:100, n:320, b:330, r:500, q:900, k:0 };
  const N_OFF = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const K_OFF = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const DIAG = [[-1,-1],[-1,1],[1,-1],[1,1]], ORTH = [[-1,0],[1,0],[0,-1],[0,1]];

  // Piece-square tables from white's point of view, index 0 = a8.
  const PST = {
    p:[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b:[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r:[0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k:[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
    kEnd:[-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50]
  };

  const isWhite = (p) => p && p === p.toUpperCase();
  const colorOf = (p) => p ? (isWhite(p) ? 'w' : 'b') : null;
  const sqName = (i) => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
  const sqIndex = (n) => (8 - parseInt(n[1], 10)) * 8 + 'abcdefgh'.indexOf(n[0]);

  function fromFEN(fen){
    const [pos, turn, castle, ep, half, full] = fen.split(' ');
    const b = new Array(64).fill(null);
    let i = 0;
    for(const ch of pos){
      if(ch === '/') continue;
      if(/\d/.test(ch)) i += parseInt(ch, 10);
      else b[i++] = ch;
    }
    return { b, turn, castle: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : sqIndex(ep), half: +half || 0, full: +full || 1, hist: [], keys: [] };
  }

  function toFEN(s){
    let out = '';
    for(let r = 0; r < 8; r++){
      let e = 0;
      for(let f = 0; f < 8; f++){
        const p = s.b[r * 8 + f];
        if(!p) e++; else { if(e){ out += e; e = 0; } out += p; }
      }
      if(e) out += e;
      if(r < 7) out += '/';
    }
    return `${out} ${s.turn} ${s.castle || '-'} ${s.ep < 0 ? '-' : sqName(s.ep)} ${s.half} ${s.full}`;
  }
  const posKey = (s) => s.b.map(p => p || '.').join('') + s.turn + s.castle + s.ep;

  function attacked(b, sq, by){
    const r = sq >> 3, f = sq & 7, W = by === 'w';
    // pawns
    const pr = W ? r + 1 : r - 1, pawn = W ? 'P' : 'p';
    if(pr >= 0 && pr < 8){
      if(f > 0 && b[pr * 8 + f - 1] === pawn) return true;
      if(f < 7 && b[pr * 8 + f + 1] === pawn) return true;
    }
    const kn = W ? 'N' : 'n', kg = W ? 'K' : 'k';
    for(const [dr, df] of N_OFF){ const rr = r + dr, ff = f + df; if(rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === kn) return true; }
    for(const [dr, df] of K_OFF){ const rr = r + dr, ff = f + df; if(rr >= 0 && rr < 8 && ff >= 0 && ff < 8 && b[rr * 8 + ff] === kg) return true; }
    const bq = W ? 'BQ' : 'bq', rq = W ? 'RQ' : 'rq';
    for(const [dr, df] of DIAG){
      let rr = r + dr, ff = f + df;
      while(rr >= 0 && rr < 8 && ff >= 0 && ff < 8){ const p = b[rr * 8 + ff]; if(p){ if(bq.includes(p)) return true; break; } rr += dr; ff += df; }
    }
    for(const [dr, df] of ORTH){
      let rr = r + dr, ff = f + df;
      while(rr >= 0 && rr < 8 && ff >= 0 && ff < 8){ const p = b[rr * 8 + ff]; if(p){ if(rq.includes(p)) return true; break; } rr += dr; ff += df; }
    }
    return false;
  }

  const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
  const inCheck = (s, c = s.turn) => attacked(s.b, kingSq(s.b, c), c === 'w' ? 'b' : 'w');

  function pseudo(s, capturesOnly){
    const b = s.b, me = s.turn, them = me === 'w' ? 'b' : 'w', out = [];
    const add = (from, to, flag, promo) => {
      const cap = flag === 'ep' ? (me === 'w' ? 'p' : 'P') : b[to];
      if(capturesOnly && !cap && !promo) return;
      out.push({ from, to, piece: b[from], captured: cap || null, flag: flag || 'n', promo: promo || null });
    };
    for(let sq = 0; sq < 64; sq++){
      const p = b[sq];
      if(!p || colorOf(p) !== me) continue;
      const t = p.toLowerCase(), r = sq >> 3, f = sq & 7;
      if(t === 'p'){
        const dir = me === 'w' ? -1 : 1, startR = me === 'w' ? 6 : 1, lastR = me === 'w' ? 0 : 7;
        const one = sq + dir * 8;
        const pushPromo = (to, flag) => {
          if((to >> 3) === lastR){ for(const pp of 'qrbn') add(sq, to, flag, me === 'w' ? pp.toUpperCase() : pp); }
          else add(sq, to, flag);
        };
        if(one >= 0 && one < 64 && !b[one]){
          pushPromo(one);
          const two = sq + dir * 16;
          if(r === startR && !b[two] && !capturesOnly) add(sq, two, 'd');
        }
        for(const df of [-1, 1]){
          const ff = f + df; if(ff < 0 || ff > 7) continue;
          const to = (r + dir) * 8 + ff;
          if(b[to] && colorOf(b[to]) === them) pushPromo(to);
          else if(to === s.ep) add(sq, to, 'ep');
        }
      } else if(t === 'n' || t === 'k'){
        for(const [dr, df] of (t === 'n' ? N_OFF : K_OFF)){
          const rr = r + dr, ff = f + df;
          if(rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
          const to = rr * 8 + ff;
          if(!b[to] || colorOf(b[to]) === them) add(sq, to);
        }
        if(t === 'k' && !capturesOnly){
          const home = me === 'w' ? 60 : 4, K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q';
          if(sq === home && !attacked(b, home, them)){
            if(s.castle.includes(K) && !b[home + 1] && !b[home + 2] && b[home + 3] === (me === 'w' ? 'R' : 'r') && !attacked(b, home + 1, them) && !attacked(b, home + 2, them)) add(sq, home + 2, 'k');
            if(s.castle.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (me === 'w' ? 'R' : 'r') && !attacked(b, home - 1, them) && !attacked(b, home - 2, them)) add(sq, home - 2, 'q');
          }
        }
      } else {
        const dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : DIAG.concat(ORTH);
        for(const [dr, df] of dirs){
          let rr = r + dr, ff = f + df;
          while(rr >= 0 && rr < 8 && ff >= 0 && ff < 8){
            const to = rr * 8 + ff;
            if(b[to]){ if(colorOf(b[to]) === them) add(sq, to); break; }
            add(sq, to);
            rr += dr; ff += df;
          }
        }
      }
    }
    return out;
  }

  const CASTLE_CLEAR = { 60:'KQ', 4:'kq', 63:'K', 56:'Q', 7:'k', 0:'q' };

  function make(s, m){
    const b = s.b;
    s.hist.push({ m, castle: s.castle, ep: s.ep, half: s.half, full: s.full });
    b[m.to] = m.promo || m.piece;
    b[m.from] = null;
    if(m.flag === 'ep') b[m.to + (s.turn === 'w' ? 8 : -8)] = null;
    if(m.flag === 'k'){ b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = null; }
    if(m.flag === 'q'){ b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = null; }
    if(s.castle){
      for(const sq of [m.from, m.to]){ const c = CASTLE_CLEAR[sq]; if(c) for(const ch of c) s.castle = s.castle.replace(ch, ''); }
    }
    s.ep = m.flag === 'd' ? (m.from + m.to) / 2 : -1;
    s.half = (m.captured || m.piece.toLowerCase() === 'p') ? 0 : s.half + 1;
    if(s.turn === 'b') s.full++;
    s.turn = s.turn === 'w' ? 'b' : 'w';
  }

  function unmake(s){
    const h = s.hist.pop(), m = h.m, b = s.b;
    s.turn = s.turn === 'w' ? 'b' : 'w';
    b[m.from] = m.piece;
    b[m.to] = m.flag === 'ep' ? null : m.captured;
    if(m.flag === 'ep') b[m.to + (s.turn === 'w' ? 8 : -8)] = m.captured;
    if(m.flag === 'k'){ b[m.to + 1] = b[m.to - 1]; b[m.to - 1] = null; }
    if(m.flag === 'q'){ b[m.to - 2] = b[m.to + 1]; b[m.to + 1] = null; }
    s.castle = h.castle; s.ep = h.ep; s.half = h.half; s.full = h.full;
  }

  function legal(s, capturesOnly){
    const me = s.turn, res = [];
    for(const m of pseudo(s, capturesOnly)){
      make(s, m);
      if(!attacked(s.b, kingSq(s.b, me), s.turn)) res.push(m);
      unmake(s);
    }
    return res;
  }

  function insufficient(b){
    const pcs = b.filter(p => p && p.toLowerCase() !== 'k');
    if(pcs.length === 0) return true;
    if(pcs.length === 1 && 'nNbB'.includes(pcs[0])) return true;
    return false;
  }

  // Result of the current position: null while play continues.
  function result(s){
    const moves = legal(s);
    if(!moves.length) return inCheck(s) ? { over:true, winner: s.turn === 'w' ? 'b' : 'w', reason:'checkmate' } : { over:true, winner:null, reason:'stalemate' };
    if(s.half >= 100) return { over:true, winner:null, reason:'50-move rule' };
    if(insufficient(s.b)) return { over:true, winner:null, reason:'insufficient material' };
    const k = posKey(s);
    if(s.keys.filter(x => x === k).length >= 2) return { over:true, winner:null, reason:'threefold repetition' };
    return null;
  }

  function san(s, m){
    let out;
    if(m.flag === 'k') out = 'O-O';
    else if(m.flag === 'q') out = 'O-O-O';
    else {
      const t = m.piece.toLowerCase();
      if(t === 'p'){
        out = m.captured ? sqName(m.from)[0] + 'x' : '';
        out += sqName(m.to);
        if(m.promo) out += '=' + m.promo.toUpperCase();
      } else {
        out = t.toUpperCase();
        const others = legal(s).filter(o => o.to === m.to && o.piece === m.piece && o.from !== m.from);
        if(others.length){
          const sameFile = others.some(o => (o.from & 7) === (m.from & 7));
          const sameRank = others.some(o => (o.from >> 3) === (m.from >> 3));
          if(!sameFile) out += sqName(m.from)[0];
          else if(!sameRank) out += sqName(m.from)[1];
          else out += sqName(m.from);
        }
        if(m.captured) out += 'x';
        out += sqName(m.to);
      }
    }
    make(s, m);
    if(inCheck(s)) out += legal(s).length ? '+' : '#';
    unmake(s);
    return out;
  }

  // Play a move for real (keeps the repetition history).
  function play(s, m){ s.keys.push(posKey(s)); make(s, m); }
  function takeBack(s){ if(!s.hist.length) return null; unmake(s); s.keys.pop(); return true; }

  // ---------- AI ----------
  function evaluate(s){
    let score = 0, mat = 0;
    for(const p of s.b) if(p && p.toLowerCase() !== 'k' && p.toLowerCase() !== 'p') mat += VAL[p.toLowerCase()];
    const endgame = mat <= 1300;
    for(let sq = 0; sq < 64; sq++){
      const p = s.b[sq]; if(!p) continue;
      const t = p.toLowerCase(), w = isWhite(p);
      const table = t === 'k' && endgame ? PST.kEnd : PST[t];
      const v = VAL[t] + table[w ? sq : sq ^ 56];
      score += w ? v : -v;
    }
    return s.turn === 'w' ? score : -score;
  }

  const MATE = 100000;
  function order(moves){
    for(const m of moves){
      m.o = (m.captured ? 10 * VAL[m.captured.toLowerCase()] - VAL[m.piece.toLowerCase()] + 1000 : 0) + (m.promo ? 900 : 0);
    }
    return moves.sort((a, b) => b.o - a.o);
  }

  function quiesce(s, alpha, beta, ctx, qd){
    ctx.nodes++;
    const stand = evaluate(s);
    if(stand >= beta) return beta;
    if(stand > alpha) alpha = stand;
    if(qd <= 0) return alpha;
    for(const m of order(legal(s, true))){
      make(s, m);
      const v = -quiesce(s, -beta, -alpha, ctx, qd - 1);
      unmake(s);
      if(v >= beta) return beta;
      if(v > alpha) alpha = v;
    }
    return alpha;
  }

  function negamax(s, depth, alpha, beta, ply, ctx){
    ctx.nodes++;
    if(ctx.nodes > ctx.limit) ctx.stop = true;
    if(ply > 0 && (s.half >= 100 || insufficient(s.b))) return 0;
    const moves = legal(s);
    if(!moves.length) return inCheck(s) ? -MATE + ply : 0;
    if(depth <= 0) return ctx.quiet ? quiesce(s, alpha, beta, ctx, 6) : evaluate(s);
    order(moves);
    let best = -Infinity;
    for(const m of moves){
      make(s, m);
      const v = -negamax(s, depth - 1, -beta, -alpha, ply + 1, ctx);
      unmake(s);
      if(v > best) best = v;
      if(v > alpha) alpha = v;
      if(alpha >= beta || ctx.stop) break;
    }
    return best;
  }

  // level: 1 easy, 2 medium, 3 hard
  function bestMove(s, level){
    const moves = legal(s);
    if(!moves.length) return null;
    const cfg = level === 1 ? { depth:1, noise:90, quiet:false } : level === 2 ? { depth:2, noise:15, quiet:true } : { depth:3, noise:0, quiet:true };
    const ctx = { nodes:0, limit: level === 3 ? 400000 : 150000, stop:false, quiet:cfg.quiet };
    // Work on a copy so the real game's history is untouched.
    const c = { b: s.b.slice(), turn:s.turn, castle:s.castle, ep:s.ep, half:s.half, full:s.full, hist:[], keys:[] };
    let scored = [];
    order(moves);
    for(const m of moves){
      make(c, m);
      const rep = s.keys.includes(posKey(c));
      let v = -negamax(c, cfg.depth - 1, -Infinity, Infinity, 1, ctx);
      unmake(c);
      if(rep && v > -50) v -= 40; // avoid shuffling back and forth when ahead
      scored.push({ m, v: v + (Math.random() * 2 - 1) * cfg.noise });
    }
    scored.sort((a, b) => b.v - a.v);
    return scored[0].m;
  }

  // Number of leaf nodes at a depth; used to check move generation is correct.
  function perft(s, d){
    if(d === 0) return 1;
    let n = 0;
    for(const m of legal(s)){ make(s, m); n += perft(s, d - 1); unmake(s); }
    return n;
  }

  const api = { START, fromFEN, toFEN, legal, play, takeBack, result, san, inCheck, bestMove, perft, sqName, colorOf, kingSq, evaluate };
  if(typeof module !== 'undefined') module.exports = api; else root.ChessEngine = api;
})(this);
