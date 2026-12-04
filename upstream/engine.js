/* Upstream lineage engine
 * Parses a set of SQL models (plain SQL or dbt-style with ref()/source())
 * and works out column-level lineage: for every output column, which
 * upstream columns feed it and how (direct, renamed, derived, masked,
 * aggregated, window, constant). It also propagates PII tags downstream.
 * No dependencies. Runs in the browser and in Node (for tests).
 */
(function (root) {
  'use strict';

  /* ---------------- tokenizer ---------------- */

  function preprocess(sql) {
    var refs = [];
    var s = String(sql || '');
    s = s.replace(/\{#[\s\S]*?#\}/g, ' ');
    s = s.replace(/\{%[\s\S]*?%\}/g, ' ');
    s = s.replace(/\{\{([\s\S]*?)\}\}/g, function (m, inner) {
      var t = inner.trim();
      var r = t.match(/^ref\s*\(\s*(?:['"][^'"]*['"]\s*,\s*)?['"]([^'"]+)['"]\s*(?:,[^)]*)?\)$/i);
      if (r) { refs.push(r[1]); return ' ' + r[1] + ' '; }
      var so = t.match(/^source\s*\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)$/i);
      if (so) return ' ' + so[1] + '.' + so[2] + ' ';
      if (/^config\s*\(/i.test(t)) return ' ';
      if (/^this$/i.test(t)) return ' this ';
      return " 'jinja' ";
    });
    return s;
  }

  function tokenize(sql) {
    var s = preprocess(sql), toks = [], i = 0, n = s.length;
    function push(t, v, raw) { raw = raw === undefined ? v : raw; toks.push({ t: t, v: v, raw: raw, s: i, e: i + raw.length }); }
    while (i < n) {
      var c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '-' && s[i + 1] === '-') { while (i < n && s[i] !== '\n') i++; continue; }
      if (c === '/' && s[i + 1] === '*') { var e = s.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (c === "'") {
        var j = i + 1, buf = '';
        while (j < n) {
          if (s[j] === "'" && s[j + 1] === "'") { buf += "'"; j += 2; continue; }
          if (s[j] === "'") break;
          buf += s[j++];
        }
        push('str', buf, s.slice(i, j + 1)); i = j + 1; continue;
      }
      if (c === '"' || c === '`' || c === '[') {
        var close = c === '[' ? ']' : c, k = s.indexOf(close, i + 1);
        if (k < 0) k = n;
        push('id', s.slice(i + 1, k).toLowerCase(), s.slice(i, k + 1)); toks[toks.length - 1].quoted = true;
        i = k + 1; continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[i + 1] || ''))) {
        var m = s.slice(i).match(/^(\d+\.?\d*(e[+-]?\d+)?|\.\d+)/i);
        push('num', m[0]); i += m[0].length; continue;
      }
      if (/[A-Za-z_$@]/.test(c)) {
        var w = s.slice(i).match(/^[A-Za-z_$@][A-Za-z0-9_$@]*/)[0];
        push('id', w.toLowerCase(), w); i += w.length; continue;
      }
      var two = s.substr(i, 2);
      if (['::', '<=', '>=', '<>', '!=', '||', '=>', '->'].indexOf(two) >= 0) { push('op', two); i += 2; continue; }
      push('op', c); i++;
    }
    return toks;
  }

  /* ---------------- vocabulary ---------------- */

  function set(words) { var o = Object.create(null); words.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; }

  var EXPR_KW = set('case when then else end and or not null is in like ilike rlike regexp similar between true false distinct ' +
    'interval asc desc nulls first last over partition by order rows range groups unbounded preceding following current row ' +
    'current_date current_timestamp current_time localtimestamp localtime sysdate getdate exists any all some filter within group ' +
    'at time zone escape collate respect ignore sysdatetime unknown');
  var CLAUSE = set('from where group having qualify window order limit offset fetch union intersect except minus');
  var JOINWORD = set('join inner left right full cross natural outer lateral');
  var ALIAS_STOP = set('on using where group having qualify window order limit offset fetch union intersect except minus ' +
    'join inner left right full cross natural outer lateral as select from with pivot unpivot sample tablesample');
  var AGG = set('sum count avg min max count_if countif listagg string_agg array_agg group_concat median mode stddev stddev_pop ' +
    'stddev_samp variance var_pop var_samp approx_count_distinct approx_distinct any_value bool_and bool_or every ' +
    'percentile_cont percentile_disc approx_percentile corr covar_pop covar_samp object_agg array_unique_agg sum_if avg_if hll ' +
    'max_by min_by arbitrary first_value_agg');
  var WINDOW_ONLY = set('row_number rank dense_rank ntile lag lead first_value last_value nth_value percent_rank cume_dist ratio_to_report');
  var PRESERVE = set('min max any_value listagg string_agg array_agg group_concat mode max_by min_by arbitrary first_value last_value nth_value lag lead object_agg array_unique_agg');
  var HASH = set('md5 md5_hex md5_binary sha1 sha1_hex sha2 sha2_hex sha256 sha512 hash hash_md5 farm_fingerprint ' +
    'fingerprint crc32 to_hex encrypt aes_encrypt mask anonymize redact ' +
    // truncation also masks: right(card_number, 4), left(zip_code, 3), substr(email, 1, 1)
    'right left substr substring');
  var DATEPART_FN = set('dateadd datediff date_part datepart timestampadd timestampdiff date_trunc time_slice last_day datetrunc');

  var RANK = { constant: 0, direct: 1, renamed: 2, derived: 3, masked: 4, window: 5, aggregated: 6 };

  /* ---------------- parser ---------------- */

  function ParseError(msg, tok) { this.message = msg + (tok ? ' (near "' + tok.raw + '")' : ''); }

  function Parser(toks) { this.toks = toks; this.i = 0; }
  Parser.prototype = {
    peek: function (o) { return this.toks[this.i + (o || 0)]; },
    next: function () { return this.toks[this.i++]; },
    isKw: function (w, o) { var t = this.peek(o); return !!t && t.t === 'id' && !t.quoted && t.v === w; },
    isOp: function (v, o) { var t = this.peek(o); return !!t && t.t === 'op' && t.v === v; },
    eat: function (w) { if (this.isKw(w)) { this.i++; return true; } return false; },
    eatOp: function (v) { if (this.isOp(v)) { this.i++; return true; } return false; },
    expectOp: function (v) { if (!this.eatOp(v)) throw new ParseError('Expected "' + v + '"', this.peek()); },
    expectKw: function (w) { if (!this.eat(w)) throw new ParseError('Expected ' + w.toUpperCase(), this.peek()); },
    end: function () { return this.i >= this.toks.length; },

    parseStatement: function () {
      while (this.eatOp(';')) { /* leading */ }
      var q = this.parseQuery();
      while (this.eatOp(';')) { /* trailing */ }
      if (!this.end()) throw new ParseError('Unexpected text after the query', this.peek());
      return q;
    },

    parseQuery: function () {
      var ctes = [];
      if (this.eat('with')) {
        this.eat('recursive');
        do {
          var nt = this.next();
          if (!nt || nt.t !== 'id') throw new ParseError('Expected a CTE name', nt);
          var cols = null;
          if (this.isOp('(') && !(this.peek(1) && this.peek(1).t === 'id' && this.peek(1).v === 'select')) {
            this.next(); cols = [];
            while (!this.isOp(')')) { var ct = this.next(); if (!ct) throw new ParseError('Unclosed column list'); if (ct.t === 'id') cols.push(ct.v); }
            this.next();
          }
          this.expectKw('as');
          this.eat('materialized'); this.eat('not'); this.eat('materialized');
          this.expectOp('(');
          var q = this.parseQuery();
          this.expectOp(')');
          ctes.push({ name: nt.v, cols: cols, query: q });
        } while (this.eatOp(','));
      }
      var body = this.parseSetExpr();
      return { ctes: ctes, body: body };
    },

    parseSetExpr: function () {
      var branches = [this.parseSelectOrParen()];
      for (;;) {
        if (this.isKw('union') || this.isKw('intersect') || this.isKw('except') || this.isKw('minus')) {
          this.next();
          this.eat('all') || this.eat('distinct');
          if (this.eat('by')) this.eat('name');
          branches.push(this.parseSelectOrParen());
        } else break;
      }
      // trailing ORDER BY / LIMIT that applies to the whole set
      this.skipClauseTail();
      return branches.length === 1 ? branches[0] : { kind: 'set', branches: branches };
    },

    skipClauseTail: function () {
      for (;;) {
        if (this.isKw('order') || this.isKw('limit') || this.isKw('offset') || this.isKw('fetch')) {
          this.next(); this.collectUntilClause(true);
        } else break;
      }
    },

    parseSelectOrParen: function () {
      if (this.isOp('(')) {
        this.next();
        var q = this.parseQuery();
        this.expectOp(')');
        return { kind: 'subquery', query: q };
      }
      return this.parseSelect();
    },

    parseSelect: function () {
      var start = this.peek();
      if (!this.eat('select')) throw new ParseError('Expected SELECT', start);
      this.eat('distinct') || this.eat('all');
      if (this.eat('top')) this.next();
      var items = [];
      do { items.push(this.parseSelectItem()); } while (this.eatOp(','));
      var sel = { kind: 'select', items: items, from: [], filters: [] };
      if (this.eat('from')) sel.from = this.parseFrom(sel.filters);
      for (;;) {
        if (this.eat('where')) sel.filters.push({ where: 'WHERE', toks: this.collectUntilClause() });
        else if (this.isKw('group') && this.isKw('by', 1)) { this.i += 2; sel.groupBy = this.collectUntilClause(); sel.filters.push({ where: 'GROUP BY', toks: sel.groupBy }); }
        else if (this.eat('having')) sel.filters.push({ where: 'HAVING', toks: this.collectUntilClause() });
        else if (this.eat('qualify')) sel.filters.push({ where: 'QUALIFY', toks: this.collectUntilClause() });
        else if (this.eat('window')) this.collectUntilClause();
        else if (this.isKw('order') && this.isKw('by', 1)) { this.i += 2; this.collectUntilClause(); }
        else if (this.eat('limit') || this.eat('offset') || this.eat('fetch')) this.collectUntilClause();
        else break;
      }
      return sel;
    },

    /* Collect tokens at depth 0 until a clause keyword, ')', ';', set-op or end. */
    collectUntilClause: function () {
      var out = [], depth = 0;
      while (!this.end()) {
        var t = this.peek();
        if (t.t === 'op' && t.v === '(') depth++;
        if (t.t === 'op' && t.v === ')') { if (depth === 0) break; depth--; }
        if (depth === 0) {
          if (t.t === 'op' && t.v === ';') break;
          if (t.t === 'id' && !t.quoted && CLAUSE[t.v]) {
            if ((t.v === 'group' || t.v === 'order') && !this.isKw('by', 1)) { /* column named group? */ }
            else break;
          }
        }
        out.push(this.next());
      }
      return out;
    },

    parseSelectItem: function () {
      var toks = [], depth = 0;
      while (!this.end()) {
        var t = this.peek();
        if (t.t === 'op' && t.v === '(') depth++;
        if (t.t === 'op' && t.v === ')') { if (depth === 0) break; depth--; }
        if (depth === 0) {
          if (t.t === 'op' && (t.v === ',' || t.v === ';')) break;
          if (t.t === 'id' && !t.quoted && CLAUSE[t.v]) {
            var prevT = toks[toks.length - 1];
            if ((t.v === 'group' || t.v === 'order') && !this.isKw('by', 1)) { /* treat as identifier */ }
            else if (t.v === 'except' && prevT && prevT.v === '*') { /* BigQuery SELECT * EXCEPT (...) */ }
            else break;
          }
        }
        out(toks, this.next());
      }
      if (!toks.length) throw new ParseError('Empty column in SELECT list', this.peek());
      return makeItem(toks);
      function out(a, x) { a.push(x); }
    },

    parseFrom: function (filters) {
      var items = [this.parseTableRef()];
      for (;;) {
        if (this.eatOp(',')) { items.push(this.parseTableRef()); continue; }
        if (this.isJoinStart()) {
          var kind = [];
          while (!this.isKw('join')) { kind.push(this.next().v); if (this.end()) throw new ParseError('Expected JOIN'); }
          this.next();
          var ref = this.parseTableRef();
          ref.join = (kind.join(' ') || 'inner').toUpperCase();
          if (this.eat('on')) filters.push({ where: 'JOIN ON', toks: this.collectJoinCond() });
          else if (this.eat('using')) {
            this.expectOp('(');
            var cols = [];
            while (!this.isOp(')')) { var ut = this.next(); if (!ut) throw new ParseError('Unclosed USING'); if (ut.t === 'id') cols.push(ut.v); }
            this.next();
            ref.using = cols;
            filters.push({ where: 'JOIN USING', using: cols });
          }
          items.push(ref);
          continue;
        }
        break;
      }
      return items;
    },

    isJoinStart: function () {
      if (this.isKw('join')) return true;
      var t = this.peek();
      if (!t || t.t !== 'id' || t.quoted || !JOINWORD[t.v]) return false;
      if (this.isOp('(', 1)) return false;
      for (var k = 0; k < 4; k++) { if (this.isKw('join', k)) return true; var x = this.peek(k); if (!x || x.t !== 'id' || !JOINWORD[x.v]) return false; }
      return false;
    },

    collectJoinCond: function () {
      var out = [], depth = 0;
      while (!this.end()) {
        var t = this.peek();
        if (t.t === 'op' && t.v === '(') depth++;
        if (t.t === 'op' && t.v === ')') { if (depth === 0) break; depth--; }
        if (depth === 0) {
          if (t.t === 'op' && (t.v === ',' || t.v === ';')) break;
          if (t.t === 'id' && !t.quoted && CLAUSE[t.v] && !((t.v === 'group' || t.v === 'order') && !this.isKw('by', 1))) break;
          if (this.isJoinStart()) break;
        }
        out.push(this.next());
      }
      return out;
    },

    parseTableRef: function () {
      var ref;
      this.eat('lateral');
      if (this.isOp('(')) {
        this.next();
        if (this.isKw('select') || this.isKw('with') || this.isOp('(')) {
          var q = this.parseQuery();
          this.expectOp(')');
          ref = { kind: 'subquery', query: q };
        } else {
          // parenthesised join list: (a join b on ...)
          var inner = this.parseFrom([]);
          this.expectOp(')');
          ref = { kind: 'group', items: inner };
        }
      } else {
        var t = this.next();
        if (!t || t.t !== 'id') throw new ParseError('Expected a table name', t);
        var parts = [t.v];
        while (this.isOp('.') && this.peek(1) && this.peek(1).t === 'id') { this.next(); parts.push(this.next().v); }
        if (this.isOp('(')) { // table function e.g. flatten(input => x)
          var depth = 0;
          do { var x = this.next(); if (x.v === '(') depth++; if (x.v === ')') depth--; } while (depth > 0 && !this.end());
          ref = { kind: 'func', name: parts.join('.') };
        } else {
          ref = { kind: 'table', name: parts.join('.'), parts: parts };
        }
      }
      if (this.eat('as')) { var a = this.next(); if (!a || a.t !== 'id') throw new ParseError('Expected an alias', a); ref.alias = a.v; }
      else {
        var p = this.peek();
        if (p && p.t === 'id' && (p.quoted || !ALIAS_STOP[p.v])) { ref.alias = this.next().v; }
      }
      if (ref.alias && this.isOp('(') && ref.kind !== 'table') { // alias column list
        this.next(); while (!this.isOp(')') && !this.end()) this.next(); this.next();
      }
      return ref;
    }
  };

  function makeItem(toks) {
    // star forms
    var exclude = [];
    var starIdx = -1;
    if (toks[0].t === 'op' && toks[0].v === '*') starIdx = 0;
    else if (toks.length >= 3 && toks[0].t === 'id' && toks[1].v === '.' && toks[2].v === '*') starIdx = 2;
    if (starIdx >= 0) {
      var rest = toks.slice(starIdx + 1);
      if (rest.length && rest[0].t === 'id' && (rest[0].v === 'exclude' || rest[0].v === 'except')) {
        rest.slice(1).forEach(function (t) { if (t.t === 'id') exclude.push(t.v); });
        rest = [];
      }
      if (!rest.length) return { star: true, qualifier: starIdx === 2 ? toks[0].v : null, exclude: exclude, text: tokText(toks), span: [toks[0].s, toks[toks.length - 1].e] };
    }
    var alias = null, expr = toks;
    var L = toks.length;
    if (L >= 3 && toks[L - 2].t === 'id' && toks[L - 2].v === 'as' && !toks[L - 2].quoted && toks[L - 1].t === 'id') {
      alias = toks[L - 1].v; expr = toks.slice(0, L - 2);
    } else if (L >= 2 && toks[L - 1].t === 'id' && (toks[L - 1].quoted || !EXPR_KW[toks[L - 1].v])) {
      var prev = toks[L - 2];
      var prevIsValueEnd = prev.t === 'id' || prev.t === 'num' || prev.t === 'str' || (prev.t === 'op' && prev.v === ')');
      if (prevIsValueEnd && !(prev.t === 'id' && !prev.quoted && EXPR_KW[prev.v] && prev.v !== 'end')) {
        alias = toks[L - 1].v; expr = toks.slice(0, L - 1);
      } else if (prev.t === 'id' && prev.v === 'end') {
        alias = toks[L - 1].v; expr = toks.slice(0, L - 1);
      }
    }
    return { star: false, alias: alias, expr: expr, text: tokText(expr), span: [toks[0].s, toks[toks.length - 1].e] };
  }

  function tokText(toks) {
    var s = '';
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i], p = toks[i - 1];
      var raw = t.raw;
      var noSpace = !p || (t.t === 'op' && (t.v === '.' || t.v === ',' || t.v === ')' || t.v === '::')) ||
        (p.t === 'op' && (p.v === '.' || p.v === '(' || p.v === '::')) ||
        (t.t === 'op' && t.v === '(' && p.t === 'id' && !EXPR_KW[p.v]);
      s += (noSpace ? '' : ' ') + raw;
    }
    return s;
  }

  /* ---------------- expression analysis ---------------- */

  function analyzeExpr(toks) {
    var refs = [], funcs = [], agg = false, win = false;
    var skipTypeDepth = -1, depth = 0, skipNext = 0;
    var parenFn = []; // stack: function name for each open paren
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.t === 'op') {
        if (t.v === '(') { parenFn.push(toks[i - 1] && toks[i - 1].t === 'id' ? toks[i - 1].v : null); depth++; }
        else if (t.v === ')') { parenFn.pop(); depth--; if (skipTypeDepth >= depth) skipTypeDepth = -1; }
        else if (t.v === '::') { // ::type or ::type(10,2)
          i++;
          if (toks[i + 1] && toks[i + 1].v === '(') { var d = 0; do { i++; if (toks[i].v === '(') d++; if (toks[i].v === ')') d--; } while (d > 0 && i < toks.length - 1); }
        }
        continue;
      }
      if (t.t !== 'id') continue;
      if (skipNext > 0) { skipNext--; continue; }
      if (skipTypeDepth >= 0) continue;
      var next = toks[i + 1];
      if (!t.quoted && t.v === 'as') { skipTypeDepth = depth - 1; continue; } // CAST(x AS type)
      if (!t.quoted && t.v === 'interval') { if (next && next.t === 'str') { i++; if (toks[i + 1] && toks[i + 1].t === 'id' && !EXPR_KW[toks[i + 1].v]) i++; } else skipNext = 2; continue; }
      if (!t.quoted && (t.v === 'date' || t.v === 'timestamp' || t.v === 'time' || t.v === 'timestamp_ntz' || t.v === 'timestamp_tz') && next && next.t === 'str') { i++; continue; }
      if (next && next.t === 'op' && next.v === '(') { // function call
        funcs.push(t.v);
        if (AGG[t.v]) agg = true;
        if (WINDOW_ONLY[t.v]) win = true;
        if (t.v === 'extract') { // EXTRACT(year FROM col)
          if (toks[i + 2] && toks[i + 2].t === 'id') { i += 2; }
          if (toks[i + 1] && toks[i + 1].t === 'id' && toks[i + 1].v === 'from') i++;
        } else if (DATEPART_FN[t.v] && toks[i + 2] && toks[i + 2].t === 'id' && toks[i + 3] && toks[i + 3].v === ',') {
          i += 2; // skip the unquoted date part
        }
        continue;
      }
      if (next && next.t === 'op' && next.v === '=>') { i++; continue; } // named arg
      if (!t.quoted && t.v === 'over') { win = true; continue; }
      if (!t.quoted && EXPR_KW[t.v]) continue;
      // identifier chain
      var parts = [t.v], j = i;
      while (toks[j + 1] && toks[j + 1].v === '.' && toks[j + 2] && toks[j + 2].t === 'id') { parts.push(toks[j + 2].v); j += 2; }
      if (toks[j + 1] && toks[j + 1].v === '.' && toks[j + 2] && toks[j + 2].v === '*') { i = j + 2; continue; }
      if (toks[j + 1] && toks[j + 1].v === '(') { funcs.push(parts.join('.')); i = j; continue; } // schema.func(
      i = j;
      // Snowflake JSON path a:b.c -> ref a
      if (toks[i + 1] && toks[i + 1].v === ':' ) { var k = i + 1; while (toks[k] && (toks[k].v === ':' || toks[k].v === '.' || toks[k].t === 'id')) k++; i = k - 1; }
      refs.push(parts.length === 1 ? { q: null, col: parts[0] } : { q: parts[parts.length - 2], col: parts[parts.length - 1] });
    }
    var hashed = funcs.some(function (f) { return HASH[f]; });
    var reducing = funcs.some(function (f) { return AGG[f] && !PRESERVE[f]; });
    var onlyRef = refs.length === 1 && funcs.length === 0 && toks.every(function (x) { return x.t === 'id' || (x.t === 'op' && x.v === '.'); });
    return { refs: refs, funcs: funcs, agg: agg, win: win, hashed: hashed, reducing: reducing, onlyRef: onlyRef };
  }

  /* ---------------- resolution ---------------- */

  function tableRefsOf(q, out, cteNames) {
    out = out || []; cteNames = cteNames || {};
    var local = Object.assign(Object.create(null), cteNames);
    q.ctes.forEach(function (c) { tableRefsOf(c.query, out, local); local[c.name] = 1; });
    walkBody(q.body);
    function walkBody(b) {
      if (b.kind === 'set') return b.branches.forEach(walkBody);
      if (b.kind === 'subquery') return tableRefsOf(b.query, out, local);
      walkFrom(b.from);
      b.items.forEach(function (it) { if (!it.star) scanSub(it.expr); });
      (b.filters || []).forEach(function (f) { if (f.toks) scanSub(f.toks); });
    }
    function walkFrom(items) {
      items.forEach(function (r) {
        if (r.kind === 'table' && !(r.parts.length === 1 && local[r.name])) out.push(r.name);
        else if (r.kind === 'subquery') tableRefsOf(r.query, out, local);
        else if (r.kind === 'group') walkFrom(r.items);
      });
    }
    function scanSub(toks) { // subqueries inside expressions: (select ... from x)
      for (var i = 0; i < toks.length; i++) {
        if (toks[i].v === '(' && toks[i + 1] && toks[i + 1].v === 'select') {
          var d = 0, j = i, inner = [];
          do { if (toks[j].v === '(') d++; if (toks[j].v === ')') d--; if (j > i && d > 0) inner.push(toks[j]); j++; } while (d > 0 && j < toks.length);
          try { tableRefsOf(new Parser(inner).parseQuery(), out, local); } catch (e) { /* ignore */ }
          i = j - 1;
        }
      }
    }
    return out;
  }

  function maxT(a, b) { return RANK[a] >= RANK[b] ? a : b; }

  function Resolver(catalog, modelName, warn) {
    this.catalog = catalog; this.model = modelName; this.warn = warn; this.filters = {};
  }
  Resolver.prototype = {
    // relation: {name, cols: [{name, deps:{nodeId:1}, transform, via:[]}], external:bool, lookup}
    baseRelation: function (name) {
      var cat = this.catalog, hit = cat.resolve(name);
      var key = hit.model && cat.models[hit.model] ? hit.model : null;
      if (key) {
        var m = cat.models[key];
        return { name: key, external: true, known: !!m.columns, model: key,
          cols: (m.columns || []).map(function (c) { var d = {}; d[key + '.' + c.name] = 1; return { name: c.name, deps: d, transform: 'direct', via: [] }; }) };
      }
      var src = hit.source ? cat.sources[hit.source] : null;
      if (!src) src = cat.addInferredSource(name);
      var rel = { name: src.name, external: true, known: src.declared, source: src.name,
        cols: src.columns.map(function (c) { var d = {}; d[src.name + '.' + c] = 1; return { name: c, deps: d, transform: 'direct', via: [] }; }) };
      return rel;
    },

    findCol: function (rel, col) {
      for (var i = 0; i < rel.cols.length; i++) if (rel.cols[i].name === col) return rel.cols[i];
      return null;
    },

    colFromRel: function (rel, col) {
      var c = this.findCol(rel, col);
      if (c) return c;
      if (rel.source) { // inferred or partially declared source: learn the column
        var src = this.catalog.sources[rel.source];
        if (!src.declared && src.columns.indexOf(col) < 0) src.columns.push(col);
        if (src.declared) this.warn('Column "' + col + '" is not listed for source ' + rel.source + '. Add it to the sources list.');
        var d = {}; d[rel.source + '.' + col] = 1;
        c = { name: col, deps: d, transform: 'direct', via: [] };
        rel.cols.push(c);
        return c;
      }
      if (rel.model) {
        this.warn('Model ' + rel.model + ' has no column "' + col + '".');
        var dm = {}; dm[rel.model + '.' + col] = 1;
        return { name: col, deps: dm, transform: 'direct', via: [], missing: true };
      }
      return null;
    },

    resolveRef: function (scope, ref, selectSoFar) {
      var self = this;
      if (ref.q) {
        var fi = scope.items.filter(function (f) { return f.alias === ref.q; })[0] ||
          scope.items.filter(function (f) { return !f.aliasOnly && f.tail === ref.q; })[0];
        if (!fi) {
          if (scope.parent) return this.resolveRef(scope.parent, ref, null);
          this.warn('Unknown table or alias "' + ref.q + '" for column ' + ref.q + '.' + ref.col + '.');
          return null;
        }
        return this.colFromRel(fi.rel, ref.col);
      }
      var hits = scope.items.filter(function (f) { return self.findCol(f.rel, ref.col); });
      if (hits.length === 1) return this.findCol(hits[0].rel, ref.col);
      if (hits.length > 1) {
        // USING / NATURAL joins make the shared column unambiguous: take the first
        if (!scope.using || scope.using.indexOf(ref.col) < 0) this.warn('Column "' + ref.col + '" exists in more than one table here (' + hits.map(function (h) { return h.alias || h.tail; }).join(', ') + '). Qualify it with a table alias.');
        var d = {}, t = 'direct';
        hits.forEach(function (h) { var c = self.findCol(h.rel, ref.col); Object.keys(c.deps).forEach(function (k) { d[k] = 1; }); t = maxT(t, c.transform); });
        return { name: ref.col, deps: d, transform: t, reduced: hits.every(function (h) { return self.findCol(h.rel, ref.col).reduced; }), via: [] };
      }
      if (selectSoFar) { // lateral column alias (Snowflake, BigQuery, Redshift allow this)
        for (var i = selectSoFar.length - 1; i >= 0; i--) if (selectSoFar[i].name === ref.col) return selectSoFar[i];
      }
      var open = scope.items.filter(function (f) { return f.rel.source && !f.rel.known; });
      if (scope.items.length === 1 && (scope.items[0].rel.source || scope.items[0].rel.model)) return this.colFromRel(scope.items[0].rel, ref.col);
      if (open.length === 1) return this.colFromRel(open[0].rel, ref.col);
      if (scope.parent) return this.resolveRef(scope.parent, ref, null);
      if (!scope.items.length) return null;
      this.warn('Could not tell which table column "' + ref.col + '" comes from.');
      return null;
    },

    evalQuery: function (q, ctes, parentScope) {
      var self = this;
      var local = Object.assign(Object.create(null), ctes || {});
      q.ctes.forEach(function (c) {
        var rel = self.evalBody(c.query.ctes.length ? { ctes: c.query.ctes, body: c.query.body } : c.query, local, parentScope, true);
        rel = { name: c.name, cte: true, known: true, cols: rel.cols.map(function (col, i) {
          return { name: c.cols && c.cols[i] ? c.cols[i] : col.name, deps: col.deps, transform: col.transform, reduced: col.reduced, via: col.via.concat([c.name]), expr: col.expr, spans: col.spans || [], def: col.def, defSpan: col.defSpan };
        }) };
        local[c.name] = rel;
      });
      return this.evalSet(q.body, local, parentScope);
    },

    evalBody: function (q, ctes, parentScope) { return this.evalQuery(q, ctes, parentScope); },

    evalSet: function (b, ctes, parentScope) {
      var self = this;
      if (b.kind === 'subquery') return this.evalQuery(b.query, ctes, parentScope);
      if (b.kind === 'set') {
        var rels = b.branches.map(function (br) { return self.evalSet(br, ctes, parentScope); });
        var first = rels[0];
        return { cols: first.cols.map(function (c, i) {
          var d = {}, t = c.transform, via = c.via.slice(), red = true;
          var sp = [];
          rels.forEach(function (r) { var rc = r.cols[i]; if (!rc) return; Object.keys(rc.deps).forEach(function (k) { d[k] = 1; }); t = maxT(t, rc.transform); if (!rc.reduced) red = false; sp = sp.concat(rc.spans || []); });
          return { name: c.name, deps: d, transform: t, reduced: red, via: via, expr: c.expr, union: rels.length, spans: sp, def: c.def, defSpan: c.defSpan };
        }) };
      }
      return this.evalSelect(b, ctes, parentScope);
    },

    buildScope: function (fromItems, ctes, parentScope) {
      var self = this, scope = { items: [], parent: parentScope || null, using: [] };
      (function add(list) {
        list.forEach(function (r) {
          var rel, tail;
          if (r.kind === 'table') {
            tail = r.parts[r.parts.length - 1];
            rel = (r.parts.length === 1 && ctes[r.name]) ? ctes[r.name] : self.baseRelation(r.name);
          } else if (r.kind === 'subquery') {
            rel = self.evalQuery(r.query, ctes, parentScope); tail = r.alias;
          } else if (r.kind === 'group') { add(r.items); return; }
          else { rel = { name: r.name, cols: [], known: true }; tail = r.alias || r.name; }
          if (r.using) scope.using = scope.using.concat(r.using);
          scope.items.push({ alias: r.alias || null, tail: tail, rel: rel, join: r.join });
        });
      })(fromItems);
      return scope;
    },

    evalSelect: function (sel, ctes, parentScope) {
      var self = this;
      var scope = this.buildScope(sel.from, ctes, parentScope);
      var out = [];
      sel.items.forEach(function (it) {
        if (it.star) {
          var srcs = it.qualifier ? scope.items.filter(function (f) { return f.alias === it.qualifier || f.tail === it.qualifier; }) : scope.items;
          if (!srcs.length) { self.warn('SELECT ' + it.text + ' refers to an unknown table.'); return; }
          srcs.forEach(function (f) {
            if (!f.rel.known && !f.rel.cols.length) self.warn('Can’t expand ' + it.text + ' from ' + (f.rel.name || f.tail) + ' because its columns aren’t known. List them in Sources.');
            f.rel.cols.forEach(function (c) {
              if (it.exclude.indexOf(c.name) >= 0) return;
              if (!it.qualifier && scope.using.indexOf(c.name) >= 0 && out.some(function (o) { return o.name === c.name; })) return;
              out.push({ name: c.name, deps: c.deps, transform: c.transform, reduced: c.reduced, via: c.via, expr: (f.alias || f.tail) + '.' + c.name, viaStar: true, spans: [it.span].concat(c.spans || []), def: c.def, defSpan: c.defSpan || it.span });
            });
          });
          return;
        }
        var a = analyzeExpr(it.expr);
        var deps = {}, inner = 'constant', any = false, allReduced = true, spans = [it.span];
        a.refs.forEach(function (r) {
          var c = self.resolveRef(scope, r, out);
          if (!c) return;
          any = true;
          Object.keys(c.deps).forEach(function (k) { deps[k] = 1; });
          inner = maxT(inner, c.transform);
          if (!c.reduced) allReduced = false;
          (c.spans || []).forEach(function (sp) { if (spans.indexOf(sp) < 0) spans.push(sp); });
        });
        var name = it.alias || defaultName(it.expr, out.length);
        var t;
        if (a.agg) t = 'aggregated';
        else if (!a.refs.length) t = 'constant';
        else if (a.win) t = 'window';
        else if (a.hashed) t = 'masked';
        else if (a.onlyRef) t = name === a.refs[0].col ? 'direct' : 'renamed';
        else t = 'derived';
        // a pass-through keeps whatever already happened to the value inside this model (in CTEs)
        if (any) {
          if (t === 'direct' || t === 'renamed') t = RANK[inner] > RANK.renamed ? inner : (t === 'renamed' || inner === 'renamed' ? 'renamed' : 'direct');
          else if (RANK[inner] > RANK.renamed) t = maxT(t, inner);
        }
        var via = [];
        var def = it.text, defSpan = it.span;
        if (a.onlyRef && any) { var only = self.resolveRef(scope, a.refs[0], out); if (only && only.via) via = only.via.slice(); if (only && only.def) { def = only.def; defSpan = only.defSpan; } }
        out.push({ name: name, deps: deps, transform: t, reduced: a.reducing || (any && allReduced), via: via, expr: it.text, funcs: a.funcs, spans: spans, def: def, defSpan: defSpan });
      });
      // row-shaping dependencies: WHERE, JOIN ON, GROUP BY, HAVING, QUALIFY
      (sel.filters || []).forEach(function (f) {
        var refs = f.toks ? analyzeExpr(f.toks).refs : (f.using || []).map(function (c) { return { q: null, col: c }; });
        refs.forEach(function (r) {
          var c = self.resolveRef(scope, r, f.where === 'HAVING' || f.where === 'QUALIFY' ? out : null);
          if (!c) return;
          Object.keys(c.deps).forEach(function (k) { (self.filters[k] = self.filters[k] || {})[f.where] = 1; });
        });
      });
      // CTE / subquery tables that were filtered count too: pass along their filters
      return { cols: out };
    }
  };

  function defaultName(expr, idx) {
    var last = expr[expr.length - 1];
    if (expr.length === 1 && last.t === 'id') return last.v;
    if (expr.length >= 3 && last.t === 'id' && expr[expr.length - 2].v === '.') return last.v;
    return 'col_' + (idx + 1);
  }

  /* ---------------- PII ---------------- */

  var PII_RULES = [
    { cat: 'Email', re: /(^|_)(e_?mail|email_address)(_|$)/ },
    { cat: 'Phone', re: /(^|_)(phone|mobile|cell|telephone|tel|fax)(_|$)/ },
    { cat: 'Government ID', re: /(^|_)(ssn|social_security|sin|tax_id|tin|national_id|passport|drivers?_licen[cs]e|license_number)(_|$)/ },
    { cat: 'Name', re: /(^|_)(first_name|last_name|full_name|given_name|family_name|surname|middle_name|maiden_name|customer_name|contact_name)(_|$)|^name$/ },
    { cat: 'Network ID', re: /(^|_)(ip|ip_address|ipv4|ipv6|mac_address|device_id|user_agent)(_|$)/ },
    { cat: 'Address', re: /(^|_)(address|street|address_line_?\d?|zip|zipcode|zip_code|postal|postcode|postal_code)(_|$)/ },
    { cat: 'Birth date', re: /(^|_)(dob|date_of_birth|birth_?date|birthday)(_|$)/ },
    { cat: 'Financial', re: /(^|_)(card_number|cc_number|credit_card|pan|iban|account_number|routing_number|bank_account|cvv)(_|$)/ },
    { cat: 'Location', re: /(^|_)(lat|latitude|lng|lon|longitude|geo_?location|gps)(_|$)/ }
  ];
  function detectPII(col) {
    for (var i = 0; i < PII_RULES.length; i++) if (PII_RULES[i].re.test(col)) return PII_RULES[i].cat;
    return null;
  }
  var EXPOSURE = { exposed: 3, masked: 2, aggregated: 1 };

  /* ---------------- catalog + project ---------------- */

  function parseSources(text) {
    var out = {};
    String(text || '').split(/\n/).forEach(function (line) {
      line = line.replace(/#.*$/, '').replace(/--.*$/, '').trim();
      if (!line) return;
      var m = line.match(/^([A-Za-z0-9_$."]+)\s*[:=(]\s*(.*?)\)?$/);
      if (!m) return;
      var name = m[1].replace(/"/g, '').toLowerCase();
      var cols = m[2].split(/[,\s]+/).map(function (c) { return c.replace(/"/g, '').toLowerCase().trim(); }).filter(Boolean);
      out[name] = cols;
    });
    return out;
  }

  function analyzeProject(project) {
    var models = (project.models || []).map(function (m) { return { name: String(m.name).toLowerCase().replace(/\.sql$/, ''), sql: m.sql }; });
    var declared = parseSources(project.sources);
    var tags = project.tags || {}; // nodeId -> category | 'none'
    var modelNames = Object.create(null);
    models.forEach(function (m) { modelNames[m.name] = 1; });
    var catalog = {
      models: Object.create(null),
      sources: Object.create(null),
      findSource: function (name) {
        if (this.sources[name]) return this.sources[name];
        var last = name.split('.').pop(), hit = null, self = this;
        Object.keys(this.sources).forEach(function (k) { if (k.split('.').pop() === last && !hit) hit = self.sources[k]; });
        return hit;
      },
      addInferredSource: function (name) { return (this.sources[name] = { name: name, columns: [], declared: false }); },
      // Which model or raw table does a name in FROM / JOIN point at?
      // exact model > exact source > source matching schema.table > model matching the table name > source matching the table name
      resolve: function (name) {
        var parts = name.split('.'), last = parts[parts.length - 1], two = parts.slice(-2).join('.'), self = this, hit = null;
        if (modelNames[name]) return { model: name };
        if (this.sources[name]) return { source: name };
        if (parts.length >= 2) {
          Object.keys(this.sources).forEach(function (k) { if (!hit && (k === two || ('.' + name).slice(-(k.length + 1)) === '.' + k || k.split('.').slice(-2).join('.') === two)) hit = k; });
          if (hit) return { source: hit };
        }
        if (modelNames[last]) return { model: last };
        Object.keys(this.sources).forEach(function (k) { if (!hit && k.split('.').pop() === last) hit = k; });
        if (hit) return { source: hit };
        return {};
      }
    };
    Object.keys(declared).forEach(function (k) { catalog.sources[k] = { name: k, columns: declared[k].slice(), declared: true }; });

    var result = { models: {}, sources: catalog.sources, order: [], errors: [], nodes: {} };

    // pass 1: parse
    models.forEach(function (m) {
      var r = { name: m.name, sql: m.sql, warnings: [], error: null, upstream: [], columns: null };
      result.models[m.name] = r;
      try {
        r.compiled = preprocess(m.sql);
        r.ast = new Parser(tokenize(m.sql)).parseStatement();
        var seen = {};
        r.tableRefs = tableRefsOf(r.ast).filter(function (t) { if (seen[t]) return false; seen[t] = 1; return true; });
      } catch (e) {
        r.error = e.message || String(e);
        r.tableRefs = [];
      }
    });
    var names = models.map(function (m) { return m.name; });
    function modelFor(t) { return catalog.resolve(t).model || null; }

    // topo order
    var state = {}, order = [];
    function visit(n, stack) {
      if (state[n] === 2) return;
      if (state[n] === 1) {
        var loop = stack.slice(stack.indexOf(n)).concat(n), msg = 'Circular dependency: ' + loop.join(' → ');
        loop.forEach(function (x) { result.models[x].error = result.models[x].error || msg; });
        return;
      }
      state[n] = 1;
      result.models[n].tableRefs.forEach(function (t) { var mm = modelFor(t); if (mm && mm !== n) visit(mm, stack.concat(n)); });
      state[n] = 2; order.push(n);
    }
    names.forEach(function (n) { visit(n, []); });
    result.order = order;

    // pass 2: resolve in order
    order.forEach(function (n) {
      var r = result.models[n];
      catalog.models[n] = r;
      if (r.error) { r.columns = []; return; }
      var res = new Resolver(catalog, n, function (w) { if (r.warnings.indexOf(w) < 0) r.warnings.push(w); });
      try {
        var rel = res.evalQuery(r.ast, {}, null);
        var seenNames = {};
        r.columns = rel.cols.map(function (c) {
          var nm = c.name, k = 2;
          while (seenNames[nm]) nm = c.name + '_' + (k++);
          seenNames[nm] = 1;
          return { name: nm, deps: Object.keys(c.deps).filter(function (d) { return d !== n + '.' + nm; }), transform: c.transform, reduced: !!c.reduced, expr: c.expr, via: c.via || [], spans: c.spans || [], viaStar: !!c.viaStar, funcs: c.funcs || [], def: c.def || c.expr, defSpan: c.defSpan || null };
        });
        r.rowFilters = res.filters;
      } catch (e) {
        r.error = e.message || String(e); r.columns = [];
      }
      r.upstream = r.tableRefs.map(function (t) { var h = catalog.resolve(t); return h.model || h.source || t; })
        .filter(function (v, i, a) { return v && v !== n && a.indexOf(v) === i; });
    });

    // nodes: sources then models
    Object.keys(catalog.sources).forEach(function (s) {
      catalog.sources[s].columns.forEach(function (c) {
        var id = s + '.' + c, tag = tags[id];
        var cat = tag === 'none' ? null : (tag || detectPII(c));
        result.nodes[id] = { id: id, owner: s, kind: 'source', name: c, deps: [], transform: 'source', pii: cat ? { cats: [cat], level: 'exposed', origin: true, manual: !!tag } : null, down: [] };
      });
    });
    order.forEach(function (n) {
      var r = result.models[n];
      (r.columns || []).forEach(function (c) {
        var id = n + '.' + c.name;
        var node = { id: id, owner: n, kind: 'model', name: c.name, deps: c.deps, transform: c.transform, reduced: c.reduced, expr: c.expr, via: c.via, spans: c.spans, viaStar: c.viaStar, funcs: c.funcs, def: c.def, defSpan: c.defSpan, pii: null, down: [] };
        // PII propagation
        var level = 0, cats = {};
        c.deps.forEach(function (d) {
          var dn = result.nodes[d];
          if (!dn || !dn.pii) return;
          dn.pii.cats.forEach(function (x) { cats[x] = 1; });
          level = Math.max(level, EXPOSURE[dn.pii.level]);
        });
        var tag = tags[id];
        if (tag && tag !== 'none') { cats[tag] = 1; level = 3; }
        if (level && tag !== 'none') {
          var lvl = tag ? 3 : c.reduced ? 1 : c.transform === 'masked' ? Math.min(level, 2) : level;
          node.pii = { cats: Object.keys(cats), level: lvl === 3 ? 'exposed' : lvl === 2 ? 'masked' : 'aggregated', manual: !!tag };
        }
        result.nodes[id] = node;
      });
    });
    Object.keys(result.nodes).forEach(function (id) {
      result.nodes[id].deps.forEach(function (d) {
        if (!result.nodes[d]) { // dependency on a column that is missing upstream
          var owner = d.slice(0, d.lastIndexOf('.'));
          result.nodes[d] = { id: d, owner: owner, kind: 'missing', name: d.slice(d.lastIndexOf('.') + 1), deps: [], transform: 'missing', pii: null, down: [] };
        }
        result.nodes[d].down.push(id);
      });
    });
    // row-level (filter) influence
    order.forEach(function (n) {
      var f = result.models[n].rowFilters || {};
      result.models[n].filterDeps = Object.keys(f).map(function (k) { return { id: k, where: Object.keys(f[k]) }; });
    });
    result.layers = computeLayers(result);
    return result;
  }

  function computeLayers(result) {
    var depth = {};
    Object.keys(result.sources).forEach(function (s) { depth[s] = 0; });
    result.order.forEach(function (n) {
      var d = 0;
      result.models[n].upstream.forEach(function (u) { d = Math.max(d, (depth[u] === undefined ? 0 : depth[u]) + 1); });
      depth[n] = Math.max(d, 1);
    });
    return depth;
  }

  function upstreamOf(result, id) { return closure(result, id, function (n) { return n.deps; }); }
  function downstreamOf(result, id) { return closure(result, id, function (n) { return n.down; }); }
  function closure(result, id, next) {
    var seen = {}, stack = [id], out = [];
    while (stack.length) {
      var x = stack.pop(), node = result.nodes[x];
      if (!node) continue;
      next(node).forEach(function (y) { if (!seen[y]) { seen[y] = 1; out.push(y); stack.push(y); } });
    }
    return out;
  }


  /* ---------------- governance checks ---------------- */

  function isLeafModel(result, n) { return !result.order.some(function (o) { return result.models[o].upstream.indexOf(n) >= 0; }); }
  function layerName(n) {
    var x = n.split('.').pop();
    if (/^(stg|staging|base)_/.test(x)) return 'staging';
    if (/^(int|intermediate|tmp)_/.test(x)) return 'intermediate';
    if (/^(fct|fact|dim|mart|rpt|report|agg|obt)_/.test(x)) return 'mart';
    return 'model';
  }

  function runChecks(result) {
    var f = [], R = result;
    function add(sev, rule, title, detail, target) { f.push({ sev: sev, rule: rule, title: title, detail: detail, target: target }); }
    var used = {};
    Object.keys(R.nodes).forEach(function (id) { R.nodes[id].deps.forEach(function (d) { used[d] = 1; }); });
    R.order.forEach(function (n) { (R.models[n].filterDeps || []).forEach(function (x) { used[x.id] = 1; }); });

    R.order.forEach(function (n) {
      var m = R.models[n], leaf = isLeafModel(R, n), layer = layerName(n);
      if (m.error) add('high', 'error', n + ' can’t be read', m.error, { type: 'model', id: n });
      if (m.warnings.length) add('medium', 'warnings', n + ' has ' + m.warnings.length + ' unresolved reference' + (m.warnings.length === 1 ? '' : 's'), m.warnings[0] + (m.warnings.length > 1 ? ' (and ' + (m.warnings.length - 1) + ' more)' : ''), { type: 'model', id: n });
      var readable = [], hashed = [], sensitive = [];
      m.columns.forEach(function (c) {
        var nd = R.nodes[n + '.' + c.name];
        if (!nd || !nd.pii) return;
        if (nd.pii.level === 'exposed') {
          readable.push(c.name);
          if (nd.pii.cats.some(function (k) { return k === 'Government ID' || k === 'Financial'; })) sensitive.push(c.name);
        } else if (nd.pii.level === 'masked') hashed.push(c.name);
      });
      sensitive.forEach(function (c) {
        add('high', 'sensitive', 'Government ID or financial data readable in ' + n, n + '.' + c + ' carries ' + R.nodes[n + '.' + c].pii.cats.join(', ').toLowerCase() + ' data in full. Mask it, truncate it, or drop it as early as possible.', { type: 'col', id: n + '.' + c });
      });
      if (leaf && readable.length) add('high', 'pii_final', 'Personal data readable in final model ' + n, readable.join(', ') + (readable.length === 1 ? ' reaches' : ' reach') + ' a table people and tools read directly. Confirm every reader is allowed to see it, or mask it upstream.', { type: 'model', id: n });
      if (leaf && hashed.length) add('low', 'hashed_final', 'Hashed identifiers in final model ' + n, hashed.join(', ') + ': hashes can still be matched against other data that uses the same hash, so treat them as pseudonymous.', { type: 'model', id: n });
      if ((leaf || layer === 'mart') && m.columns.some(function (c) { return c.viaStar; })) add('medium', 'star', 'SELECT * in ' + n, 'Any column added upstream, personal data included, will flow straight into this ' + (leaf ? 'final ' : '') + 'model. List the columns explicitly.', { type: 'model', id: n });
      if (layer === 'mart') {
        var raw = m.upstream.filter(function (u) { return R.sources[u] && !R.models[u]; });
        if (raw.length) add('low', 'mart_raw', n + ' reads raw tables directly', 'It skips the staging layer for ' + raw.join(', ') + ', so cleaning and renaming rules aren’t applied consistently.', { type: 'model', id: n });
      }
      if (leaf && (layer === 'staging' || layer === 'intermediate')) add('low', 'unused_model', n + ' isn’t used by anything', 'It’s a ' + layer + ' model, but no other model reads it. It may be leftover.', { type: 'model', id: n });
    });

    Object.keys(R.nodes).forEach(function (id) {
      var nd = R.nodes[id];
      if (nd.kind === 'missing') add('high', 'missing', 'Missing column ' + id, 'Referenced by ' + nd.down.join(', ') + ', but ' + nd.owner + ' doesn’t have it. That query would fail.', { type: 'col', id: nd.down[0] || id });
    });

    Object.keys(R.sources).forEach(function (s) {
      var src = R.sources[s];
      if (!src.declared) { add('low', 'undeclared', s + ' isn’t in the sources list', 'Its columns were worked out from use. Declare it so unused or new columns are tracked.', { type: 'model', id: s }); return; }
      var unusedPii = [], unused = [];
      src.columns.forEach(function (c) {
        var id = s + '.' + c; if (used[id]) return;
        (R.nodes[id] && R.nodes[id].pii ? unusedPii : unused).push(c);
      });
      if (unusedPii.length) add('medium', 'unused_pii', 'Personal data loaded but never used: ' + s, unusedPii.join(', ') + '. If nothing needs it, stop loading it. Collecting less is the simplest privacy control.', { type: 'col', id: s + '.' + unusedPii[0] });
      if (unused.length) add('low', 'unused_cols', unused.length + ' unused column' + (unused.length === 1 ? '' : 's') + ' in ' + s, unused.join(', '), { type: 'model', id: s });
    });

    var order = { high: 0, medium: 1, low: 2 };
    f.sort(function (a, b) { return order[a.sev] - order[b.sev]; });
    var count = { high: 0, medium: 0, low: 0 };
    f.forEach(function (x) { count[x.sev]++; });
    var score = Math.max(0, 100 - 12 * count.high - 5 * count.medium - Math.min(10, count.low));
    return { findings: f, count: count, score: score, label: score >= 90 ? 'Healthy' : score >= 70 ? 'Needs attention' : 'At risk' };
  }

  /* ---------------- dbt manifest ---------------- */

  function fromManifest(json) {
    var man = typeof json === 'string' ? JSON.parse(json) : json, models = [], sources = [];
    if (!man || (!man.nodes && !man.sources)) throw new Error('This doesn’t look like a dbt manifest.json (no nodes or sources).');
    Object.keys(man.nodes || {}).forEach(function (k) {
      var nd = man.nodes[k];
      if (!nd || nd.resource_type !== 'model') return;
      var sql = nd.compiled_code || nd.compiled_sql || nd.raw_code || nd.raw_sql || '';
      if (sql.trim()) models.push({ name: nd.name, sql: sql });
    });
    Object.keys(man.sources || {}).forEach(function (k) {
      var s = man.sources[k];
      var cols = Object.keys(s.columns || {}).map(function (c) { return (s.columns[c].name || c).toLowerCase(); });
      // compiled SQL refers to database.schema.identifier, so name the source schema.identifier
      sources.push((s.schema || s.source_name) + '.' + (s.identifier || s.name) + ': ' + cols.join(', '));
    });
    return { models: models, sources: sources.join('\n'), project: (man.metadata && man.metadata.project_name) || null };
  }

  /* ---------------- diff two analyses ---------------- */

  function diff(before, after, model) {
    var out = { removed: [], added: [], changed: [], broken: [], newErrors: [], piiUp: [], piiDown: [] };
    var b = before.models[model], a = after.models[model];
    var bCols = b ? b.columns.map(function (c) { return c.name; }) : [], aCols = a ? a.columns.map(function (c) { return c.name; }) : [];
    bCols.forEach(function (c) { if (aCols.indexOf(c) < 0) out.removed.push(c); });
    aCols.forEach(function (c) { if (bCols.indexOf(c) < 0) out.added.push(c); });
    Object.keys(after.nodes).forEach(function (id) {
      var na = after.nodes[id], nb = before.nodes[id];
      if (na.kind === 'missing' && (!nb || nb.kind !== 'missing')) na.down.forEach(function (d) { if (out.broken.indexOf(d) < 0) out.broken.push(d); });
      if (!nb || na.kind !== 'model' || nb.kind !== 'model') return;
      var depsChanged = na.deps.slice().sort().join() !== nb.deps.slice().sort().join() || na.transform !== nb.transform;
      if (depsChanged && na.owner === model) out.changed.push({ col: na.name, before: nb, after: na });
      var lv = { exposed: 3, masked: 2, aggregated: 1 }, pb = nb.pii ? lv[nb.pii.level] : 0, pa = na.pii ? lv[na.pii.level] : 0;
      if (pa > pb) out.piiUp.push({ id: id, from: nb.pii ? nb.pii.level : null, to: na.pii.level });
      if (pa < pb) out.piiDown.push({ id: id, from: nb.pii.level, to: na.pii ? na.pii.level : null });
    });
    // columns whose source column disappeared are broken too
    out.removed.forEach(function (c) {
      var old = before.nodes[model + '.' + c];
      if (old) old.down.forEach(function (d) { if (out.broken.indexOf(d) < 0) out.broken.push(d); });
    });
    // anything built on a broken column breaks too
    out.broken.slice().forEach(function (x) { downstreamOf(before, x).forEach(function (y) { if (out.broken.indexOf(y) < 0) out.broken.push(y); }); });
    out.piiDown = out.piiDown.filter(function (p) { return out.broken.indexOf(p.id) < 0; });
    Object.keys(after.models).forEach(function (n) { if (after.models[n].error && !(before.models[n] && before.models[n].error)) out.newErrors.push(n); });
    return out;
  }

  var api = { analyzeProject: analyzeProject, tokenize: tokenize, preprocess: preprocess, parseSources: parseSources, detectPII: detectPII,
    upstreamOf: upstreamOf, downstreamOf: downstreamOf, runChecks: runChecks, fromManifest: fromManifest, diff: diff, analyzeExpr: analyzeExpr, Parser: Parser, RANK: RANK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Upstream = api;
})(this);
