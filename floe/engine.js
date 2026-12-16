/* Floe engine: a small, readable model of an Apache Iceberg table plus a SQL subset that runs on it.
   Everything lives in memory. "Files" are JavaScript objects in a pretend object store, but the
   layout follows the real Iceberg spec: metadata.json -> snapshot -> manifest list -> manifests
   -> data files and delete files. Works in the browser (window.Floe) and in Node (module.exports). */
(function (root) {
  'use strict';

  /* ------------------------------------------------------------------ helpers */
  const pad = (n, w) => String(n).padStart(w || 2, '0');
  function fmtTs(ms) {
    if (ms == null) return null;
    const d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
  }
  function parseTs(s) {
    if (typeof s !== 'string') return null;
    const m = /^\s*(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/.exec(s);
    if (!m) return null;
    const v = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return isNaN(v) ? null : v;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function fnv(str) {
    let h = 0x811c9dc5;
    str = String(str);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  class FloeError extends Error { constructor(msg) { super(msg); this.name = 'FloeError'; } }
  const fail = (m) => { throw new FloeError(m); };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const TYPES = ['long', 'int', 'double', 'string', 'timestamp', 'boolean', 'date'];
  const normType = (t) => {
    t = String(t).toLowerCase();
    if (t === 'bigint' || t === 'integer') return 'long';
    if (t === 'int') return 'long';
    if (t === 'float' || t === 'decimal' || t === 'numeric' || t === 'real') return 'double';
    if (t === 'varchar' || t === 'text') return 'string';
    if (t === 'bool') return 'boolean';
    if (t === 'date') return 'timestamp';
    return t;
  };

  function coerce(v, type, colName) {
    if (v === null || v === undefined) return null;
    switch (type) {
      case 'long': {
        const n = typeof v === 'number' ? v : Number(v);
        if (!isFinite(n)) fail('"' + v + '" is not a whole number, but ' + colName + ' holds whole numbers.');
        return Math.trunc(n);
      }
      case 'double': {
        const n = typeof v === 'number' ? v : Number(v);
        if (!isFinite(n)) fail('"' + v + '" is not a number, but ' + colName + ' holds numbers.');
        return Math.round(n * 100) / 100;
      }
      case 'string': return String(v);
      case 'boolean':
        if (typeof v === 'boolean') return v;
        if (/^(true|false)$/i.test(String(v))) return /^true$/i.test(String(v));
        fail('"' + v + '" is not true or false, but ' + colName + ' is a boolean.');
        break;
      case 'timestamp': {
        if (typeof v === 'number') return v;
        const t = parseTs(String(v));
        if (t == null) fail('"' + v + '" is not a timestamp. Use the form \'2026-11-05 14:30\'.');
        return t;
      }
    }
    return v;
  }
  function cmp(a, b) {
    if (a === b) return 0;
    if (a === null || a === undefined) return -1;
    if (b === null || b === undefined) return 1;
    if (typeof a === 'number' && typeof b === 'string') { const t = parseTs(b); if (t != null) b = t; else if (b !== '' && !isNaN(+b)) b = +b; }
    if (typeof b === 'number' && typeof a === 'string') { const t = parseTs(a); if (t != null) a = t; else if (a !== '' && !isNaN(+a)) a = +a; }
    if (typeof a === 'boolean') a = a ? 1 : 0;
    if (typeof b === 'boolean') b = b ? 1 : 0;
    return a < b ? -1 : a > b ? 1 : 0;
  }

  /* ------------------------------------------------------------------ partition transforms */
  const MONOTONIC = { identity: 1, year: 1, month: 1, day: 1, hour: 1, truncate: 1 };
  function applyTransform(tr, v) {
    if (v === null || v === undefined) return null;
    const d = typeof v === 'number' ? new Date(v) : null;
    switch (tr.kind) {
      case 'identity': return v;
      case 'year': return String(d.getUTCFullYear());
      case 'month': return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1);
      case 'day': return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
      case 'hour': return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + '-' + pad(d.getUTCHours());
      case 'bucket': return fnv(v) % tr.n;
      case 'truncate': return typeof v === 'number' ? v - (((v % tr.n) + tr.n) % tr.n) : String(v).slice(0, tr.n);
    }
    return v;
  }
  function transformLabel(tr, col) {
    if (tr.kind === 'identity') return col;
    if (tr.kind === 'bucket' || tr.kind === 'truncate') return tr.kind + '(' + tr.n + ', ' + col + ')';
    return tr.kind + '(' + col + ')';
  }
  function transformString(tr) { return tr.kind === 'bucket' || tr.kind === 'truncate' ? tr.kind + '[' + tr.n + ']' : tr.kind; }
  function partFieldName(tr, col) {
    if (tr.kind === 'identity') return col;
    if (tr.kind === 'bucket' || tr.kind === 'truncate') return col + '_' + tr.kind;
    return col + '_' + tr.kind;
  }

  /* ------------------------------------------------------------------ interval pruning */
  // Can a value somewhere in [lo, hi] satisfy (value OP lit)? `loose` = values were transformed, so strict ops become non-strict.
  function intervalCanMatch(lo, hi, op, lit, loose) {
    if (lo === undefined || hi === undefined || lo === null || hi === null) return false;
    switch (op) {
      case '=': return cmp(lo, lit) <= 0 && cmp(lit, hi) <= 0;
      case '<': return loose ? cmp(lo, lit) <= 0 : cmp(lo, lit) < 0;
      case '<=': return cmp(lo, lit) <= 0;
      case '>': return loose ? cmp(hi, lit) >= 0 : cmp(hi, lit) > 0;
      case '>=': return cmp(hi, lit) >= 0;
      case '!=': return loose ? true : !(cmp(lo, hi) === 0 && cmp(lo, lit) === 0);
    }
    return true;
  }

  /* ------------------------------------------------------------------ tokenizer + parser */
  const KW = new Set(['select', 'from', 'where', 'group', 'by', 'order', 'limit', 'asc', 'desc', 'and', 'or', 'not', 'in', 'is', 'null', 'between', 'like', 'as', 'insert', 'into', 'values', 'update', 'set', 'delete', 'alter', 'table', 'add', 'column', 'columns', 'rename', 'to', 'drop', 'partition', 'field', 'replace', 'with', 'tblproperties', 'call', 'version', 'timestamp', 'of', 'for', 'true', 'false', 'create', 'tag', 'branch', 'having', 'distinct', 'system_time', 'system_version', 'show', 'describe', 'retain', 'days']);
  function tokenize(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '-' && src[i + 1] === '-') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; continue; }
      if (c === "'") {
        let j = i + 1, s = '';
        for (;;) {
          if (j >= src.length) fail('A quote was opened but never closed.');
          if (src[j] === "'" && src[j + 1] === "'") { s += "'"; j += 2; continue; }
          if (src[j] === "'") break;
          s += src[j++];
        }
        out.push({ t: 'str', v: s, p: i }); i = j + 1; continue;
      }
      if (c === '"' || c === '`') {
        const e = src.indexOf(c, i + 1); if (e < 0) fail('A quoted name was opened but never closed.');
        out.push({ t: 'id', v: src.slice(i + 1, e), p: i, q: true }); i = e + 1; continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        const m = /^[0-9]*\.?[0-9]+(e[+-]?[0-9]+)?/i.exec(src.slice(i));
        out.push({ t: 'num', v: Number(m[0]), raw: m[0], p: i }); i += m[0].length; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        const m = /^[A-Za-z_][A-Za-z0-9_$]*/.exec(src.slice(i));
        const w = m[0];
        out.push(KW.has(w.toLowerCase()) ? { t: 'kw', v: w.toLowerCase(), raw: w, p: i } : { t: 'id', v: w, p: i });
        i += w.length; continue;
      }
      const two = src.slice(i, i + 2);
      if (['<=', '>=', '!=', '<>', '=>', '||'].includes(two)) { out.push({ t: 'op', v: two === '<>' ? '!=' : two, p: i }); i += 2; continue; }
      if ('=<>+-*/%(),.;'.includes(c)) { out.push({ t: 'op', v: c, p: i }); i++; continue; }
      fail('Floe doesn\'t understand the character "' + c + '".');
    }
    out.push({ t: 'eof', p: src.length });
    return out;
  }

  function splitStatements(src) {
    const toks = tokenize(src); const parts = []; let start = 0;
    for (let k = 0; k < toks.length; k++) {
      const tk = toks[k];
      if ((tk.t === 'op' && tk.v === ';') || tk.t === 'eof') {
        const end = tk.p; const text = src.slice(start, end).trim();
        if (text) parts.push(text);
        start = end + 1;
      }
    }
    return parts;
  }

  function Parser(src) { this.src = src; this.toks = tokenize(src); this.i = 0; }
  Parser.prototype = {
    peek(o) { return this.toks[this.i + (o || 0)]; },
    next() { return this.toks[this.i++]; },
    isKw(w, o) { const t = this.peek(o); return t.t === 'kw' && t.v === w; },
    isOp(v, o) { const t = this.peek(o); return t.t === 'op' && t.v === v; },
    acceptKw(w) { if (this.isKw(w)) { this.i++; return true; } return false; },
    acceptOp(v) { if (this.isOp(v)) { this.i++; return true; } return false; },
    expectKw(w) { if (!this.acceptKw(w)) this.err('Expected ' + w.toUpperCase()); },
    expectOp(v) { if (!this.acceptOp(v)) this.err('Expected "' + v + '"'); },
    err(m) {
      const t = this.peek();
      const near = t.t === 'eof' ? 'at the end of the statement' : 'near "' + this.src.slice(t.p, t.p + 18).split('\n')[0] + '"';
      fail(m + ' ' + near + '.');
    },
    ident() {
      const t = this.peek();
      if (t.t === 'id') { this.i++; return t.v; }
      // allow non-reserved keywords as names
      if (t.t === 'kw' && ['tag', 'branch', 'version', 'field', 'columns', 'days', 'retain', 'timestamp'].includes(t.v)) { this.i++; return t.raw; }
      this.err('Expected a name');
    },
    end() { this.acceptOp(';'); if (this.peek().t !== 'eof') this.err('Unexpected text'); },

    statement() {
      const t = this.peek();
      if (t.t !== 'kw') this.err('Statements start with SELECT, INSERT, UPDATE, DELETE, ALTER or CALL');
      let s;
      switch (t.v) {
        case 'select': s = this.select(); break;
        case 'insert': s = this.insert(); break;
        case 'update': s = this.update(); break;
        case 'delete': s = this.del(); break;
        case 'alter': s = this.alter(); break;
        case 'call': s = this.call(); break;
        case 'describe': this.next(); this.acceptKw('table'); s = { type: 'describe', table: this.tableRef() }; break;
        default: this.err('Statements start with SELECT, INSERT, UPDATE, DELETE, ALTER or CALL');
      }
      this.end();
      return s;
    },
    tableRef() {
      const parts = [this.ident()];
      while (this.acceptOp('.')) parts.push(this.ident());
      return parts;
    },
    select() {
      this.expectKw('select');
      const distinct = this.acceptKw('distinct');
      const cols = [];
      do {
        if (this.isOp('*')) { this.next(); cols.push({ star: true }); continue; }
        const e = this.expr(); let alias = null;
        if (this.acceptKw('as')) alias = this.ident();
        else if (this.peek().t === 'id') alias = this.ident();
        cols.push({ e, alias });
      } while (this.acceptOp(','));
      this.expectKw('from');
      const table = this.tableRef();
      let asOf = null;
      if (this.isKw('for') || this.isKw('version') || this.isKw('timestamp')) {
        this.acceptKw('for'); this.acceptKw('system_time'); this.acceptKw('system_version');
        if (this.acceptKw('version')) { this.expectKw('as'); this.expectKw('of'); const t = this.next(); if (t.t !== 'num' && t.t !== 'str' && t.t !== 'id') this.err('Expected a snapshot id or tag name'); asOf = { kind: 'version', v: t.t === 'num' ? t.raw : t.v }; }
        else if (this.acceptKw('timestamp')) { this.expectKw('as'); this.expectKw('of'); const t = this.next(); if (t.t === 'kw' && t.v === 'timestamp') { const s = this.next(); asOf = { kind: 'time', v: s.v }; } else if (t.t !== 'str') this.err('Expected a quoted timestamp such as \'2026-11-20 10:00\''); else asOf = { kind: 'time', v: t.v }; }
        else if (this.acceptKw('as')) { this.expectKw('of'); const t = this.next(); asOf = t.t === 'str' ? { kind: 'time', v: t.v } : { kind: 'version', v: t.raw || t.v }; }
      }
      let where = null, group = null, having = null, order = null, limit = null;
      if (this.acceptKw('where')) where = this.expr();
      if (this.acceptKw('group')) { this.expectKw('by'); group = []; do group.push(this.expr()); while (this.acceptOp(',')); }
      if (this.acceptKw('having')) having = this.expr();
      if (this.acceptKw('order')) {
        this.expectKw('by'); order = [];
        do { const e = this.expr(); let desc = false; if (this.acceptKw('desc')) desc = true; else this.acceptKw('asc'); order.push({ e, desc }); } while (this.acceptOp(','));
      }
      if (this.acceptKw('limit')) { const t = this.next(); if (t.t !== 'num') this.err('LIMIT needs a number'); limit = t.v; }
      return { type: 'select', distinct, cols, table, asOf, where, group, having, order, limit };
    },
    insert() {
      this.expectKw('insert'); this.expectKw('into');
      const table = this.tableRef();
      let cols = null;
      if (this.acceptOp('(')) { cols = []; do cols.push(this.ident()); while (this.acceptOp(',')); this.expectOp(')'); }
      if (this.isKw('select')) { const q = this.select(); return { type: 'insert', table, cols, query: q }; }
      this.expectKw('values');
      const rows = [];
      do { this.expectOp('('); const r = []; do r.push(this.expr()); while (this.acceptOp(',')); this.expectOp(')'); rows.push(r); } while (this.acceptOp(','));
      return { type: 'insert', table, cols, rows };
    },
    update() {
      this.expectKw('update'); const table = this.tableRef(); this.expectKw('set');
      const sets = [];
      do { const c = this.ident(); this.expectOp('='); sets.push({ col: c, e: this.expr() }); } while (this.acceptOp(','));
      let where = null; if (this.acceptKw('where')) where = this.expr();
      return { type: 'update', table, sets, where };
    },
    del() {
      this.expectKw('delete'); this.expectKw('from'); const table = this.tableRef();
      let where = null; if (this.acceptKw('where')) where = this.expr();
      return { type: 'delete', table, where };
    },
    transformExpr() {
      // month(order_ts) | bucket(8, customer) | order_ts
      const name = this.ident();
      if (this.acceptOp('(')) {
        const kind = name.toLowerCase().replace(/s$/, '');
        const map = { year: 'year', month: 'month', day: 'day', hour: 'hour', bucket: 'bucket', truncate: 'truncate', identity: 'identity' };
        if (!map[kind]) fail('"' + name + '" isn\'t a partition transform. Use year, month, day, hour, bucket or truncate.');
        let n = null;
        if (kind === 'bucket' || kind === 'truncate') { const t = this.next(); if (t.t !== 'num') this.err('Expected a number'); n = t.v; this.expectOp(','); }
        const col = this.ident(); this.expectOp(')');
        return { kind: map[kind], n, col };
      }
      return { kind: 'identity', n: null, col: name };
    },
    alter() {
      this.expectKw('alter'); this.expectKw('table'); const table = this.tableRef();
      if (this.acceptKw('add')) {
        if (this.acceptKw('partition')) { this.expectKw('field'); const tr = this.transformExpr(); let as = null; if (this.acceptKw('as')) as = this.ident(); return { type: 'alter', table, action: 'add-partition', tr, as }; }
        if (!this.acceptKw('columns')) this.acceptKw('column');
        const paren = this.acceptOp('(');
        const name = this.ident(); const type = this.ident();
        if (paren) this.expectOp(')');
        return { type: 'alter', table, action: 'add-column', name, colType: type };
      }
      if (this.acceptKw('rename')) { this.expectKw('column'); const from = this.ident(); this.expectKw('to'); const to = this.ident(); return { type: 'alter', table, action: 'rename-column', from, to }; }
      if (this.acceptKw('drop')) {
        if (this.acceptKw('partition')) { this.expectKw('field'); const tr = this.transformExpr(); return { type: 'alter', table, action: 'drop-partition', tr }; }
        if (this.acceptKw('tag')) return { type: 'alter', table, action: 'drop-ref', refType: 'tag', name: this.ident() };
        if (this.acceptKw('branch')) return { type: 'alter', table, action: 'drop-ref', refType: 'branch', name: this.ident() };
        this.acceptKw('column'); return { type: 'alter', table, action: 'drop-column', name: this.ident() };
      }
      if (this.acceptKw('replace')) { this.expectKw('partition'); this.expectKw('field'); const from = this.transformExpr(); this.expectKw('with'); const to = this.transformExpr(); return { type: 'alter', table, action: 'replace-partition', from, to }; }
      if (this.acceptKw('set')) {
        this.expectKw('tblproperties'); this.expectOp('('); const props = {};
        do { const k = this.next(); this.expectOp('='); const v = this.next(); props[k.v] = String(v.raw || v.v); } while (this.acceptOp(','));
        this.expectOp(')');
        return { type: 'alter', table, action: 'set-props', props };
      }
      if (this.acceptKw('create')) {
        const isTag = this.acceptKw('tag'); if (!isTag) this.expectKw('branch');
        const name = this.ident(); let at = null;
        if (this.acceptKw('as')) { this.expectKw('of'); this.expectKw('version'); const t = this.next(); at = t.raw || t.v; }
        return { type: 'alter', table, action: 'create-ref', refType: isTag ? 'tag' : 'branch', name, at };
      }
      this.err('After ALTER TABLE, use ADD, RENAME, DROP, REPLACE, SET or CREATE');
    },
    call() {
      this.expectKw('call');
      const parts = [this.ident()]; while (this.acceptOp('.')) parts.push(this.ident());
      const proc = parts[parts.length - 1].toLowerCase();
      this.expectOp('(');
      const pos = [], named = {};
      if (!this.isOp(')')) {
        do {
          if ((this.peek().t === 'id' || this.peek().t === 'kw') && this.isOp('=>', 1)) { const k = this.next(); this.next(); named[(k.v).toLowerCase()] = this.literal(); }
          else pos.push(this.literal());
        } while (this.acceptOp(','));
      }
      this.expectOp(')');
      return { type: 'call', proc, pos, named };
    },
    literal() {
      const t = this.next();
      if (t.t === 'str') return t.v;
      if (t.t === 'num') return t.raw.length > 15 ? t.raw : t.v;
      if (t.t === 'kw' && t.v === 'timestamp') { const s = this.next(); return parseTs(s.v); }
      if (t.t === 'kw' && (t.v === 'true' || t.v === 'false')) return t.v === 'true';
      if (t.t === 'id') return t.v;
      this.i--; this.err('Expected a value');
    },

    // expressions
    expr() { return this.or(); },
    or() { let l = this.and(); while (this.acceptKw('or')) l = { k: 'or', l, r: this.and() }; return l; },
    and() { let l = this.not(); while (this.acceptKw('and')) l = { k: 'and', l, r: this.not() }; return l; },
    not() { if (this.acceptKw('not')) return { k: 'not', e: this.not() }; return this.comparison(); },
    comparison() {
      const l = this.additive();
      const t = this.peek();
      if (t.t === 'op' && ['=', '!=', '<', '<=', '>', '>='].includes(t.v)) { this.next(); return { k: 'cmp', op: t.v, l, r: this.additive() }; }
      let neg = false;
      if (this.isKw('not') && (this.isKw('between', 1) || this.isKw('in', 1) || this.isKw('like', 1))) { this.next(); neg = true; }
      if (this.acceptKw('between')) { const lo = this.additive(); this.expectKw('and'); const hi = this.additive(); const e = { k: 'between', e: l, lo, hi }; return neg ? { k: 'not', e } : e; }
      if (this.acceptKw('in')) { this.expectOp('('); const list = []; do list.push(this.additive()); while (this.acceptOp(',')); this.expectOp(')'); const e = { k: 'in', e: l, list }; return neg ? { k: 'not', e } : e; }
      if (this.acceptKw('like')) { const p = this.additive(); const e = { k: 'like', e: l, p }; return neg ? { k: 'not', e } : e; }
      if (this.acceptKw('is')) { const n = this.acceptKw('not'); this.expectKw('null'); return { k: 'isnull', e: l, neg: n }; }
      return l;
    },
    additive() { let l = this.mult(); for (;;) { if (this.isOp('+') || this.isOp('-') || this.isOp('||')) { const op = this.next().v; l = { k: 'bin', op, l, r: this.mult() }; } else return l; } },
    mult() { let l = this.unary(); for (;;) { if (this.isOp('*') || this.isOp('/') || this.isOp('%')) { const op = this.next().v; l = { k: 'bin', op, l, r: this.unary() }; } else return l; } },
    unary() { if (this.acceptOp('-')) return { k: 'neg', e: this.unary() }; return this.primary(); },
    primary() {
      const t = this.peek();
      if (t.t === 'num') { this.next(); return { k: 'lit', v: t.v }; }
      if (t.t === 'str') { this.next(); return { k: 'lit', v: t.v }; }
      if (t.t === 'kw' && t.v === 'null') { this.next(); return { k: 'lit', v: null }; }
      if (t.t === 'kw' && (t.v === 'true' || t.v === 'false')) { this.next(); return { k: 'lit', v: t.v === 'true' }; }
      if (t.t === 'kw' && t.v === 'timestamp' && this.peek(1).t === 'str') { this.next(); const s = this.next(); const v = parseTs(s.v); if (v == null) fail('"' + s.v + '" is not a timestamp.'); return { k: 'lit', v, ts: true }; }
      if (this.acceptOp('(')) { const e = this.expr(); this.expectOp(')'); return e; }
      if (t.t === 'id' || (t.t === 'kw' && ['tag', 'branch', 'version', 'field', 'days', 'timestamp'].includes(t.v))) {
        this.next(); const name = t.t === 'id' ? t.v : t.raw;
        if (this.acceptOp('(')) {
          const fn = name.toLowerCase(); let distinct = false;
          if (this.isOp('*')) { this.next(); this.expectOp(')'); return { k: 'fn', fn, star: true, args: [] }; }
          distinct = this.acceptKw('distinct');
          const args = [];
          if (!this.isOp(')')) { do args.push(this.expr()); while (this.acceptOp(',')); }
          this.expectOp(')');
          return { k: 'fn', fn, args, distinct };
        }
        if (this.acceptOp('.')) { const c = this.ident(); return { k: 'col', name: c }; }
        return { k: 'col', name };
      }
      this.err('Expected a value or column');
    }
  };

  const AGG = new Set(['count', 'sum', 'avg', 'min', 'max']);
  function hasAgg(e) {
    if (!e) return false;
    if (e.k === 'fn' && AGG.has(e.fn)) return true;
    return ['l', 'r', 'e', 'lo', 'hi', 'p'].some(k => e[k] && hasAgg(e[k])) || (e.args || []).some(hasAgg) || (e.list || []).some(hasAgg);
  }
  function exprText(e) {
    switch (e.k) {
      case 'lit': return e.v === null ? 'NULL' : typeof e.v === 'string' ? "'" + e.v + "'" : String(e.v);
      case 'col': return e.name;
      case 'fn': return e.fn + '(' + (e.star ? '*' : (e.distinct ? 'distinct ' : '') + e.args.map(exprText).join(', ')) + ')';
      case 'bin': return exprText(e.l) + ' ' + e.op + ' ' + exprText(e.r);
      case 'neg': return '-' + exprText(e.e);
      case 'cmp': return exprText(e.l) + ' ' + e.op + ' ' + exprText(e.r);
      case 'and': return exprText(e.l) + ' AND ' + exprText(e.r);
      case 'or': return '(' + exprText(e.l) + ' OR ' + exprText(e.r) + ')';
      case 'not': return 'NOT ' + exprText(e.e);
      case 'between': return exprText(e.e) + ' BETWEEN ' + exprText(e.lo) + ' AND ' + exprText(e.hi);
      case 'in': return exprText(e.e) + ' IN (' + e.list.map(exprText).join(', ') + ')';
      case 'like': return exprText(e.e) + ' LIKE ' + exprText(e.p);
      case 'isnull': return exprText(e.e) + (e.neg ? ' IS NOT NULL' : ' IS NULL');
    }
    return '?';
  }

  function evalExpr(e, row, aggRows) {
    switch (e.k) {
      case 'lit': return e.v;
      case 'col': {
        const key = e.name.toLowerCase();
        if (!(key in row)) fail('There is no column called "' + e.name + '".' + (row.__hint ? ' ' + row.__hint : ''));
        return row[key];
      }
      case 'neg': { const v = evalExpr(e.e, row, aggRows); return v == null ? null : -v; }
      case 'bin': {
        const a = evalExpr(e.l, row, aggRows), b = evalExpr(e.r, row, aggRows);
        if (e.op === '||') return a == null || b == null ? null : String(a) + String(b);
        if (a == null || b == null) return null;
        switch (e.op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return b === 0 ? null : a / b; case '%': return a % b; }
        break;
      }
      case 'cmp': {
        const a = evalExpr(e.l, row, aggRows), b = evalExpr(e.r, row, aggRows);
        if (a == null || b == null) return null;
        const c = cmp(a, b);
        switch (e.op) { case '=': return c === 0; case '!=': return c !== 0; case '<': return c < 0; case '<=': return c <= 0; case '>': return c > 0; case '>=': return c >= 0; }
        break;
      }
      case 'and': { const a = evalExpr(e.l, row, aggRows); if (a === false) return false; const b = evalExpr(e.r, row, aggRows); if (b === false) return false; return a == null || b == null ? null : true; }
      case 'or': { const a = evalExpr(e.l, row, aggRows); if (a === true) return true; const b = evalExpr(e.r, row, aggRows); if (b === true) return true; return a == null || b == null ? null : false; }
      case 'not': { const v = evalExpr(e.e, row, aggRows); return v == null ? null : !v; }
      case 'between': { const v = evalExpr(e.e, row, aggRows), lo = evalExpr(e.lo, row, aggRows), hi = evalExpr(e.hi, row, aggRows); if (v == null) return null; return cmp(v, lo) >= 0 && cmp(v, hi) <= 0; }
      case 'in': { const v = evalExpr(e.e, row, aggRows); if (v == null) return null; return e.list.some(x => cmp(v, evalExpr(x, row, aggRows)) === 0); }
      case 'like': {
        const v = evalExpr(e.e, row, aggRows), p = evalExpr(e.p, row, aggRows); if (v == null || p == null) return null;
        const re = new RegExp('^' + String(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
        return re.test(String(v));
      }
      case 'isnull': { const v = evalExpr(e.e, row, aggRows); return e.neg ? v != null : v == null; }
      case 'fn': {
        if (AGG.has(e.fn)) {
          if (!aggRows) fail(e.fn.toUpperCase() + '() can only be used in the SELECT list or HAVING.');
          if (e.fn === 'count' && e.star) return aggRows.length;
          let vals = aggRows.map(r => evalExpr(e.args[0], r)).filter(v => v != null);
          if (e.distinct) { const seen = new Set(); vals = vals.filter(v => { const k = typeof v + ':' + v; if (seen.has(k)) return false; seen.add(k); return true; }); }
          switch (e.fn) {
            case 'count': return vals.length;
            case 'sum': return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) * 100) / 100 : null;
            case 'avg': return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length * 100) / 100 : null;
            case 'min': return vals.length ? vals.reduce((m, v) => cmp(v, m) < 0 ? v : m) : null;
            case 'max': return vals.length ? vals.reduce((m, v) => cmp(v, m) > 0 ? v : m) : null;
          }
        }
        const args = e.args.map(a => evalExpr(a, row, aggRows));
        switch (e.fn) {
          case 'upper': return args[0] == null ? null : String(args[0]).toUpperCase();
          case 'lower': return args[0] == null ? null : String(args[0]).toLowerCase();
          case 'length': return args[0] == null ? null : String(args[0]).length;
          case 'round': return args[0] == null ? null : Math.round(args[0] * Math.pow(10, args[1] || 0)) / Math.pow(10, args[1] || 0);
          case 'abs': return args[0] == null ? null : Math.abs(args[0]);
          case 'coalesce': return args.find(v => v != null) ?? null;
          case 'year': return args[0] == null ? null : new Date(args[0]).getUTCFullYear();
          case 'month': return args[0] == null ? null : new Date(args[0]).getUTCMonth() + 1;
          case 'day': return args[0] == null ? null : new Date(args[0]).getUTCDate();
          case 'date': return args[0] == null ? null : String(fmtTs(args[0])).slice(0, 10);
          case 'concat': return args.some(v => v == null) ? null : args.join('');
        }
        fail('Floe doesn\'t know the function ' + e.fn.toUpperCase() + '().');
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------ the table */
  const SAMPLE_CUSTOMERS = ['Kettle Coffee', 'Bluebird Bakery', 'Harbor Fitness', 'Pine & Co', 'Lumen Labs', 'Granite Dental', 'Maple Street Books', 'Copperline HVAC', 'Riverbend Vet', 'Atlas Movers', 'Sora Sushi', 'Northwind Cafe', 'Tidewater Surf', 'Quarry Climbing'];
  const SAMPLE_REGIONS = ['East', 'West', 'Central', 'South'];

  function Table(opts) {
    opts = opts || {};
    const rnd = mulberry32(opts.seed || 7);
    this._seed = opts.seed || 7;
    this.rngState = Math.floor(rnd() * 1e9);
    this.name = 'orders';
    this.namespace = 'sales';
    this.location = 's3://floe-demo/warehouse/sales/orders';
    this.formatVersion = 2;
    this.uuid = this.hex(8) + '-' + this.hex(4) + '-4' + this.hex(3) + '-a' + this.hex(3) + '-' + this.hex(12);
    this.clock = opts.clock || Date.UTC(2026, 10, 3, 9, 0);
    this.lastSeq = 0; this.lastColumnId = 0; this.lastPartitionId = 999;
    this.schemas = []; this.currentSchemaId = 0;
    this.specs = []; this.defaultSpecId = 0;
    this.props = { 'write.format.default': 'parquet', 'write.delete.mode': 'copy-on-write', 'write.update.mode': 'copy-on-write', 'floe.target-file-rows': '60' };
    this.snapshots = {}; this.snapOrder = [];
    this.refs = { main: { 'snapshot-id': null, type: 'branch' } };
    this.snapshotLog = []; this.metadataLog = []; this.metadataVersion = -1; this.currentMetadata = null;
    this.objects = {};
    this.events = [];
    this.fileCounter = 0;
  }

  Table.prototype = {
    /* -------- randomness and ids */
    rand() { const r = mulberry32(this.rngState); const v = r(); this.rngState = (this.rngState * 1103515245 + 12345 + Math.floor(v * 1e6)) % 2147483647; return v; },
    hex(n) { let s = ''; for (let i = 0; i < n; i++) s += '0123456789abcdef'[Math.floor(this.rand ? this.rand() * 16 : Math.random() * 16)]; return s; },
    newSnapshotId() { let s = String(1 + Math.floor(this.rand() * 8)); for (let i = 0; i < 18; i++) s += Math.floor(this.rand() * 10); return s; },
    tick(minutes) { this.clock += Math.round((minutes || (3 + this.rand() * 9)) * 60000); return this.clock; },

    /* -------- schema and specs */
    schema(id) { return this.schemas.find(s => s['schema-id'] === (id == null ? this.currentSchemaId : id)); },
    spec(id) { return this.specs.find(s => s['spec-id'] === (id == null ? this.defaultSpecId : id)); },
    fieldByName(schema, name) { const n = name.toLowerCase(); return schema.fields.find(f => f.name.toLowerCase() === n); },
    fieldById(schema, id) { return schema.fields.find(f => f.id === id); },
    anyFieldName(id) { for (let i = this.schemas.length - 1; i >= 0; i--) { const f = this.fieldById(this.schemas[i], id); if (f) return f.name; } return '#' + id; },

    create(columns, partitionBy) {
      const fields = columns.map(c => ({ id: ++this.lastColumnId, name: c.name, required: !!c.required, type: normType(c.type) }));
      this.schemas.push({ type: 'struct', 'schema-id': 0, fields });
      const spec = { 'spec-id': 0, fields: [] };
      (partitionBy || []).forEach(tr => {
        const f = this.fieldByName(this.schema(0), tr.col);
        spec.fields.push({ name: partFieldName(tr, f.name), transform: transformString(tr), 'source-id': f.id, 'field-id': ++this.lastPartitionId, _t: { kind: tr.kind, n: tr.n } });
      });
      this.specs.push(spec);
      this.writeMetadata('Created the table');
      this.event('create', 'Created table ' + this.namespace + '.' + this.name, 'The first metadata file was written. There is no snapshot yet, because no data has been added.', { metadata: this.currentMetadata });
    },

    /* -------- object store */
    put(obj) { obj.created = this.clock; this.objects[obj.path] = obj; return obj; },
    get(path) { return this.objects[path]; },
    dataPath(spec, part, suffix) {
      const dir = spec.fields.length ? spec.fields.map(f => f.name + '=' + encodeURIComponent(String(part[f.name] == null ? 'null' : part[f.name]))).join('/') + '/' : '';
      this.fileCounter++;
      return this.location + '/data/' + dir + pad(this.fileCounter, 5) + '-' + Math.floor(this.rand() * 9) + '-' + this.hex(8) + '-' + this.hex(4) + '-00001' + (suffix || '') + '.parquet';
    },

    /* -------- reading a snapshot */
    snapshotById(id) { return this.snapshots[String(id)]; },
    manifestsOf(snap) { if (!snap) return []; const ml = this.get(snap['manifest-list']); return ml ? ml.manifests.map(p => this.get(p)).filter(Boolean) : []; },
    liveFiles(snapId) {
      const snap = this.snapshotById(snapId); const data = [], deletes = [];
      this.manifestsOf(snap).forEach(m => m.entries.forEach(en => {
        if (en.status === 'DELETED') return;
        const f = this.get(en.file); if (!f) return;
        (f.kind === 'data' ? data : deletes).push(f);
      }));
      return { data, deletes };
    },
    deletedPositions(deleteFiles) {
      const map = {};
      deleteFiles.forEach(df => df.deletes.forEach(d => { (map[d.path] = map[d.path] || new Set()).add(d.pos); }));
      return map;
    },
    // live rows of a snapshot with their physical location
    liveRows(snapId) {
      const { data, deletes } = this.liveFiles(snapId);
      const dead = this.deletedPositions(deletes); const out = [];
      data.forEach(f => f.rows.forEach((r, pos) => { if (!(dead[f.path] && dead[f.path].has(pos))) out.push({ file: f, pos, row: r }); }));
      return { rows: out, data, deletes, dead };
    },
    project(schema, raw) { const o = {}; schema.fields.forEach(f => { o[f.name.toLowerCase()] = raw[f.id] === undefined ? null : raw[f.id]; }); return o; },

    /* -------- refs */
    resolveRef(parts, forWrite) {
      const tbl = parts[0].toLowerCase();
      if (parts.length > 1 && parts[0].toLowerCase() === this.namespace && parts[1].toLowerCase() === this.name) parts = parts.slice(1);
      else if (tbl !== this.name) fail('The only table here is "' + this.name + '". "' + parts.join('.') + '" doesn\'t exist.');
      if (parts.length === 1) return { kind: 'table', ref: 'main' };
      const sub = parts[1].toLowerCase();
      let m;
      if ((m = /^branch_(.+)$/.exec(sub))) { if (!this.refs[m[1]] || this.refs[m[1]].type !== 'branch') fail('There is no branch called "' + m[1] + '". Create it with ALTER TABLE orders CREATE BRANCH ' + m[1] + '.'); return { kind: 'table', ref: m[1] }; }
      if ((m = /^tag_(.+)$/.exec(sub))) { if (forWrite) fail('Tags are read-only. Write to a branch instead.'); if (!this.refs[m[1]] || this.refs[m[1]].type !== 'tag') fail('There is no tag called "' + m[1] + '".'); return { kind: 'table', ref: m[1] }; }
      const META = ['snapshots', 'history', 'files', 'data_files', 'delete_files', 'manifests', 'refs', 'partitions', 'metadata_log_entries', 'all_data_files'];
      if (META.includes(sub)) { if (forWrite) fail('Metadata tables like ' + this.name + '.' + sub + ' are read-only.'); return { kind: 'meta', which: sub }; }
      fail('"' + parts.join('.') + '" isn\'t something Floe knows. Try ' + this.name + ', ' + this.name + '.branch_<name>, ' + this.name + '.tag_<name>, or a metadata table such as ' + this.name + '.snapshots.');
    },
    headOf(ref) { const r = this.refs[ref]; return r ? r['snapshot-id'] : null; },
    isAncestor(ancId, id) { let s = this.snapshotById(id); while (s) { if (s['snapshot-id'] === String(ancId)) return true; s = this.snapshotById(s['parent-snapshot-id']); } return false; },
    ancestors(id) { const out = []; let s = this.snapshotById(id); while (s) { out.push(s); s = this.snapshotById(s['parent-snapshot-id']); } return out; },
    findSnapshot(v) {
      v = String(v);
      if (this.refs[v]) return this.headOf(v);
      const exact = this.snapshots[v];
      if (exact) return v;
      const matches = Object.keys(this.snapshots).filter(id => id.endsWith(v));
      if (matches.length === 1 && v.length >= 4) return matches[0];
      if (this.wasExpired && this.wasExpired[v]) fail('Snapshot ' + v + ' was expired, so its files are gone and it can\'t be read anymore.');
      fail('There is no snapshot or tag called ' + v + '.');
    },

    /* -------- writing */
    partitionOf(spec, raw) { const p = {}; spec.fields.forEach(f => { p[f.name] = applyTransform(f._t, raw[f['source-id']]); }); return p; },
    stats(rows, schemaFields) {
      const st = {}; const ids = new Set();
      rows.forEach(r => Object.keys(r).forEach(k => ids.add(+k)));
      schemaFields.forEach(f => ids.add(f.id));
      ids.forEach(id => {
        let min, max, nulls = 0;
        rows.forEach(r => { const v = r[id]; if (v === null || v === undefined) { nulls++; return; } if (min === undefined || cmp(v, min) < 0) min = v; if (max === undefined || cmp(v, max) > 0) max = v; });
        st[id] = { min: min === undefined ? null : min, max: max === undefined ? null : max, nulls, count: rows.length };
      });
      return st;
    },
    estimateBytes(rows) { let b = 1100; rows.forEach(r => { b += 22; Object.values(r).forEach(v => { b += typeof v === 'string' ? v.length + 2 : 6; }); }); return b; },
    writeDataFiles(rawRows, seq, specId) {
      // group by partition of the default spec (or the given one), split into files of the target size
      const spec = this.spec(specId); const groups = {}; const order = [];
      rawRows.forEach(r => { const p = this.partitionOf(spec, r); const k = JSON.stringify(p); if (!groups[k]) { groups[k] = { p, rows: [] }; order.push(k); } groups[k].rows.push(r); });
      const target = Math.max(1, +this.props['floe.target-file-rows'] || 60); const files = [];
      const allFields = this.schema().fields;
      order.sort().forEach(k => {
        const g = groups[k];
        for (let i = 0; i < g.rows.length; i += target) {
          const rows = g.rows.slice(i, i + target);
          files.push(this.put({ kind: 'data', content: 'data', path: this.dataPath(spec, g.p), specId: spec['spec-id'], partition: g.p, rows, recordCount: rows.length, stats: this.stats(rows, allFields), seq, bytes: this.estimateBytes(rows) }));
        }
      });
      return files;
    },
    writeDeleteFiles(targets, seq) {
      // targets: [{file, pos}] -> one position-delete file per partition
      const groups = {}; const order = [];
      targets.forEach(t => { const k = t.file.specId + '|' + JSON.stringify(t.file.partition); if (!groups[k]) { groups[k] = { spec: this.spec(t.file.specId), p: t.file.partition, list: [] }; order.push(k); } groups[k].list.push({ path: t.file.path, pos: t.pos }); });
      return order.map(k => {
        const g = groups[k];
        g.list.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : a.pos - b.pos);
        return this.put({ kind: 'delete', content: 'position_deletes', path: this.dataPath(g.spec, g.p, '-deletes'), specId: g.spec['spec-id'], partition: g.p, deletes: g.list, recordCount: g.list.length, seq, bytes: 900 + g.list.length * 46, targets: Array.from(new Set(g.list.map(d => d.path))) });
      });
    },
    partitionSummary(spec, files) {
      return spec.fields.map(f => {
        let lo, hi, nul = false;
        files.forEach(fl => { const v = fl.partition[f.name]; if (v === null || v === undefined) { nul = true; return; } if (lo === undefined || cmp(v, lo) < 0) lo = v; if (hi === undefined || cmp(v, hi) > 0) hi = v; });
        return { 'contains-null': nul, 'lower-bound': lo === undefined ? null : lo, 'upper-bound': hi === undefined ? null : hi };
      });
    },
    writeManifest(entries, content, snapId, seq) {
      // a manifest holds files of one spec and one content type
      const files = entries.map(e => this.get(e.file));
      const specId = files.length ? files[0].specId : this.defaultSpecId;
      const spec = this.spec(specId);
      const path = this.location + '/metadata/' + this.hex(8) + '-' + this.hex(4) + '-' + this.hex(4) + '-' + this.hex(12) + '-m' + (this._mcount = (this._mcount || 0) + 1) % 10 + '.avro';
      const counts = { added: 0, existing: 0, deleted: 0 }; entries.forEach(e => counts[e.status.toLowerCase()]++);
      return this.put({ kind: 'manifest', content, path, specId, entries, addedSnapshotId: snapId, seq, partitions: this.partitionSummary(spec, files.filter((f, i) => entries[i].status !== 'DELETED')), counts, bytes: 1600 + entries.length * 240 });
    },

    commit(branch, op, added, removed, extra, explain) {
      // added: file objects; removed: Set of paths
      const parentId = this.headOf(branch);
      const parent = this.snapshotById(parentId);
      const snapId = this.newSnapshotId();
      const seq = ++this.lastSeq;
      added.forEach(f => { if (f.seq == null) f.seq = seq; });
      const manifests = []; let reused = 0, rewritten = 0;
      this.manifestsOf(parent).forEach(m => {
        const touched = m.entries.some(e => removed.has(e.file));
        const hadOldDeletes = m.entries.some(e => e.status === 'DELETED');
        if (!touched && !hadOldDeletes) { manifests.push(m.path); reused++; return; }
        if (!touched && hadOldDeletes) {
          // carry forward without the old DELETED entries (they only matter for the snapshot that deleted them)
          const keep = m.entries.filter(e => e.status !== 'DELETED').map(e => ({ status: 'EXISTING', snapshotId: e.snapshotId, seq: e.seq, file: e.file }));
          if (keep.length) { manifests.push(this.writeManifest(keep, m.content, snapId, seq).path); rewritten++; }
          return;
        }
        const ents = m.entries.filter(e => e.status !== 'DELETED').map(e => removed.has(e.file)
          ? { status: 'DELETED', snapshotId: snapId, seq: e.seq, file: e.file }
          : { status: 'EXISTING', snapshotId: e.snapshotId, seq: e.seq, file: e.file });
        manifests.push(this.writeManifest(ents, m.content, snapId, seq).path); rewritten++;
      });
      const addData = added.filter(f => f.kind === 'data'), addDel = added.filter(f => f.kind === 'delete');
      const bySpec = (list) => { const g = {}; list.forEach(f => (g[f.specId] = g[f.specId] || []).push(f)); return Object.values(g); };
      let newManifests = 0;
      bySpec(addData).forEach(list => { manifests.push(this.writeManifest(list.map(f => ({ status: 'ADDED', snapshotId: snapId, seq: f.seq, file: f.path })), 'data', snapId, seq).path); newManifests++; });
      bySpec(addDel).forEach(list => { manifests.push(this.writeManifest(list.map(f => ({ status: 'ADDED', snapshotId: snapId, seq: f.seq, file: f.path })), 'deletes', snapId, seq).path); newManifests++; });
      const mlPath = this.location + '/metadata/snap-' + snapId + '-1-' + this.hex(8) + '-' + this.hex(4) + '-' + this.hex(4) + '-' + this.hex(12) + '.avro';
      this.put({ kind: 'manifest-list', path: mlPath, snapshotId: snapId, manifests, bytes: 700 + manifests.length * 150 });

      // summary
      const removedFiles = Array.from(removed).map(p => this.get(p)).filter(Boolean);
      const prev = parent ? parent.summary : {};
      const sum = {
        operation: op,
        'added-data-files': String(addData.length), 'deleted-data-files': String(removedFiles.filter(f => f.kind === 'data').length),
        'added-delete-files': String(addDel.length), 'removed-delete-files': String(removedFiles.filter(f => f.kind === 'delete').length),
        'added-records': String(addData.reduce((s, f) => s + f.recordCount, 0)), 'deleted-records': String(removedFiles.filter(f => f.kind === 'data').reduce((s, f) => s + f.recordCount, 0)),
        'added-position-deletes': String(addDel.reduce((s, f) => s + f.recordCount, 0)),
        'added-files-size': String(added.reduce((s, f) => s + f.bytes, 0)), 'removed-files-size': String(removedFiles.reduce((s, f) => s + f.bytes, 0)),
      };
      const live = (() => {
        const tmp = { data: 0, del: 0, recs: 0, pdel: 0, size: 0 };
        const prevLive = parent ? this.liveFiles(parentId) : { data: [], deletes: [] };
        const all = prevLive.data.concat(prevLive.deletes).filter(f => !removed.has(f.path)).concat(added);
        all.forEach(f => { tmp.size += f.bytes; if (f.kind === 'data') { tmp.data++; tmp.recs += f.recordCount; } else { tmp.del++; tmp.pdel += f.recordCount; } });
        return tmp;
      })();
      sum['total-data-files'] = String(live.data); sum['total-delete-files'] = String(live.del); sum['total-records'] = String(live.recs);
      sum['total-position-deletes'] = String(live.pdel); sum['total-files-size'] = String(live.size);
      sum['changed-partition-count'] = String(new Set(added.concat(removedFiles).map(f => f.specId + JSON.stringify(f.partition))).size);
      Object.assign(sum, extra || {});
      const snap = { 'sequence-number': seq, 'snapshot-id': snapId, 'parent-snapshot-id': parentId, 'timestamp-ms': this.clock, summary: sum, 'manifest-list': mlPath, 'schema-id': this.currentSchemaId, _branch: branch, _manifestStats: { reused, rewritten, created: newManifests } };
      this.snapshots[snapId] = snap; this.snapOrder.push(snapId);
      this.refs[branch]['snapshot-id'] = snapId;
      if (branch === 'main') this.snapshotLog.push({ 'timestamp-ms': this.clock, 'snapshot-id': snapId });
      this.writeMetadata(op + ' on ' + branch);
      void explain; void prev;
      return snap;
    },

    writeMetadata(reason) {
      const v = ++this.metadataVersion;
      if (this.currentMetadata) this.metadataLog.push({ 'timestamp-ms': this.get(this.currentMetadata).json['last-updated-ms'], 'metadata-file': this.currentMetadata });
      const path = this.location + '/metadata/' + pad(v, 5) + '-' + this.hex(8) + '-' + this.hex(4) + '-' + this.hex(4) + '-' + this.hex(12) + '.metadata.json';
      const json = this.metadataJson();
      const s = JSON.stringify(json);
      this.put({ kind: 'metadata', path, version: v, json, reason, bytes: s.length });
      this.currentMetadata = path;
      return path;
    },
    metadataJson() {
      const main = this.headOf('main');
      const refs = {}; Object.keys(this.refs).forEach(k => { if (this.refs[k]['snapshot-id'] != null) refs[k] = { 'snapshot-id': Number.isSafeInteger(+this.refs[k]['snapshot-id']) ? +this.refs[k]['snapshot-id'] : this.refs[k]['snapshot-id'], type: this.refs[k].type }; });
      return {
        'format-version': this.formatVersion,
        'table-uuid': this.uuid,
        location: this.location,
        'last-sequence-number': this.lastSeq,
        'last-updated-ms': this.clock,
        'last-column-id': this.lastColumnId,
        'current-schema-id': this.currentSchemaId,
        schemas: this.schemas.map(s => ({ type: 'struct', 'schema-id': s['schema-id'], fields: s.fields.map(f => ({ id: f.id, name: f.name, required: f.required, type: f.type })) })),
        'default-spec-id': this.defaultSpecId,
        'partition-specs': this.specs.map(s => ({ 'spec-id': s['spec-id'], fields: s.fields.map(f => ({ name: f.name, transform: f.transform, 'source-id': f['source-id'], 'field-id': f['field-id'] })) })),
        'last-partition-id': this.lastPartitionId,
        'default-sort-order-id': 0,
        'sort-orders': [{ 'order-id': 0, fields: [] }],
        properties: Object.assign({}, this.props),
        'current-snapshot-id': main == null ? -1 : main,
        refs,
        snapshots: this.snapOrder.filter(id => this.snapshots[id]).map(id => { const s = this.snapshots[id]; const o = { 'sequence-number': s['sequence-number'], 'snapshot-id': s['snapshot-id'] }; if (s['parent-snapshot-id']) o['parent-snapshot-id'] = s['parent-snapshot-id']; o['timestamp-ms'] = s['timestamp-ms']; o.summary = s.summary; o['manifest-list'] = s['manifest-list']; o['schema-id'] = s['schema-id']; return o; }),
        statistics: [],
        'snapshot-log': this.snapshotLog.slice(),
        'metadata-log': this.metadataLog.slice(),
      };
    },
    event(kind, title, detail, info) { this.events.push(Object.assign({ kind, title, detail, ts: this.clock, metadataVersion: this.metadataVersion }, info || {})); },

    /* -------- DML */
    insertRows(branch, objs) {
      if (!objs.length) fail('There are no rows to insert.');
      const schema = this.schema(); const raws = objs.map(o => {
        const r = {};
        schema.fields.forEach(f => {
          const v = o[f.name.toLowerCase()];
          if ((v === null || v === undefined) && f.required) fail(f.name + ' is required, so every row needs a value for it.');
          if (v !== undefined && v !== null) r[f.id] = coerce(v, f.type, f.name);
        });
        return r;
      });
      this.tick();
      const files = this.writeDataFiles(raws, this.lastSeq + 1);
      const snap = this.commit(branch, 'append', files, new Set());
      const parts = new Set(files.map(f => JSON.stringify(f.partition))).size;
      this.event('append', 'Inserted ' + raws.length + ' row' + (raws.length === 1 ? '' : 's') + (branch !== 'main' ? ' on branch ' + branch : ''),
        'Wrote ' + files.length + ' new data file' + (files.length === 1 ? '' : 's') + ' (one per partition' + (files.some(f => f.recordCount >= +this.props['floe.target-file-rows']) ? ', split at the target file size' : '') + ', ' + parts + ' partition' + (parts === 1 ? '' : 's') + ' touched) and a new snapshot. No existing file was changed. Appends never rewrite old files.',
        { snapshotId: snap['snapshot-id'], files: files.map(f => f.path) });
      return { snap, files };
    },
    matchRows(branch, where, schema) {
      const head = this.headOf(branch);
      if (head == null) return { rows: [], data: [], deletes: [], dead: {} };
      const lr = this.liveRows(head);
      const hits = lr.rows.filter(x => { if (!where) return true; const row = this.project(schema, x.row); return evalExpr(where, row) === true; });
      return Object.assign(lr, { hits });
    },
    deleteRows(branch, where) {
      const schema = this.schema();
      const m = this.matchRows(branch, where, schema);
      if (!m.hits || !m.hits.length) { this.event('noop', 'Delete matched no rows', 'Nothing was written. Iceberg skips the commit entirely when there is nothing to change.'); return { noop: true }; }
      const mode = this.props['write.delete.mode'];
      this.tick();
      const seq = this.lastSeq + 1;
      let added = [], removed = new Set(), detail;
      const byFile = new Map(); m.hits.forEach(h => { if (!byFile.has(h.file.path)) byFile.set(h.file.path, new Set()); byFile.get(h.file.path).add(h.pos); });
      if (mode === 'merge-on-read') {
        added = this.writeDeleteFiles(m.hits.map(h => ({ file: h.file, pos: h.pos })), seq);
        detail = 'Merge-on-read: instead of rewriting ' + byFile.size + ' data file' + (byFile.size === 1 ? '' : 's') + ', Floe wrote ' + added.length + ' small delete file' + (added.length === 1 ? '' : 's') + ' listing the ' + m.hits.length + ' row position' + (m.hits.length === 1 ? '' : 's') + ' to skip. Writing is fast; readers now do a little extra work to apply the deletes.';
      } else {
        let full = 0;
        byFile.forEach((posSet, path) => {
          const f = this.get(path); const deadSet = m.dead[path] || new Set();
          const keep = f.rows.filter((r, i) => !posSet.has(i) && !deadSet.has(i));
          removed.add(path);
          if (keep.length) added.push(...this.rewriteFile(f, keep, seq)); else full++;
        });
        this.dropDanglingDeletes(m.deletes, removed);
        const rewritten = byFile.size - full;
        detail = 'Copy-on-write: ' + byFile.size + ' data file' + (byFile.size === 1 ? '' : 's') + ' held matching rows. ' + (rewritten ? rewritten + ' ' + (rewritten === 1 ? 'was' : 'were') + ' rewritten without them' : '') + (rewritten && full ? ' and ' : '') + (full ? full + ' ' + (full === 1 ? 'was' : 'were') + ' dropped completely because every row matched' : '') + '. The old files stay in storage so earlier snapshots still work.';
      }
      const op = added.some(f => f.kind === 'data') ? 'overwrite' : 'delete';
      const snap = this.commit(branch, op, added, removed);
      this.event(op, 'Deleted ' + m.hits.length + ' row' + (m.hits.length === 1 ? '' : 's') + (branch !== 'main' ? ' on branch ' + branch : ''), detail, { snapshotId: snap['snapshot-id'], mode });
      return { snap, count: m.hits.length, mode };
    },
    rewriteFile(f, keepRows, seq) {
      // rewrite surviving rows; they may land in different partitions if the spec changed
      return this.writeDataFiles(keepRows, seq);
    },
    dropDanglingDeletes(deletes, removed) {
      deletes.forEach(df => { if (df.targets.every(t => removed.has(t))) removed.add(df.path); });
    },
    updateRows(branch, sets, where) {
      const schema = this.schema();
      sets.forEach(s => { const f = this.fieldByName(schema, s.col); if (!f) fail('There is no column called "' + s.col + '".'); s.field = f; });
      const m = this.matchRows(branch, where, schema);
      if (!m.hits || !m.hits.length) { this.event('noop', 'Update matched no rows', 'Nothing was written, so no snapshot was created.'); return { noop: true }; }
      const mode = this.props['write.update.mode'];
      this.tick();
      const seq = this.lastSeq + 1;
      const newRaw = (h) => { const row = this.project(schema, h.row); const r = Object.assign({}, h.row); sets.forEach(s => { const v = evalExpr(s.e, row); if (v == null && s.field.required) fail(s.field.name + ' is required and can\'t be set to NULL.'); if (v == null) delete r[s.field.id]; else r[s.field.id] = coerce(v, s.field.type, s.field.name); }); return r; };
      let added = [], removed = new Set(), detail;
      const byFile = new Map(); m.hits.forEach(h => { if (!byFile.has(h.file.path)) byFile.set(h.file.path, new Map()); byFile.get(h.file.path).set(h.pos, h); });
      if (mode === 'merge-on-read') {
        const dels = this.writeDeleteFiles(m.hits.map(h => ({ file: h.file, pos: h.pos })), seq);
        const datas = this.writeDataFiles(m.hits.map(newRaw), seq);
        added = datas.concat(dels);
        detail = 'Merge-on-read: the old versions of ' + m.hits.length + ' row' + (m.hits.length === 1 ? '' : 's') + ' were marked deleted in ' + dels.length + ' delete file' + (dels.length === 1 ? '' : 's') + ', and the new versions went into ' + datas.length + ' new data file' + (datas.length === 1 ? '' : 's') + '. None of the ' + byFile.size + ' original data file' + (byFile.size === 1 ? '' : 's') + ' was rewritten.';
      } else {
        byFile.forEach((posMap, path) => {
          const f = this.get(path); const deadSet = m.dead[path] || new Set();
          const rows = []; f.rows.forEach((r, i) => { if (deadSet.has(i)) return; rows.push(posMap.has(i) ? newRaw(posMap.get(i)) : r); });
          removed.add(path); added.push(...this.rewriteFile(f, rows, seq));
        });
        this.dropDanglingDeletes(m.deletes, removed);
        const total = Array.from(byFile.keys()).reduce((s, p) => s + this.get(p).recordCount, 0);
        detail = 'Copy-on-write: to change ' + m.hits.length + ' row' + (m.hits.length === 1 ? '' : 's') + ', Floe rewrote ' + byFile.size + ' whole data file' + (byFile.size === 1 ? '' : 's') + ' (' + total + ' rows copied). Reads stay simple, but small updates cost a lot of writing. Switch to merge-on-read to compare.';
      }
      const snap = this.commit(branch, 'overwrite', added, removed);
      this.event('overwrite', 'Updated ' + m.hits.length + ' row' + (m.hits.length === 1 ? '' : 's') + (branch !== 'main' ? ' on branch ' + branch : ''), detail, { snapshotId: snap['snapshot-id'], mode });
      return { snap, count: m.hits.length, mode };
    },

    /* -------- schema & partition evolution (metadata only) */
    newSchema(fields, title, detail) {
      const id = Math.max(...this.schemas.map(s => s['schema-id'])) + 1;
      this.schemas.push({ type: 'struct', 'schema-id': id, fields });
      this.currentSchemaId = id;
      this.tick(1);
      this.writeMetadata(title);
      this.event('schema', title, detail);
    },
    addColumn(name, type) {
      const t = normType(type);
      if (!['long', 'double', 'string', 'timestamp', 'boolean'].includes(t)) fail('"' + type + '" isn\'t a supported type. Use string, long, double, timestamp or boolean.');
      const s = this.schema();
      if (this.fieldByName(s, name)) fail('There is already a column called "' + name + '".');
      const f = { id: ++this.lastColumnId, name, required: false, type: t };
      this.newSchema(s.fields.concat([f]), 'Added column ' + name + ' (' + t + ')', 'Column ' + name + ' got field ID ' + f.id + ' in schema ' + (this.schemas.length) + '. 0 data files were rewritten. Older files simply don\'t contain field ' + f.id + ', so they read it as NULL.');
    },
    renameColumn(from, to) {
      const s = this.schema(); const f = this.fieldByName(s, from);
      if (!f) fail('There is no column called "' + from + '".');
      if (this.fieldByName(s, to)) fail('There is already a column called "' + to + '".');
      const fields = s.fields.map(x => x.id === f.id ? Object.assign({}, x, { name: to }) : x);
      // partition field names keep their old name in Iceberg; that's fine
      this.newSchema(fields, 'Renamed column ' + f.name + ' to ' + to, 'Iceberg tracks columns by field ID (' + f.name + ' is field ' + f.id + '), not by name, so the rename only changed the schema in metadata.json. 0 data files were rewritten, and old files read the column under its new name.');
    },
    dropColumn(name) {
      const s = this.schema(); const f = this.fieldByName(s, name);
      if (!f) fail('There is no column called "' + name + '".');
      if (f.required) fail(f.name + ' is a required identifier column in this demo, so it can\'t be dropped.');
      if (this.spec().fields.some(p => p['source-id'] === f.id)) fail(f.name + ' is used by the current partition spec. Drop that partition field first.');
      this.newSchema(s.fields.filter(x => x.id !== f.id), 'Dropped column ' + f.name, 'The column was removed from the current schema. Its values still sit inside the old data files, and time travel to an older snapshot still shows it, because each snapshot remembers its schema ID. 0 data files were rewritten.');
    },
    newSpec(fields, title, detail) {
      const id = Math.max(...this.specs.map(s => s['spec-id'])) + 1;
      this.specs.push({ 'spec-id': id, fields });
      this.defaultSpecId = id;
      this.tick(1);
      this.writeMetadata(title);
      this.event('spec', title, detail);
    },
    specFieldFor(tr) {
      const f = this.fieldByName(this.schema(), tr.col);
      if (!f) fail('There is no column called "' + tr.col + '".');
      if (['year', 'month', 'day', 'hour'].includes(tr.kind) && f.type !== 'timestamp') fail(tr.kind + '() only works on timestamp columns, and ' + f.name + ' is ' + f.type + '.');
      if (tr.kind === 'bucket' && !(tr.n >= 1 && tr.n <= 64)) fail('Use between 1 and 64 buckets.');
      return { name: partFieldName(tr, f.name), transform: transformString(tr), 'source-id': f.id, 'field-id': ++this.lastPartitionId, _t: { kind: tr.kind, n: tr.n } };
    },
    sameTransform(pf, tr) { const f = this.fieldByName(this.schema(), tr.col); return f && pf['source-id'] === f.id && pf._t.kind === tr.kind && (pf._t.n || null) === (tr.n || null); },
    addPartitionField(tr) {
      const cur = this.spec();
      if (cur.fields.some(p => this.sameTransform(p, tr))) fail('The table is already partitioned by ' + transformLabel(tr, tr.col) + '.');
      const nf = this.specFieldFor(tr);
      this.newSpec(cur.fields.concat([nf]), 'Added partition field ' + transformLabel(tr, tr.col), 'New partition spec ' + (this.specs.length) + ' is now the default. Files already written keep their old spec, and nothing was rewritten. New writes use the new layout. Queries handle both, because every file records which spec it was written with.');
    },
    dropPartitionField(tr) {
      const cur = this.spec(); const hit = cur.fields.find(p => this.sameTransform(p, tr) || p.name.toLowerCase() === tr.col.toLowerCase());
      if (!hit) fail('The current partition spec has no field ' + transformLabel(tr, tr.col) + '.');
      this.newSpec(cur.fields.filter(p => p !== hit), 'Dropped partition field ' + hit.name, 'New writes are no longer split by ' + hit.name + '. Existing files keep their old layout. Nothing was rewritten.');
    },
    replacePartitionField(from, to) {
      const cur = this.spec(); const hit = cur.fields.find(p => this.sameTransform(p, from));
      if (!hit) fail('The current partition spec has no field ' + transformLabel(from, from.col) + '.');
      const nf = this.specFieldFor(to);
      this.newSpec(cur.fields.map(p => p === hit ? nf : p), 'Changed partitioning from ' + transformLabel(from, from.col) + ' to ' + transformLabel(to, to.col),
        'This is partition evolution. Old files stay in their ' + hit.name + ' folders under spec ' + cur['spec-id'] + ', and new files go into ' + nf.name + ' folders under spec ' + this.specs.length + '. 0 files were rewritten. Run compaction later if you want everything in the new layout.');
    },
    setProps(props) {
      const ch = [];
      Object.keys(props).forEach(k => {
        let v = props[k];
        if (/^write\.(delete|update|merge)\.mode$/.test(k) && !['copy-on-write', 'merge-on-read'].includes(v)) fail(k + ' must be copy-on-write or merge-on-read.');
        if (k === 'floe.target-file-rows' && !(+v >= 5 && +v <= 1000)) fail('floe.target-file-rows must be between 5 and 1000.');
        this.props[k] = v; ch.push(k + ' = ' + v);
      });
      this.tick(1);
      this.writeMetadata('Set properties');
      this.event('props', 'Changed table properties', ch.join(', ') + '. Properties live in metadata.json and take effect on the next write.');
    },

    /* -------- refs: branches and tags */
    createRef(type, name, at) {
      if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(name)) fail('Use letters, numbers, - or _ in the name.');
      if (this.refs[name]) fail('There is already a ' + this.refs[name].type + ' called "' + name + '".');
      const id = at != null ? this.findSnapshot(at) : this.headOf('main');
      if (id == null) fail('The table has no snapshots yet, so there is nothing to point a ' + type + ' at.');
      this.refs[name] = { 'snapshot-id': id, type };
      this.tick(1); this.writeMetadata('Created ' + type + ' ' + name);
      this.event('ref', 'Created ' + type + ' ' + name,
        type === 'tag' ? 'The tag is a named pointer to snapshot ' + id + '. It never moves, and expire_snapshots will keep that snapshot and its files for as long as the tag exists. Query it with FROM orders.tag_' + name + ' or VERSION AS OF \'' + name + '\'.'
          : 'The branch starts at snapshot ' + id + ', the same place as main. Write to it with orders.branch_' + name + ', and main won\'t see those changes until you fast-forward it. No data was copied.');
    },
    dropRef(type, name) {
      if (name === 'main') fail('The main branch can\'t be dropped.');
      const r = this.refs[name]; if (!r || r.type !== type) fail('There is no ' + type + ' called "' + name + '".');
      delete this.refs[name]; this.tick(1); this.writeMetadata('Dropped ' + type + ' ' + name);
      this.event('ref', 'Dropped ' + type + ' ' + name, 'Only the pointer was removed. Its snapshots can now be cleaned up by expire_snapshots if nothing else needs them.');
    },

    /* -------- maintenance procedures */
    rewriteDataFiles(branch) {
      branch = branch || 'main';
      const head = this.headOf(branch); if (head == null) fail('There is nothing to compact yet.');
      const { data, deletes } = this.liveFiles(head); const dead = this.deletedPositions(deletes);
      const target = +this.props['floe.target-file-rows'];
      // group by partition under the current spec; a group gets rewritten if it has small files, deletes, or old-spec files
      // each partition is compacted on its own, in the layout it was written with
      const groups = {};
      data.forEach(f => { const key = f.specId + '|' + JSON.stringify(f.partition); (groups[key] = groups[key] || []).push(f); });
      const pick = [];
      Object.keys(groups).forEach(k => {
        const g = groups[k];
        const small = g.filter(f => f.recordCount < target * 0.75);
        const chosen = g.filter(f => dead[f.path] || (small.length > 1 && small.includes(f)));
        if (chosen.length === 1 && !dead[chosen[0].path]) return;
        chosen.forEach(f => pick.push({ f, reason: dead[f.path] ? 'has deleted rows' : 'small file', key: k }));
      });
      if (!pick.length) { this.event('noop', 'Compaction found nothing to do', 'Every partition already has well-sized files with no pending deletes, so no snapshot was created.'); return { noop: true }; }
      this.tick();
      const seq = this.lastSeq + 1;
      const removed = new Set(); const byGroup = {};
      pick.forEach(({ f, key }) => { removed.add(f.path); const g = byGroup[key] = byGroup[key] || { specId: f.specId, rows: [] }; f.rows.forEach((r, i) => { if (!(dead[f.path] && dead[f.path].has(i))) g.rows.push(r); }); });
      const before = pick.length;
      // drop delete files that only point at rewritten files
      let removedDeletes = 0;
      deletes.forEach(df => { if (df.targets.every(t => removed.has(t))) { removed.add(df.path); removedDeletes++; } });
      const added = [];
      Object.keys(byGroup).sort().forEach(k => { if (byGroup[k].rows.length) added.push(...this.writeDataFiles(byGroup[k].rows, seq, byGroup[k].specId)); });
      const snap = this.commit(branch, 'replace', added, removed, { 'rewritten-data-files-count': String(before), 'added-data-files-count': String(added.length) });
      const reasons = {}; pick.forEach(p => reasons[p.reason] = (reasons[p.reason] || 0) + 1);
      this.event('replace', 'Compacted ' + before + ' file' + (before === 1 ? '' : 's') + ' into ' + added.length,
        'rewrite_data_files picked ' + Object.keys(reasons).map(r => { const L = { 'small file': ['small file', 'small files'], 'has deleted rows': ['file with deleted rows', 'files with deleted rows'], 'old partition layout': ['file in the old partition layout', 'files in the old partition layout'] }[r]; return reasons[r] + ' ' + L[reasons[r] === 1 ? 0 : 1]; }).join(', ') + '. It read their live rows, applied ' + removedDeletes + ' delete file' + (removedDeletes === 1 ? '' : 's') + ', and wrote ' + added.length + ' well-sized file' + (added.length === 1 ? '' : 's') + ', each partition kept in the layout it was written with. The data didn\'t change, so this is a "replace" snapshot. Queries now open fewer files.',
        { snapshotId: snap['snapshot-id'] });
      return { snap, before, after: added.length, removedDeletes };
    },
    rewriteManifests(branch) {
      branch = branch || 'main';
      const head = this.headOf(branch); if (head == null) fail('There is nothing to rewrite yet.');
      const ms = this.manifestsOf(this.snapshotById(head));
      if (ms.length <= 2) { this.event('noop', 'Manifests are already compact', 'There are only ' + ms.length + ' manifest' + (ms.length === 1 ? '' : 's') + ', so no snapshot was created.'); return { noop: true }; }
      this.tick(2);
      const snapId = this.newSnapshotId(); const seq = ++this.lastSeq;
      const groups = {};
      ms.forEach(m => m.entries.forEach(e => { if (e.status === 'DELETED') return; const f = this.get(e.file); const k = m.content + '|' + f.specId; (groups[k] = groups[k] || { content: m.content, list: [] }).list.push({ status: 'EXISTING', snapshotId: e.snapshotId, seq: e.seq, file: e.file }); }));
      const paths = Object.values(groups).map(g => this.writeManifest(g.list, g.content, snapId, seq).path);
      const mlPath = this.location + '/metadata/snap-' + snapId + '-1-' + this.hex(8) + '-' + this.hex(4) + '-' + this.hex(4) + '-' + this.hex(12) + '.avro';
      this.put({ kind: 'manifest-list', path: mlPath, snapshotId: snapId, manifests: paths, bytes: 700 + paths.length * 150 });
      const parent = this.snapshotById(head);
      const sum = Object.assign({}, parent.summary, { operation: 'replace', 'manifests-created': String(paths.length), 'manifests-replaced': String(ms.length), 'manifests-kept': '0', 'added-data-files': '0', 'deleted-data-files': '0', 'added-delete-files': '0', 'removed-delete-files': '0', 'added-records': '0', 'deleted-records': '0', 'added-position-deletes': '0', 'added-files-size': '0', 'removed-files-size': '0', 'changed-partition-count': '0' });
      const snap = { 'sequence-number': seq, 'snapshot-id': snapId, 'parent-snapshot-id': head, 'timestamp-ms': this.clock, summary: sum, 'manifest-list': mlPath, 'schema-id': this.currentSchemaId, _branch: branch, _manifestStats: { reused: 0, rewritten: 0, created: paths.length } };
      this.snapshots[snapId] = snap; this.snapOrder.push(snapId); this.refs[branch]['snapshot-id'] = snapId;
      if (branch === 'main') this.snapshotLog.push({ 'timestamp-ms': this.clock, 'snapshot-id': snapId });
      this.writeMetadata('rewrite_manifests');
      this.event('replace', 'Rewrote ' + ms.length + ' manifests into ' + paths.length,
        'Each write adds a manifest, so a busy table piles them up and query planning has to open every one. rewrite_manifests merged them into one per partition spec and file type. No data file was touched.', { snapshotId: snapId });
      return { snap, before: ms.length, after: paths.length };
    },
    expireSnapshots(opts) {
      const retain = Math.max(1, opts.retainLast == null ? 1 : opts.retainLast);
      const olderThan = opts.olderThan == null ? Infinity : opts.olderThan;
      const keep = new Set();
      Object.keys(this.refs).forEach(r => {
        const ref = this.refs[r]; if (ref['snapshot-id'] == null) return;
        if (ref.type === 'tag') { keep.add(ref['snapshot-id']); return; }
        this.ancestors(ref['snapshot-id']).forEach((s, i) => { if (i < retain || s['timestamp-ms'] >= olderThan) keep.add(s['snapshot-id']); });
      });
      const all = Object.keys(this.snapshots);
      const gone = all.filter(id => !keep.has(id) && this.snapshots[id]['timestamp-ms'] < olderThan);
      if (!gone.length) { this.event('noop', 'No snapshots to expire', 'Every snapshot is either recent enough, one of the last ' + retain + ', or pinned by a branch or tag.'); return { noop: true }; }
      const reach = new Set();
      all.filter(id => !gone.includes(id)).forEach(id => {
        const s = this.snapshots[id]; reach.add(s['manifest-list']);
        this.manifestsOf(s).forEach(m => { reach.add(m.path); m.entries.forEach(e => { if (e.status !== 'DELETED') reach.add(e.file); }); });
      });
      // DELETED entries in kept manifests still point at files; those files are no longer needed by any kept snapshot unless live elsewhere
      this.wasExpired = this.wasExpired || {};
      gone.forEach(id => { this.wasExpired[id] = true; delete this.snapshots[id]; });
      this.snapOrder = this.snapOrder.filter(id => this.snapshots[id]);
      this.snapshotLog = this.snapshotLog.filter(e => this.snapshots[e['snapshot-id']]);
      // fix parents that point to expired snapshots (they stay as dangling ids, like real Iceberg)
      const removedFiles = { data: 0, delete: 0, manifest: 0, 'manifest-list': 0 }; let bytes = 0;
      Object.keys(this.objects).forEach(p => {
        const o = this.objects[p];
        if (o.kind === 'metadata') return;
        if (!reach.has(p)) { removedFiles[o.kind]++; bytes += o.bytes; delete this.objects[p]; }
      });
      this.tick(2); this.writeMetadata('expire_snapshots');
      this.event('expire', 'Expired ' + gone.length + ' snapshot' + (gone.length === 1 ? '' : 's'),
        'Kept the last ' + retain + ' snapshot' + (retain === 1 ? '' : 's') + ' on each branch, plus anything a tag points to. Then Floe deleted every file no remaining snapshot needs: ' + removedFiles.data + ' data, ' + removedFiles.delete + ' delete, ' + removedFiles.manifest + ' manifest and ' + removedFiles['manifest-list'] + ' manifest-list file' + (removedFiles['manifest-list'] === 1 ? '' : 's') + ', freeing ' + fmtBytes(bytes) + '. Time travel to the expired snapshots no longer works.',
        { expired: gone, freed: bytes });
      return { expired: gone.length, removedFiles, bytes };
    },
    rollbackTo(id, strict) {
      const sid = this.findSnapshot(id);
      const head = this.headOf('main');
      if (strict && !this.isAncestor(sid, head)) fail('rollback_to_snapshot only moves main back to one of its own earlier snapshots. Use set_current_snapshot to jump anywhere.');
      if (sid === head) fail('main already points at that snapshot.');
      this.refs.main['snapshot-id'] = sid; this.tick(1);
      this.snapshotLog.push({ 'timestamp-ms': this.clock, 'snapshot-id': sid });
      this.writeMetadata('rollback');
      this.event('rollback', (strict ? 'Rolled main back to ' : 'Set main to ') + 'snapshot ' + sid,
        'No data was copied or deleted. main now points at an earlier snapshot, so readers see the table as it was then. The newer snapshots still exist (shown faded) until expire_snapshots removes them.', { snapshotId: sid });
      return { sid };
    },
    fastForward(to, from) {
      const a = this.refs[to], b = this.refs[from];
      if (!a || a.type !== 'branch') fail('There is no branch called "' + to + '".');
      if (!b || b.type !== 'branch') fail('There is no branch called "' + from + '".');
      if (!this.isAncestor(a['snapshot-id'], b['snapshot-id'])) fail(to + ' has commits that ' + from + ' doesn\'t have, so it can\'t be fast-forwarded. (Iceberg only fast-forwards when the target is an ancestor.)');
      if (a['snapshot-id'] === b['snapshot-id']) fail(to + ' and ' + from + ' already point at the same snapshot.');
      a['snapshot-id'] = b['snapshot-id']; this.tick(1);
      if (to === 'main') this.snapshotLog.push({ 'timestamp-ms': this.clock, 'snapshot-id': a['snapshot-id'] });
      this.writeMetadata('fast_forward');
      this.event('ref', 'Fast-forwarded ' + to + ' to ' + from, to + ' now points at the same snapshot as ' + from + '. This is how a write-audit-publish flow ends: data is written and checked on a branch, then published to main in one metadata change. No files moved.');
    },

    /* -------- query planning */
    planScan(snapId, schema, where) {
      const snap = this.snapshotById(snapId);
      const plan = { snapshotId: snapId, manifests: [], files: [], deleteFiles: [] };
      if (!snap) return plan;
      const preds = [];
      const collect = (e) => { if (!e) return; if (e.k === 'and') { collect(e.l); collect(e.r); } else preds.push(e); };
      collect(where);
      // turn a predicate into checks against intervals
      const litOf = (x, type) => { if (x.k !== 'lit' && !(x.k === 'neg' && x.e.k === 'lit')) return undefined; let v = x.k === 'neg' ? -x.e.v : x.v; if (type === 'timestamp' && typeof v === 'string') { const t = parseTs(v); if (t == null) return undefined; v = t; } return v; };
      const simple = (e) => {
        // returns list of {fid, op, val} alternatives (OR) or null when it can't prune
        if (e.k === 'cmp') {
          let col = e.l, lit = e.r, op = e.op;
          if (col.k !== 'col') { col = e.r; lit = e.l; op = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=', '!=': '!=' }[op]; }
          if (col.k !== 'col') return null;
          const f = this.fieldByName(schema, col.name); if (!f) return null;
          const v = litOf(lit, f.type); if (v === undefined || v === null) return null;
          return [[{ fid: f.id, op, val: v, col: f.name }]];
        }
        if (e.k === 'between' && e.e.k === 'col') { const f = this.fieldByName(schema, e.e.name); if (!f) return null; const a = litOf(e.lo, f.type), b = litOf(e.hi, f.type); if (a == null || b == null) return null; return [[{ fid: f.id, op: '>=', val: a, col: f.name }, { fid: f.id, op: '<=', val: b, col: f.name }]]; }
        if (e.k === 'in' && e.e.k === 'col') { const f = this.fieldByName(schema, e.e.name); if (!f) return null; const vals = e.list.map(x => litOf(x, f.type)); if (vals.some(v => v == null)) return null; return vals.map(v => [{ fid: f.id, op: '=', val: v, col: f.name }]); }
        if (e.k === 'isnull' && e.e.k === 'col') { const f = this.fieldByName(schema, e.e.name); if (!f) return null; return [[{ fid: f.id, op: e.neg ? 'notnull' : 'null', col: f.name }]]; }
        if (e.k === 'like' && e.e.k === 'col' && e.p.k === 'lit' && typeof e.p.v === 'string') {
          const m = /^([^%_]+)%$/.exec(e.p.v); if (!m) return null; const f = this.fieldByName(schema, e.e.name); if (!f || f.type !== 'string') return null;
          // case-insensitive LIKE can't use exact string bounds safely; only prune when prefix has no letters
          if (/[A-Za-z]/.test(m[1])) return null;
          return [[{ fid: f.id, op: '>=', val: m[1], col: f.name }, { fid: f.id, op: '<', val: m[1] + '\uffff', col: f.name }]];
        }
        if (e.k === 'or') { const a = simple(e.l), b = simple(e.r); if (!a || !b) return null; return a.concat(b); }
        return null;
      };
      const conj = preds.map(simple).filter(Boolean); // each: array of alternatives (each alternative: array of atoms ANDed)
      const atomStats = (st, a) => {
        if (!st) { // column not in this file -> all values null
          return a.op === 'null';
        }
        if (a.op === 'null') return st.nulls > 0;
        if (a.op === 'notnull') return st.nulls < st.count;
        if (st.nulls === st.count) return false;
        return intervalCanMatch(st.min, st.max, a.op, a.val, false);
      };
      const atomPart = (spec, getRange, a) => {
        // check atom against partition values; returns true/false/null (null = no partition field for this column)
        const pfs = spec.fields.filter(pf => pf['source-id'] === a.fid);
        if (!pfs.length) return null;
        return pfs.every(pf => {
          const r = getRange(pf); if (!r) return true;
          if (a.op === 'null') return r.nul;
          if (a.op === 'notnull') return true;
          if (!(pf._t.kind in MONOTONIC)) { if (a.op !== '=') return true; const tv = applyTransform(pf._t, a.val); return r.lo === null ? false : intervalCanMatch(r.lo, r.hi, '=', tv, false); }
          if (r.lo === null) return false;
          const tv = applyTransform(pf._t, a.val);
          return intervalCanMatch(r.lo, r.hi, a.op, tv, pf._t.kind !== 'identity');
        });
      };
      const evalConj = (check) => {
        // returns {ok, reasonCol}
        for (const alts of conj) {
          let any = false, col = null;
          for (const atoms of alts) {
            let all = true;
            for (const a of atoms) { const r = check(a); if (r === false) { all = false; col = a.col; break; } }
            if (all) { any = true; break; }
          }
          if (!any) return { ok: false, col };
        }
        return { ok: true };
      };
      this.manifestsOf(snap).forEach(m => {
        const spec = this.spec(m.specId);
        const res = evalConj(a => atomPart(spec, pf => { const i = spec.fields.indexOf(pf); const s = m.partitions[i]; return s ? { lo: s['lower-bound'], hi: s['upper-bound'], nul: s['contains-null'] } : null; }, a));
        const live = m.entries.filter(e => e.status !== 'DELETED');
        plan.manifests.push({ path: m.path, content: m.content, specId: m.specId, entries: live.length, skipped: !res.ok, reason: res.ok ? null : 'partition range can\'t match ' + res.col });
        if (!res.ok) {
          live.forEach(e => { const f = this.get(e.file); if (f && f.kind === 'data') plan.files.push({ file: f, status: 'manifest', reason: 'its manifest was skipped' }); });
          return;
        }
        live.forEach(e => {
          const f = this.get(e.file); if (!f) return;
          if (f.kind === 'delete') { plan.deleteFiles.push(f); return; }
          const fspec = this.spec(f.specId);
          const pr = evalConj(a => atomPart(fspec, pf => ({ lo: f.partition[pf.name], hi: f.partition[pf.name], nul: f.partition[pf.name] == null }), a));
          if (!pr.ok) { plan.files.push({ file: f, status: 'partition', reason: 'partition ' + Object.keys(f.partition).map(k => k + '=' + f.partition[k]).join(', ') + ' can\'t match ' + pr.col }); return; }
          const sr = evalConj(a => atomStats(f.stats[a.fid], a));
          if (!sr.ok) { plan.files.push({ file: f, status: 'stats', reason: (f.stats[this.fieldByName(schema, sr.col).id] ? 'min/max of ' + sr.col + ' rule it out' : sr.col + ' didn\'t exist when this file was written, so every value is NULL') }); return; }
          plan.files.push({ file: f, status: 'scan' });
        });
      });
      // only delete files that point at scanned data files are applied
      const scanned = new Set(plan.files.filter(x => x.status === 'scan').map(x => x.file.path));
      plan.deleteFilesApplied = plan.deleteFiles.filter(df => df.targets.some(t => scanned.has(t)));
      return plan;
    },
  };

  function fmtBytes(b) { if (b < 1024) return b + ' B'; if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'; return (b / 1048576).toFixed(2) + ' MB'; }

  /* ------------------------------------------------------------------ executor */
  function Engine(table) { this.t = table; }
  Engine.prototype = {
    run(sql) {
      const parts = splitStatements(sql);
      if (!parts.length) fail('Type a statement first.');
      const results = [];
      for (const p of parts) results.push(this.runOne(p));
      return results;
    },
    runOne(sql) {
      const st = new Parser(sql).statement();
      const t = this.t;
      switch (st.type) {
        case 'select': return this.select(st, sql);
        case 'describe': { const s = t.schema(); return { kind: 'rows', sql, columns: [{ name: 'field_id' }, { name: 'name' }, { name: 'type' }, { name: 'required' }], rows: s.fields.map(f => [f.id, f.name, f.type, f.required]), message: 'Schema ' + s['schema-id'] + ' (current).' }; }
        case 'insert': {
          const ref = t.resolveRef(st.table, true);
          const s = t.schema();
          let objs;
          if (st.query) {
            const r = this.select(st.query, sql);
            const cols = st.cols || s.fields.map(f => f.name);
            if (r.columns.length !== cols.length) fail('The SELECT returns ' + r.columns.length + ' columns but the insert expects ' + cols.length + '.');
            objs = r.rows.map(row => { const o = {}; cols.forEach((c, i) => { o[c.toLowerCase()] = row[i]; }); return o; });
          } else {
            const cols = st.cols || s.fields.map(f => f.name);
            cols.forEach(c => { if (!t.fieldByName(s, c)) fail('There is no column called "' + c + '".'); });
            objs = st.rows.map((r, ri) => {
              if (r.length !== cols.length) fail('Row ' + (ri + 1) + ' has ' + r.length + ' value' + (r.length === 1 ? '' : 's') + ' but there ' + (cols.length === 1 ? 'is 1 column' : 'are ' + cols.length + ' columns') + ' (' + cols.join(', ') + ').');
              const o = {}; cols.forEach((c, i) => { o[t.fieldByName(s, c).name.toLowerCase()] = evalExpr(r[i], {}); }); return o;
            });
          }
          const res = t.insertRows(ref.ref, objs);
          return { kind: 'write', sql, event: t.events[t.events.length - 1], snapshotId: res.snap['snapshot-id'] };
        }
        case 'update': { const ref = t.resolveRef(st.table, true); const r = t.updateRows(ref.ref, st.sets, st.where); return { kind: 'write', sql, event: t.events[t.events.length - 1], snapshotId: r.snap && r.snap['snapshot-id'] }; }
        case 'delete': { const ref = t.resolveRef(st.table, true); const r = t.deleteRows(ref.ref, st.where); return { kind: 'write', sql, event: t.events[t.events.length - 1], snapshotId: r.snap && r.snap['snapshot-id'] }; }
        case 'alter': {
          t.resolveRef(st.table, true);
          switch (st.action) {
            case 'add-column': t.addColumn(st.name, st.colType); break;
            case 'rename-column': t.renameColumn(st.from, st.to); break;
            case 'drop-column': t.dropColumn(st.name); break;
            case 'add-partition': t.addPartitionField(st.tr); break;
            case 'drop-partition': t.dropPartitionField(st.tr); break;
            case 'replace-partition': t.replacePartitionField(st.from, st.to); break;
            case 'set-props': t.setProps(st.props); break;
            case 'create-ref': t.createRef(st.refType, st.name, st.at); break;
            case 'drop-ref': t.dropRef(st.refType, st.name); break;
          }
          return { kind: 'meta', sql, event: t.events[t.events.length - 1] };
        }
        case 'call': return this.call(st, sql);
      }
    },
    call(st, sql) {
      const t = this.t; const a = st.named; const p = st.pos;
      const tableArg = a.table || p[0];
      if (tableArg && String(tableArg).split('.').pop().toLowerCase() !== t.name) fail('The only table here is "' + t.name + '".');
      let r;
      switch (st.proc) {
        case 'rewrite_data_files': r = t.rewriteDataFiles(a.branch || 'main'); break;
        case 'rewrite_manifests': r = t.rewriteManifests('main'); break;
        case 'expire_snapshots': {
          let older = a.older_than != null ? a.older_than : p[1];
          if (typeof older === 'string') older = parseTs(older);
          const retain = a.retain_last != null ? +a.retain_last : (p[2] != null ? +p[2] : (older == null ? 1 : 1));
          r = t.expireSnapshots({ olderThan: older == null ? undefined : older, retainLast: retain });
          break;
        }
        case 'rollback_to_snapshot': r = t.rollbackTo(a.snapshot_id != null ? a.snapshot_id : p[1], true); break;
        case 'set_current_snapshot': r = t.rollbackTo(a.snapshot_id != null ? a.snapshot_id : a.ref != null ? a.ref : p[1], false); break;
        case 'rollback_to_timestamp': {
          const ts = typeof (a.timestamp || p[1]) === 'string' ? parseTs(a.timestamp || p[1]) : (a.timestamp || p[1]);
          const anc = t.ancestors(t.headOf('main')).find(s => s['timestamp-ms'] <= ts);
          if (!anc) fail('main has no snapshot from before that time.');
          r = t.rollbackTo(anc['snapshot-id'], true); break;
        }
        case 'fast_forward': r = t.fastForward(a.branch || p[1], a.to || p[2]); break;
        default: fail('Floe doesn\'t have a procedure called ' + st.proc + '. Try rewrite_data_files, rewrite_manifests, expire_snapshots, rollback_to_snapshot, set_current_snapshot, rollback_to_timestamp or fast_forward.');
      }
      return { kind: 'meta', sql, event: t.events[t.events.length - 1], result: r };
    },
    resolveAsOf(ref, asOf) {
      const t = this.t;
      if (!asOf) return t.headOf(ref.ref);
      if (asOf.kind === 'version') return t.findSnapshot(asOf.v);
      const ts = parseTs(asOf.v); if (ts == null) fail('"' + asOf.v + '" is not a timestamp. Use the form \'2026-11-20 10:00\'.');
      // Iceberg uses the snapshot log of main: latest snapshot at or before the time
      let best = null;
      t.snapshotLog.forEach(e => { if (e['timestamp-ms'] <= ts) best = e['snapshot-id']; });
      if (best == null) fail('The table had no data at ' + fmtTs(ts) + '. The first snapshot still on record is from ' + (t.snapshotLog[0] ? fmtTs(t.snapshotLog[0]['timestamp-ms']) : 'later') + '.');
      if (!t.snapshots[best]) fail('The snapshot from that time was expired.');
      return best;
    },
    metaRows(which) {
      const t = this.t; const head = t.headOf('main');
      const fileRow = (f) => [f.content, f.path.replace(t.location + '/', ''), 'PARQUET', f.specId, Object.keys(f.partition).length ? JSON.stringify(f.partition) : '{}', f.recordCount, f.bytes, f.seq];
      const fileCols = ['content', 'file_path', 'file_format', 'spec_id', 'partition', 'record_count', 'file_size_in_bytes', 'sequence_number'];
      switch (which) {
        case 'snapshots': return { cols: ['committed_at', 'snapshot_id', 'parent_id', 'operation', 'manifest_list', 'summary'], types: ['timestamp'], rows: t.snapOrder.map(id => t.snapshots[id]).filter(Boolean).map(s => [s['timestamp-ms'], s['snapshot-id'], s['parent-snapshot-id'] || null, s.summary.operation, s['manifest-list'].replace(t.location + '/', ''), '+' + s.summary['added-records'] + ' / -' + s.summary['deleted-records'] + ' rows, ' + s.summary['total-data-files'] + ' data files']) };
        case 'history': {
          const anc = new Set(head ? t.ancestors(head).map(s => s['snapshot-id']) : []);
          return { cols: ['made_current_at', 'snapshot_id', 'parent_id', 'is_current_ancestor'], types: ['timestamp'], rows: t.snapshotLog.map(e => { const s = t.snapshots[e['snapshot-id']]; return [e['timestamp-ms'], e['snapshot-id'], s ? s['parent-snapshot-id'] || null : null, anc.has(e['snapshot-id'])]; }) };
        }
        case 'files': case 'data_files': case 'delete_files': {
          if (!head) return { cols: fileCols, rows: [] };
          const { data, deletes } = t.liveFiles(head);
          const list = which === 'data_files' ? data : which === 'delete_files' ? deletes : data.concat(deletes);
          return { cols: fileCols, rows: list.map(fileRow) };
        }
        case 'all_data_files': {
          const seen = new Set(); const rows = [];
          Object.values(t.snapshots).forEach(s => t.liveFiles(s['snapshot-id']).data.forEach(f => { if (!seen.has(f.path)) { seen.add(f.path); rows.push(fileRow(f)); } }));
          return { cols: fileCols, rows };
        }
        case 'manifests': {
          if (!head) return { cols: [], rows: [] };
          return { cols: ['content', 'path', 'length', 'partition_spec_id', 'added_snapshot_id', 'added_files_count', 'existing_files_count', 'deleted_files_count'], rows: t.manifestsOf(t.snapshotById(head)).map(m => [m.content === 'data' ? 0 : 1, m.path.replace(t.location + '/', ''), m.bytes, m.specId, m.addedSnapshotId, m.counts.added, m.counts.existing, m.counts.deleted]) };
        }
        case 'refs': return { cols: ['name', 'type', 'snapshot_id'], rows: Object.keys(t.refs).filter(k => t.refs[k]['snapshot-id'] != null).map(k => [k, t.refs[k].type.toUpperCase(), t.refs[k]['snapshot-id']]) };
        case 'partitions': {
          if (!head) return { cols: [], rows: [] };
          const { data, deletes } = t.liveFiles(head); const g = {};
          data.forEach(f => { const k = f.specId + '|' + JSON.stringify(f.partition); const x = g[k] = g[k] || [JSON.stringify(f.partition), f.specId, 0, 0, 0, 0]; x[2] += f.recordCount; x[3]++; x[5] += f.bytes; });
          deletes.forEach(f => { const k = f.specId + '|' + JSON.stringify(f.partition); if (g[k]) g[k][4] += f.recordCount; });
          return { cols: ['partition', 'spec_id', 'record_count', 'file_count', 'position_delete_record_count', 'total_data_file_size_in_bytes'], rows: Object.values(g) };
        }
        case 'metadata_log_entries': return { cols: ['timestamp', 'file', 'latest_snapshot_id', 'latest_schema_id'], types: ['timestamp'], rows: Object.values(t.objects).filter(o => o.kind === 'metadata').sort((a, b) => a.version - b.version).map(o => [o.json['last-updated-ms'], o.path.replace(t.location + '/', ''), o.json['current-snapshot-id'] === -1 ? null : o.json['current-snapshot-id'], o.json['current-schema-id']]) };
      }
    },
    select(st, sql) {
      const t = this.t;
      const ref = t.resolveRef(st.table, false);
      let source, colTypes = {}, plan = null, schema, snapId = null, readInfo = null;
      if (ref.kind === 'meta') {
        if (st.asOf) fail('Time travel works on the table, not on metadata tables.');
        const m = this.metaRows(ref.which);
        const typesArr = m.types || [];
        m.cols.forEach((c, i) => { colTypes[c] = typesArr[i] || null; });
        source = m.rows.map(r => { const o = {}; m.cols.forEach((c, i) => { o[c] = r[i]; }); return o; });
        schema = { fields: m.cols.map(c => ({ name: c })) };
      } else {
        snapId = this.resolveAsOf(ref, st.asOf);
        if (snapId == null) { schema = t.schema(); source = []; }
        else {
          const snap = t.snapshotById(snapId);
          schema = st.asOf ? t.schema(snap['schema-id']) : t.schema();
          plan = t.planScan(snapId, schema, st.where);
          const dead = t.deletedPositions(plan.deleteFilesApplied);
          source = []; let read = 0, skippedByDeletes = 0;
          plan.files.filter(x => x.status === 'scan').forEach(x => x.file.rows.forEach((r, pos) => { read++; if (dead[x.file.path] && dead[x.file.path].has(pos)) { skippedByDeletes++; return; } source.push(t.project(schema, r)); }));
          readInfo = { read, skippedByDeletes };
        }
        schema.fields.forEach(f => { colTypes[f.name.toLowerCase()] = f.type; });
      }
      const hint = schema.fields.length ? 'Columns here: ' + schema.fields.map(f => f.name).join(', ') + '.' : '';
      source.forEach(r => Object.defineProperty(r, '__hint', { value: hint, enumerable: false }));
      let rows = st.where ? source.filter(r => evalExpr(st.where, r) === true) : source;
      if (!source.length && st.where) { const probe = {}; schema.fields.forEach(f => probe[f.name.toLowerCase()] = null); Object.defineProperty(probe, '__hint', { value: hint }); evalExpr(st.where, probe); }
      // expand select list
      const outCols = [];
      st.cols.forEach(c => {
        if (c.star) schema.fields.forEach(f => outCols.push({ e: { k: 'col', name: f.name }, name: f.name, type: colTypes[f.name.toLowerCase()] }));
        else {
          let type = null;
          if (c.e.k === 'col') type = colTypes[c.e.name.toLowerCase()];
          if (c.e.k === 'fn' && (c.e.fn === 'min' || c.e.fn === 'max') && c.e.args[0] && c.e.args[0].k === 'col') type = colTypes[c.e.args[0].name.toLowerCase()];
          outCols.push({ e: c.e, name: c.alias || exprText(c.e), type });
        }
      });
      const aggregate = st.group || outCols.some(c => hasAgg(c.e)) || (st.having && hasAgg(st.having));
      let out;
      if (aggregate) {
        const groups = new Map();
        const keyExprs = (st.group || []).map(g => { if (g.k === 'col') { const al = outCols.find(c => c.name.toLowerCase() === g.name.toLowerCase() && !(g.name.toLowerCase() in colTypes)); if (al) return al.e; } if (g.k === 'lit' && typeof g.v === 'number') return outCols[g.v - 1].e; return g; });
        rows.forEach(r => { const k = JSON.stringify(keyExprs.map(g => evalExpr(g, r))); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); });
        if (!keyExprs.length && !groups.size) groups.set('[]', []);
        out = [];
        groups.forEach(list => {
          const rep = list[0] || (() => { const o = {}; schema.fields.forEach(f => o[f.name.toLowerCase()] = null); return o; })();
          if (st.having && evalExpr(st.having, rep, list) !== true) return;
          const vals = outCols.map(c => evalExpr(c.e, rep, list));
          out.push({ vals, rep, list });
        });
      } else out = rows.map(r => ({ vals: outCols.map(c => evalExpr(c.e, r)), rep: r }));
      if (st.distinct) { const seen = new Set(); out = out.filter(o => { const k = JSON.stringify(o.vals); if (seen.has(k)) return false; seen.add(k); return true; }); }
      if (st.order) {
        const keyFor = (o, ob) => {
          if (ob.e.k === 'lit' && typeof ob.e.v === 'number') return o.vals[ob.e.v - 1];
          if (ob.e.k === 'col') { const i = outCols.findIndex(c => c.name.toLowerCase() === ob.e.name.toLowerCase()); if (i >= 0) return o.vals[i]; }
          const i = outCols.findIndex(c => exprText(c.e) === exprText(ob.e)); if (i >= 0) return o.vals[i];
          return evalExpr(ob.e, o.rep, o.list);
        };
        out.sort((a, b) => { for (const ob of st.order) { const c = cmp(keyFor(a, ob), keyFor(b, ob)); if (c) return ob.desc ? -c : c; } return 0; });
      }
      const total = out.length;
      if (st.limit != null) out = out.slice(0, st.limit);
      return { kind: 'rows', sql, columns: outCols.map(c => ({ name: c.name, type: c.type })), rows: out.map(o => o.vals), total, plan, snapshotId: snapId, schemaId: schema['schema-id'], readInfo, timeTravel: !!st.asOf, meta: ref.kind === 'meta' ? ref.which : null };
    },
  };

  /* ------------------------------------------------------------------ sample data */
  function sampleRows(t, n, opts) {
    opts = opts || {};
    const out = [];
    const from = opts.from || Date.UTC(2026, 8, 1), to = opts.to || Date.UTC(2026, 10, 30);
    for (let i = 0; i < n; i++) {
      const id = (t._nextOrderId = (t._nextOrderId || 10000) + 1);
      const c = opts.customer || SAMPLE_CUSTOMERS[Math.floor(t.rand() * SAMPLE_CUSTOMERS.length)];
      const ts = from + Math.floor(t.rand() * (to - from) / 60000) * 60000;
      const amt = Math.round((18 + t.rand() * t.rand() * 880) * 100) / 100;
      out.push({ order_id: id, customer: c, region: opts.region || SAMPLE_REGIONS[Math.floor(t.rand() * SAMPLE_REGIONS.length)], amount: amt, order_ts: ts });
    }
    return out;
  }
  function rowsToValuesSql(t, rows) {
    const s = t.schema(); const cols = s.fields.filter(f => rows.some(r => r[f.name.toLowerCase()] !== undefined));
    const lit = (v, f) => v == null ? 'NULL' : f.type === 'timestamp' ? "TIMESTAMP '" + fmtTs(v) + "'" : f.type === 'string' ? "'" + String(v).replace(/'/g, "''") + "'" : String(v);
    return 'INSERT INTO orders (' + cols.map(f => f.name).join(', ') + ') VALUES\n' + rows.map(r => '  (' + cols.map(f => lit(r[f.name.toLowerCase()], f)).join(', ') + ')').join(',\n') + ';';
  }
  function buildSample() {
    const t = new Table({ seed: 20261203, clock: Date.UTC(2026, 10, 3, 9, 12) });
    t.create([
      { name: 'order_id', type: 'long', required: true },
      { name: 'customer', type: 'string' },
      { name: 'region', type: 'string' },
      { name: 'amount', type: 'double' },
      { name: 'order_ts', type: 'timestamp' },
    ], [{ kind: 'month', col: 'order_ts' }]);
    t.tick(60 * 5);
    t.insertRows('main', sampleRows(t, 96, { from: Date.UTC(2026, 8, 1), to: Date.UTC(2026, 9, 31, 23) }));
    t.clock = Date.UTC(2026, 10, 10, 8, 40);
    t.insertRows('main', sampleRows(t, 52, { from: Date.UTC(2026, 9, 15), to: Date.UTC(2026, 10, 9, 23) }).concat(sampleRows(t, 4, { customer: 'Test Account', from: Date.UTC(2026, 10, 1), to: Date.UTC(2026, 10, 9) })));
    t.clock = Date.UTC(2026, 10, 17, 8, 35);
    t.insertRows('main', sampleRows(t, 14, { from: Date.UTC(2026, 10, 10), to: Date.UTC(2026, 10, 16, 23) }));
    t.clock = Date.UTC(2026, 10, 24, 8, 32);
    t.insertRows('main', sampleRows(t, 11, { from: Date.UTC(2026, 10, 17), to: Date.UTC(2026, 10, 23, 23) }));
    t.clock = Date.UTC(2026, 10, 25, 16, 5);
    const e = new Engine(t);
    e.run("DELETE FROM orders WHERE customer = 'Test Account'");
    t.clock = Date.UTC(2026, 11, 1, 8, 30);
    t.insertRows('main', sampleRows(t, 9, { from: Date.UTC(2026, 10, 24), to: Date.UTC(2026, 10, 30, 23) }));
    t.clock = Date.UTC(2026, 11, 1, 10, 0);
    // mark the starting point; the UI shows events after this
    t.events.forEach(ev => ev.seed = true);
    return t;
  }

  /* ------------------------------------------------------------------ save / load */
  function serialize(t) {
    return JSON.stringify(t, (k, v) => v instanceof Set ? Array.from(v) : v);
  }
  function deserialize(s) {
    const o = JSON.parse(s);
    const t = Object.create(Table.prototype);
    Object.assign(t, o);
    return t;
  }

  const api = { Table, Engine, FloeError, buildSample, sampleRows, rowsToValuesSql, fmtTs, parseTs, fmtBytes, serialize, deserialize, splitStatements, transformLabel, exprText, Parser };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Floe = api;
})(typeof window !== 'undefined' ? window : globalThis);
