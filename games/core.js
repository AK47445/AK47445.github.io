// Shared helpers for every game on the Arcade page.
window.Arcade = (function(){
  const games = {};

  function store(key, val){
    try{
      if(val === undefined) return JSON.parse(localStorage.getItem('arcade:'+key));
      localStorage.setItem('arcade:'+key, JSON.stringify(val));
    }catch(e){ return null; }
  }

  function css(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function isLight(){ return document.documentElement.getAttribute('data-theme') === 'light'; }

  function el(html){
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  // A canvas drawn at a fixed logical size, sharp on high-DPI screens, scaled to fit with CSS.
  function canvas(parent, w, h, maxCss){
    const wrap = el('<div class="play"></div>');
    wrap.style.maxWidth = (maxCss || w) + 'px';
    const c = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr; c.height = h * dpr;
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wrap.appendChild(c);
    parent.appendChild(wrap);
    // pointer position in logical canvas units
    function point(e){
      const r = c.getBoundingClientRect();
      return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height };
    }
    return { wrap, canvas: c, ctx, w, h, point };
  }

  function overlay(parent){
    const o = el('<div class="overlay"><h2></h2><p></p><button class="btn" type="button"></button></div>');
    parent.appendChild(o);
    return {
      show(title, text, btn, onClick){
        o.querySelector('h2').textContent = title;
        o.querySelector('p').textContent = text || '';
        o.querySelector('p').hidden = !text;
        const b = o.querySelector('button');
        b.textContent = btn;
        b.onclick = (e) => { e.stopPropagation(); onClick(); };
        o.hidden = false;
        setTimeout(() => { try{ b.focus({preventScroll:true}); }catch(_){} }, 30);
      },
      hide(){ o.hidden = true; },
      get visible(){ return !o.hidden; }
    };
  }

  const ARROW = {
    up:'<path d="M6 15l6-6 6 6"/>', down:'<path d="M6 9l6 6 6-6"/>',
    left:'<path d="M15 6l-6 6 6 6"/>', right:'<path d="M9 6l6 6-6 6"/>'
  };
  // On-screen arrows for touch screens (CSS only shows them on coarse pointers).
  function dpad(parent, onDir){
    const d = el('<div class="dpad" aria-hidden="true"></div>');
    ['up','left','down','right'].forEach(k => {
      const b = el(`<button type="button" class="${k}" tabindex="-1"><svg viewBox="0 0 24 24">${ARROW[k]}</svg></button>`);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); onDir(k); });
      d.appendChild(b);
    });
    parent.appendChild(d);
    return d;
  }

  // Swipe on an element to get a direction.
  function swipe(target, onDir){
    let sx = 0, sy = 0, active = false;
    const down = (e) => { active = true; sx = e.clientX; sy = e.clientY; };
    const move = (e) => {
      if(!active) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if(Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      sx = e.clientX; sy = e.clientY;
    };
    const up = () => { active = false; };
    target.addEventListener('pointerdown', down);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
    target.addEventListener('pointercancel', up);
  }

  const KEYDIR = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right', W:'up', S:'down', A:'left', D:'right' };

  function header(parent, title, blurb, statNames){
    const h = el(`<div class="game-head"><div><h1></h1><p></p></div><div class="stats"></div></div>`);
    h.querySelector('h1').textContent = title;
    h.querySelector('p').textContent = blurb;
    const stats = {};
    statNames.forEach(n => {
      const s = el(`<span class="stat">${n}<b>0</b></span>`);
      h.querySelector('.stats').appendChild(s);
      stats[n] = s.querySelector('b');
    });
    parent.appendChild(h);
    return (name, v) => { stats[name].textContent = v; };
  }

  return { games, store, css, isLight, el, canvas, overlay, dpad, swipe, KEYDIR, header };
})();
