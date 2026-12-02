// Builds the tabs from games.js, loads each game's files, then runs the tab switcher.
// Only one game runs at a time; switching tears the old one down.
(function(){
  const stage = document.getElementById('stage');
  const nav = document.getElementById('tabs');
  const list = (Arcade.list || []).filter(g => g.on !== false);

  // load every enabled game's script files, in order
  function load(src){
    return new Promise(res => {
      const s = document.createElement('script');
      s.src = '/games/' + src; s.async = false;
      s.onload = res; s.onerror = () => { console.warn('Arcade: could not load ' + src); res(); };
      document.body.appendChild(s);
    });
  }
  const files = [];
  list.forEach(g => (g.files || []).forEach(f => { if(!files.includes(f)) files.push(f); }));

  Promise.all(files.map(load)).then(() => {
    const games = list.filter(g => Arcade.games[g.id]);
    nav.innerHTML = '';
    nav.style.setProperty('--n', games.length);
    games.forEach(g => {
      const b = document.createElement('button');
      b.setAttribute('role', 'tab'); b.type = 'button'; b.dataset.game = g.id;
      b.style.setProperty('--c', g.color || 'var(--accent)');
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${(Arcade.icons || {})[g.id] || '<circle cx="12" cy="12" r="4" fill="currentColor"/>'}</svg><span></span>`;
      b.querySelector('span').textContent = g.name;
      nav.appendChild(b);
    });
    start();
  });

  function start(){
    const tabs = [...nav.querySelectorAll('[data-game]')];
    const ids = tabs.map(t => t.dataset.game);
    if(!ids.length){ stage.innerHTML = '<p class="hint">No games are switched on right now.</p>'; return; }
    let teardown = null, current = null;

    function open(id, push){
      if(!ids.includes(id)) id = ids[0];
      if(id === current) return;
      if(teardown){ try{ teardown(); }catch(e){} }
      stage.innerHTML = '';
      current = id;
      tabs.forEach(t => {
        const on = t.dataset.game === id;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
      });
      teardown = Arcade.games[id].mount(stage) || null;
      Arcade.store('last', id);
      if(push !== false && location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => open(t.dataset.game));
      t.addEventListener('keydown', (e) => {
        if(e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); e.stopPropagation();
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); open(n.dataset.game);
      });
    });
    window.addEventListener('hashchange', () => open(location.hash.slice(1), false));
    open(location.hash.slice(1) || Arcade.store('last') || ids[0], true);
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    const next = Arcade.isLight() ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try{ localStorage.setItem('theme', next); }catch(e){}
  });
})();
