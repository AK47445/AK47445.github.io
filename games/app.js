// Tab switcher: only one game runs at a time; switching tears the old one down.
(function(){
  const stage = document.getElementById('stage');
  const tabs = [...document.querySelectorAll('#tabs [data-game]')];
  const ids = tabs.map(t => t.dataset.game);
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

  document.getElementById('themeBtn').addEventListener('click', () => {
    const next = Arcade.isLight() ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try{ localStorage.setItem('theme', next); }catch(e){}
  });

  open(location.hash.slice(1) || Arcade.store('last') || 'snake', true);
})();
