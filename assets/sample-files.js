/* Sample files you can drag onto the page, click to open, or download.
 *
 * SampleFiles.mount(container, {
 *   files: [{ name: 'orders.csv', url: 'samples/orders.csv', title: 'Store orders', blurb: 'What to try with it', tag: '150 rows' }],
 *   onLoad: function (text, name) {},      // called for a sample card or a dropped file
 *   accept: /\.csv$/i,                      // which dropped files to take (default: any)
 *   handleDroppedFiles: true,               // false if the page already handles real dropped files itself
 *   dropLabel: 'Drop it to load it here'
 * })
 *
 * Dragging a card onto the page loads it. In Chrome and Edge, dragging a card to the desktop also saves it.
 */
(function () {
  'use strict';
  var TYPE = 'application/x-ayank-sample';
  var css = '' +
    '.sf-tray{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}' +
    '.sf-card{position:relative;display:flex;flex-direction:column;gap:6px;padding:14px 14px 12px;border-radius:12px;border:1.5px dashed var(--sf-line,rgba(127,127,127,.35));background:var(--sf-card,transparent);color:inherit;cursor:grab;transition:border-color .15s,transform .15s,box-shadow .15s;user-select:none;-webkit-user-select:none}' +
    '.sf-card:hover{border-color:var(--sf-accent,currentColor);border-style:solid}' +
    '.sf-card:active{cursor:grabbing}' +
    '.sf-card.sf-dragging{opacity:.55;transform:scale(.98)}' +
    '.sf-top{display:flex;align-items:center;gap:10px}' +
    '.sf-ico{flex:none;width:34px;height:40px;position:relative;border-radius:5px;background:var(--sf-accent,#555);color:#fff;font:700 9.5px/1 ui-monospace,Menlo,monospace;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;letter-spacing:.02em;clip-path:polygon(0 0,70% 0,100% 22%,100% 100%,0 100%)}' +
    '.sf-name{font:500 12.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.sf-top > div{min-width:0;flex:1}' +
    '.sf-title{font-weight:600;font-size:15px;line-height:1.3}' +
    '.sf-tag{position:absolute;top:10px;right:12px;font-size:11.5px;opacity:.65;white-space:nowrap}' +
    '.sf-title{padding-right:62px}' +
    '.sf-blurb{font-size:13.5px;line-height:1.45;opacity:.82;margin:0}' +
    '.sf-acts{display:flex;align-items:center;gap:16px;margin-top:auto;padding-top:6px;font-size:13.5px;white-space:nowrap}' +
    '.sf-acts button,.sf-acts a{font:inherit;font-weight:600;color:var(--sf-accent,inherit);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.sf-hint{margin-left:auto;font-size:12px;opacity:.6;display:inline-flex;align-items:center;gap:4px}' +
    '.sf-hint svg{width:14px;height:14px}' +
    '.sf-drop{position:fixed;inset:10px;z-index:9999;border:3px dashed var(--sf-accent,#4a7dff);border-radius:18px;background:rgba(20,24,32,.55);display:none;align-items:center;justify-content:center;pointer-events:none;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}' +
    '.sf-drop span{background:#fff;color:#111;padding:14px 22px;border-radius:12px;font:600 17px/1.3 system-ui,sans-serif;box-shadow:0 20px 50px -20px rgba(0,0,0,.6)}' +
    '.sf-drop.on{display:flex}' +
    '@media (hover:none){.sf-hint{display:none}}' +
    '@media (prefers-reduced-motion:reduce){.sf-card{transition:none}}';

  function injectCss() {
    if (document.getElementById('sf-css')) return;
    var st = document.createElement('style'); st.id = 'sf-css'; st.textContent = css;
    document.head.insertBefore(st, document.head.firstChild);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ext(name) { var m = /\.([a-z0-9]+)$/i.exec(name); return m ? m[1].toUpperCase() : 'FILE'; }
  function mime(name) { return /\.csv$/i.test(name) ? 'text/csv' : /\.json$/i.test(name) ? 'application/json' : 'text/plain'; }

  var overlay = null, depth = 0, mounts = [];
  function ensureOverlay(label) {
    if (overlay) return overlay;
    overlay = document.createElement('div'); overlay.className = 'sf-drop'; overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = '<span></span>';
    document.body.appendChild(overlay);
    overlay.firstChild.textContent = label;
    return overlay;
  }
  function isOurs(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, TYPE) >= 0; }
  function hasFiles(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }

  function mount(container, opts) {
    injectCss();
    var cache = {};
    var m = { opts: opts, cache: cache };
    mounts.push(m);
    container.classList.add('sf-tray');
    container.innerHTML = opts.files.map(function (f, i) {
      var abs = new URL(f.url, location.href).href;
      return '<div class="sf-card" draggable="true" data-i="' + i + '" role="group" aria-label="Example file ' + esc(f.name) + '">' +
        '<div class="sf-top"><span class="sf-ico" aria-hidden="true">' + esc(ext(f.name)) + '</span><div><div class="sf-title">' + esc(f.title || f.name) + '</div><div class="sf-name">' + esc(f.name) + (f.tag ? ' <span class="sf-tag">' + esc(f.tag) + '</span>' : '') + '</div></div></div>' +
        (f.blurb ? '<p class="sf-blurb">' + f.blurb + '</p>' : '') +
        '<div class="sf-acts"><button type="button" data-open="' + i + '">Open it here</button><a href="' + esc(abs) + '" download="' + esc(f.name) + '">Download</a>' +
        '<span class="sf-hint" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>drag me</span></div></div>';
    }).join('');
    // fetch every file up front: a drag has to carry its data the moment it starts
    opts.files.forEach(function (f) {
      fetch(f.url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { cache[f.name] = t; }).catch(function () { /* stays downloadable */ });
    });
    function get(f) {
      if (cache[f.name] != null) return Promise.resolve(cache[f.name]);
      return fetch(f.url).then(function (r) { return r.text(); }).then(function (t) { cache[f.name] = t; return t; });
    }
    m.get = get;
    container.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b) return;
      var f = opts.files[+b.dataset.open];
      get(f).then(function (t) { opts.onLoad(t, f.name); });
    });
    container.addEventListener('dragstart', function (e) {
      var card = e.target.closest('.sf-card'); if (!card) return;
      var f = opts.files[+card.dataset.i], abs = new URL(f.url, location.href).href;
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData(TYPE, f.name);
      e.dataTransfer.setData('text/plain', f.name);
      try { e.dataTransfer.setData('DownloadURL', mime(f.name) + ':' + f.name + ':' + abs); } catch (err) { /* only Chrome/Edge */ }
      card.classList.add('sf-dragging');
    });
    container.addEventListener('dragend', function (e) { var c = e.target.closest('.sf-card'); if (c) c.classList.remove('sf-dragging'); hide(); });
    ensureOverlay(opts.dropLabel || 'Drop it to load it here');
    return m;
  }

  function hide() { depth = 0; if (overlay) overlay.classList.remove('on'); }
  function wantsDrop(e) {
    if (isOurs(e)) return true;
    return hasFiles(e) && mounts.some(function (m) { return m.opts.handleDroppedFiles !== false; });
  }
  window.addEventListener('dragenter', function (e) {
    if (!mounts.length || !(isOurs(e) || hasFiles(e))) return;
    depth++;
    if (wantsDrop(e) && overlay) overlay.classList.add('on');
  }, true);
  window.addEventListener('dragleave', function () { if (--depth <= 0) hide(); }, true);
  window.addEventListener('dragover', function (e) { if (mounts.length && wantsDrop(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }, true);
  window.addEventListener('drop', function (e) {
    if (!mounts.length) return;
    if (isOurs(e)) {
      e.preventDefault(); e.stopImmediatePropagation(); hide();
      var name = e.dataTransfer.getData(TYPE);
      mounts.forEach(function (m) {
        var f = m.opts.files.filter(function (x) { return x.name === name; })[0];
        if (f) m.get(f).then(function (t) { m.opts.onLoad(t, f.name); });
      });
      return;
    }
    hide();
    var files = e.dataTransfer && e.dataTransfer.files;
    if (!files || !files.length) return;
    var takers = mounts.filter(function (m) { return m.opts.handleDroppedFiles !== false; });
    if (!takers.length) return; // the page handles real files itself
    e.preventDefault(); e.stopImmediatePropagation();
    takers.forEach(function (m) {
      Array.prototype.forEach.call(files, function (file) {
        if (m.opts.accept && !m.opts.accept.test(file.name)) { if (m.opts.onReject) m.opts.onReject(file.name); return; }
        file.text().then(function (t) { m.opts.onLoad(t, file.name, file); });
      });
    });
  }, true);

  window.SampleFiles = { mount: mount };
})();
