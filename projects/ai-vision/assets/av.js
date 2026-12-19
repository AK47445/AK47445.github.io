// AI Vision pages: theme toggle, copy buttons, sidebar highlighting
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('themeBtn');
  if (btn) btn.addEventListener('click', function () {
    var cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    var next = cur === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    document.dispatchEvent(new Event('themechange'));
  });

  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var host = b.closest('.shell,.prompt,.ask,.codebox'); var t = (host.querySelector('pre') || host.querySelector('[data-copy]')).innerText;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {});
    });
  });

  // highlight the sidebar link for the section on screen
  var links = [].slice.call(document.querySelectorAll('.side a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove('on'); });
          map[e.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-70px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }
  if (matchMedia('(max-width:960px)').matches)
    document.querySelectorAll('.side details').forEach(function (d) { d.open = false; });
  // close the mobile menu after picking a link
  document.querySelectorAll('.side a').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = a.closest('details');
      if (d && matchMedia('(max-width:960px)').matches) d.open = false;
    });
  });
})();
