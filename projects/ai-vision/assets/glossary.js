// AI Vision: hover definitions for technical terms, plus the course search box.
(function () {
  var G = window.AV_GLOSSARY = [
    ['CARLA', 'CARLA', 'A free driving simulator built for self-driving research. It provides the city, the cars, the physics and the cameras.'],
    ['YOLO', 'YOLO11|YOLO', 'A fast object detector. It looks at a picture once and draws a labeled box around each thing it recognizes.'],
    ['inference', 'inference', 'Running an already-trained AI model on new data to get an answer. Nothing is learned while it runs.'],
    ['confidence', 'confidence score|confidence', 'How sure the model is about a detection, from 0 to 1. The project ignores anything under 0.4.'],
    ['bounding box', 'bounding box(?:es)?|boxes', 'Four numbers, left, top, right, bottom, that mark where an object is in the picture, in pixels.'],
    ['depth camera', 'depth cameras?|depth image', 'A camera that stores a distance for every pixel instead of a color.'],
    ['median', 'median', 'The middle value after sorting. Unlike the average, a few extreme values barely move it.'],
    ['IoU', 'IoU', 'Intersection over Union: the overlap of two boxes divided by their combined area. 1 means identical, 0 means no overlap.'],
    ['tracking', 'tracking', 'Matching boxes across frames so the program knows the car in this frame is the same car as before.'],
    ['closing speed', 'closing speed', 'How fast the gap to an object is shrinking, in meters per second.'],
    ['time to collision', 'time to collision|TTC', 'Distance divided by closing speed: how many seconds until impact if nothing changes.'],
    ['stopping distance', 'stopping distance', 'How far the car travels before it can stop: reaction distance plus braking distance plus a 1.5 m buffer.'],
    ['HSV', 'HSV', 'A way of describing color as hue (which color), saturation (how colorful) and value (how bright). Easier for picking out paint and lights than RGB.'],
    ['BGR', 'BGR', 'OpenCV\u2019s color order: blue, green, red. The reverse of the usual RGB.'],
    ['Canny', 'Canny', 'A classic edge detector. It marks pixels where brightness changes sharply.'],
    ['Hough transform', 'Hough transform|HoughLinesP', 'A method for finding straight lines in an edge image.'],
    ['state machine', 'state machine', 'A system that is always in exactly one state (like AUTOPILOT, BRAKING, HOLDING) and only moves between them on certain events.'],
    ['autopilot', 'autopilot', 'CARLA\u2019s built-in driver. It steers, follows the road and handles normal traffic.'],
    ['Flask', 'Flask', 'A small Python library for building web servers. It turns a Python function into an address you can send requests to.'],
    ['MPS', 'MPS', 'Metal Performance Shaders: Apple\u2019s way of running AI models on a Mac\u2019s built-in GPU.'],
    ['GPU', 'GPUs?', 'Graphics processing unit. Great at doing many small calculations at once, which is what graphics and AI need.'],
    ['virtual environment', 'virtual environments?|venv', 'A private folder of Python packages for one project, so it doesn\u2019t clash with others.'],
    ['conda', 'conda|Miniconda', 'A tool for installing Python and creating separate environments. Miniconda is the small version.'],
    ['latency', 'latency', 'The delay between sending something and getting the answer back.'],
    ['JSON', 'JSON', 'A simple text format for structured data, like {"object": "car", "confidence": 0.9}.'],
    ['localhost', 'localhost', 'A name that always means "this same computer".'],
    ['IP address', 'IP address(?:es)?', 'A computer\u2019s address on a network, like 192.168.1.23.'],
    ['port', 'port 2000|port 8080|port', 'A numbered door on a computer that a program listens on. CARLA uses 2000; the AI server uses 8080.'],
    ['HTTP', 'HTTP', 'The language web browsers and servers use. Here, the PC uses it to send pictures to the Mac.'],
    ['thread', 'threads?', 'A second line of work inside the same program, so one slow task doesn\u2019t freeze the rest.'],
    ['spawn', 'spawn(?:s|ed|ing)?', 'Create something in the simulator, like a car or a camera.'],
    ['OpenCV', 'OpenCV|cv2', 'A widely used library for working with images: reading, drawing, finding colors and edges.']
  ];

  // ---- tooltips: first use of each term per page, in normal paragraphs and list items
  var doc = document.querySelector('.doc') || document.querySelector('main');
  if (doc && !document.body.hasAttribute('data-no-terms')) {
    var used = {}, SKIP = 'A,CODE,PRE,BUTTON,KBD,H1,H2,H3,H4,H5,H6,LABEL,SUMMARY,TEXTAREA,SELECT,SVG,FIGCAPTION,STRONG,B'.split(',');
    var res = G.map(function (g) { return { g: g, re: new RegExp('\\b(' + g[1] + ')\\b', g[0] === 'IoU' || g[0] === 'MPS' || g[0] === 'HSV' || g[0] === 'BGR' || g[0] === 'JSON' || g[0] === 'HTTP' || g[0] === 'GPU' || g[0] === 'TTC' ? '' : 'i') }; });
    var blocks = doc.querySelectorAll('p, li');
    blocks.forEach(function (bl) {
      if (bl.closest('.tbl-wrap,.quiz,.gterm,.term,.check,.chat,.prompt,.ask,.side,.pager,.lesson-card,.chap,.term,.search,.sim,.widget,.dl,.tree,.facts')) return;
      var walker = document.createTreeWalker(bl, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        for (var p = node.parentNode; p && p !== bl; p = p.parentNode) if (SKIP.indexOf(p.nodeName) >= 0 || (p.classList && p.classList.contains('gterm'))) return;
        for (var i = 0; i < res.length; i++) {
          var r = res[i]; if (used[r.g[0]]) continue;
          var m = r.re.exec(node.nodeValue); if (!m) continue;
          used[r.g[0]] = 1;
          var after = node.splitText(m.index); after.nodeValue = after.nodeValue.slice(m[0].length);
          var span = document.createElement('span'); span.className = 'gterm'; span.tabIndex = 0; span.textContent = m[0];
          var tip = document.createElement('span'); tip.className = 'tip'; tip.setAttribute('role', 'tooltip');
          tip.innerHTML = '<b>' + r.g[0] + '</b>' + r.g[2].replace(/</g, '&lt;');
          span.appendChild(tip); node.parentNode.insertBefore(span, after);
          node = after; i = -1; // keep scanning the rest of this text
        }
      });
    });
    // keep tips on screen
    doc.addEventListener('mouseover', fit); doc.addEventListener('focusin', fit);
    function fit(e) {
      var t = e.target.closest && e.target.closest('.gterm'); if (!t) return;
      var tip = t.querySelector('.tip'); tip.classList.remove('left', 'right');
      var r = t.getBoundingClientRect();
      if (r.left < 150) tip.classList.add('left'); else if (innerWidth - r.right < 150) tip.classList.add('right');
    }
  }

  // ---- search
  var boxes = document.querySelectorAll('.search');
  if (!boxes.length) return;
  var idx = null, loading = null;
  function load() {
    if (idx || loading) return loading;
    loading = fetch('/projects/ai-vision/assets/search.json').then(function (r) { return r.json(); }).then(function (d) { idx = d; return d; });
    return loading;
  }
  function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function hl(s, words) { var out = esc(s); words.forEach(function (w) { if (w.length > 1) out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return out; }
  boxes.forEach(function (box) {
    var input = box.querySelector('input'), list = box.querySelector('ul'), sel = -1;
    input.addEventListener('focus', load);
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { list.hidden = true; return; }
      load().then(function () {
        var words = q.split(/\s+/).filter(Boolean), found = [];
        idx.forEach(function (e) {
          var hay = (e.h + ' ' + e.x + ' ' + e.p).toLowerCase(), score = 0, ok = true;
          words.forEach(function (w) { if (hay.indexOf(w) < 0) ok = false; else { if (e.h.toLowerCase().indexOf(w) >= 0) score += 5; if (e.p.toLowerCase().indexOf(w) >= 0) score += 2; score += 1; } });
          if (ok) found.push([score, e]);
        });
        found.sort(function (a, b) { return b[0] - a[0]; });
        sel = -1;
        list.innerHTML = found.length ? found.slice(0, 8).map(function (f) {
          var e = f[1], x = e.x, i = x.toLowerCase().indexOf(words[0]);
          var snip = i > 40 ? '…' + x.slice(i - 40, i + 90) : x.slice(0, 120);
          return '<li><a href="' + e.u + '"><span class="pg">' + esc(e.p) + '</span><br>' + hl(e.h, words) + '<small>' + hl(snip, words) + '…</small></a></li>';
        }).join('') : '<li><a href="/projects/ai-vision/learn/troubleshooting/"><small>Nothing found. Try another word, or check Troubleshooting.</small></a></li>';
        list.hidden = false;
      });
    });
    input.addEventListener('keydown', function (e) {
      var as = list.querySelectorAll('a'); if (!as.length || list.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach(function (a, i) { a.classList.toggle('sel', i === sel); }); }
      if (e.key === 'Enter') { e.preventDefault(); location.href = as[Math.max(0, sel)].href; }
      if (e.key === 'Escape') { list.hidden = true; input.blur(); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) list.hidden = true; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { var i = document.querySelector('.search input'); if (i) { e.preventDefault(); i.focus(); } }
  });
})();
