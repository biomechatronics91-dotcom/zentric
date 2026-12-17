/* ZENTRIC · site behaviour v7. Progressive enhancement: every piece of content is in the HTML. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ES = (root.getAttribute('lang') || '').toLowerCase().indexOf('es') === 0;
  var L = function (en, es) { return ES ? es : en; };

  /* ---------- privacy-respecting measurement hook ----------
     No network calls, no cookies, no identifiers. Dispatches a DOM event that a
     team-approved, cookieless analytics tool could listen to later. */
  function track(name, props) {
    try { d.dispatchEvent(new CustomEvent('zentric:track', { detail: { event: name, props: props || {} } })); } catch (e) {}
  }
  d.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (el && el.tagName !== 'INPUT') track(el.getAttribute('data-track'), { label: el.getAttribute('data-track-label') || '', audience: el.getAttribute('data-audience') || '' });
  });

  /* ---------- mobile menu ---------- */
  var mb = d.querySelector('.menu-btn'), mn = d.getElementById('mnav');
  if (mb && mn) {
    mb.addEventListener('click', function () {
      var open = mb.getAttribute('aria-expanded') === 'true';
      mb.setAttribute('aria-expanded', String(!open)); mn.classList.toggle('open', !open);
    });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) { mb.setAttribute('aria-expanded', 'false'); mn.classList.remove('open'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mn.classList.contains('open')) { mb.click(); mb.focus(); } });
  }

  /* ---------- current section in nav ---------- */
  var navLinks = [].slice.call(d.querySelectorAll('.nav a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { var s = d.querySelector(a.getAttribute('href')); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(d.getElementById(id)); });
  }

  /* ---------- reveal (enhancement only; content already visible without JS) ---------- */
  var rv = [].slice.call(d.querySelectorAll('.reveal'));
  if (!reduce && 'IntersectionObserver' in window && rv.length) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { ro.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { el.classList.add('in'); }); }, 4000); /* failsafe */
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- motion toggle (persistent animation control) ---------- */
  var toggles = [].slice.call(d.querySelectorAll('[data-motion-toggle]'));
  function setPaused(p) {
    root.classList.toggle('paused', p);
    toggles.forEach(function (b) { b.setAttribute('aria-pressed', String(p)); b.querySelector('span').textContent = p ? L('Play motion', 'Reanudar animación') : L('Pause motion', 'Pausar animación'); });
    try { localStorage.setItem('z-motion', p ? 'off' : 'on'); } catch (e) {}
    syncHero(); syncStrip();
  }
  var saveData = navigator.connection && navigator.connection.saveData;
  /* abstract hero background: particle network with CO2 / H2 streams */
  var hc = d.querySelector('[data-hero-canvas]'), hctx = hc && hc.getContext && hc.getContext('2d');
  var hN = [], hS = [], hW = 0, hH = 0, hDpr = 1, hRaf = 0, hVis = true, hT0 = 0;
  function hSize() {
    if (!hc) return;
    var r = hc.getBoundingClientRect(); hDpr = Math.min(window.devicePixelRatio || 1, 2);
    hW = r.width; hH = r.height; hc.width = Math.round(hW * hDpr); hc.height = Math.round(hH * hDpr);
    var n = Math.round(Math.min(90, Math.max(28, hW * hH / 16000))); hN = [];
    for (var i = 0; i < n; i++) hN.push({ x: Math.random() * hW, y: Math.random() * hH, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1 + Math.random() * 1.6 });
    hS = [];
    for (var k = 0; k < 18; k++) hS.push({ lane: k % 2, p: Math.random(), v: .0009 + Math.random() * .0012 });
  }
  function hDraw(move) {
    if (!hctx) return;
    var c = hctx; c.setTransform(hDpr, 0, 0, hDpr, 0, 0); c.clearRect(0, 0, hW, hH);
    var i, j, a, b, dx, dy, dd, L = 150;
    for (i = 0; i < hN.length; i++) { a = hN[i];
      if (move) { a.x += a.vx; a.y += a.vy; if (a.x < -20) a.x = hW + 20; if (a.x > hW + 20) a.x = -20; if (a.y < -20) a.y = hH + 20; if (a.y > hH + 20) a.y = -20; }
    }
    c.lineWidth = 1;
    for (i = 0; i < hN.length; i++) { a = hN[i];
      for (j = i + 1; j < hN.length; j++) { b = hN[j]; dx = a.x - b.x; dy = a.y - b.y; dd = dx * dx + dy * dy;
        if (dd < L * L) { c.strokeStyle = 'rgba(79,173,185,' + (0.22 * (1 - Math.sqrt(dd) / L)).toFixed(3) + ')'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      }
    }
    for (i = 0; i < hN.length; i++) { a = hN[i]; c.fillStyle = 'rgba(160,215,222,.55)'; c.beginPath(); c.arc(a.x, a.y, a.r, 0, 6.283); c.fill(); }
    /* two converging streams (CO2 + H2) flowing to a point on the right */
    var tx = hW * 0.93, ty = hH * 0.5;
    for (var lane = 0; lane < 2; lane++) {
      var sy = lane ? hH * 0.82 : hH * 0.12, cx1 = hW * 0.45, cy1 = sy, cx2 = hW * 0.62, cy2 = ty;
      c.strokeStyle = lane ? 'rgba(79,173,185,.32)' : 'rgba(183,194,204,.22)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-10, sy); c.bezierCurveTo(cx1, cy1, cx2, cy2, tx, ty); c.stroke();
      for (i = 0; i < hS.length; i++) { var s = hS[i]; if (s.lane !== lane) continue; if (move) { s.p += s.v; if (s.p > 1) s.p -= 1; }
        var t = s.p, u = 1 - t, x = u*u*u*(-10) + 3*u*u*t*cx1 + 3*u*t*t*cx2 + t*t*t*tx, y = u*u*u*sy + 3*u*u*t*cy1 + 3*u*t*t*cy2 + t*t*t*ty;
        c.fillStyle = lane ? 'rgba(79,173,185,' + (0.9 * Math.sin(Math.PI * t)).toFixed(3) + ')' : 'rgba(210,220,228,' + (0.7 * Math.sin(Math.PI * t)).toFixed(3) + ')';
        c.beginPath(); c.arc(x, y, 2.4, 0, 6.283); c.fill();
      }
    }
    var pulse = .5 + .5 * Math.sin((performance.now() - hT0) / 700);
    var g = c.createRadialGradient(tx, ty, 0, tx, ty, 60 + 20 * pulse); g.addColorStop(0, 'rgba(79,173,185,.35)'); g.addColorStop(1, 'rgba(79,173,185,0)');
    c.fillStyle = g; c.beginPath(); c.arc(tx, ty, 90, 0, 6.283); c.fill();
  }
  function hLoop() { hDraw(true); hRaf = requestAnimationFrame(hLoop); }
  function syncHero() {
    if (!hctx) return;
    cancelAnimationFrame(hRaf); hRaf = 0;
    if (reduce || saveData || root.classList.contains('paused') || !hVis) { hDraw(false); return; }
    hRaf = requestAnimationFrame(hLoop);
  }
  if (hctx) {
    hT0 = performance.now(); hSize();
    var hrT; window.addEventListener('resize', function () { clearTimeout(hrT); hrT = setTimeout(function () { hSize(); syncHero(); }, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { hVis = es[0].isIntersecting; syncHero(); }).observe(hc);
  }
  var sv = d.querySelector('[data-strip-video]');
  function syncStrip() {
    if (!sv) return;
    var off = reduce || saveData || root.classList.contains('paused') || window.innerWidth < 720;
    if (off) { sv.pause(); return; }
    if (!sv.getAttribute('src')) {
      var big = window.innerWidth * (window.devicePixelRatio || 1) > 1900;
      sv.src = big ? sv.getAttribute('data-src-2k') : sv.getAttribute('data-src-hd');
      sv.addEventListener('playing', function () { sv.classList.add('on'); });
    }
    var q = sv.play(); if (q && q.catch) q.catch(function () {});
  }
  /* full-screen hero video: real footage, chapters, own pause control */
  var vv = d.querySelector('[data-vhero-video]'), vb = d.querySelector('[data-vhero-toggle]');
  var vch = [].slice.call(d.querySelectorAll('.vhero-ch li')), vCuts = [0, 5.1, 9.3], vUser = false, vVis = true;
  function syncVHero() {
    if (!vv) return;
    var off = reduce || saveData || vUser || !vVis;
    if (vb) { vb.setAttribute('aria-pressed', String(vUser)); vb.querySelector('span').textContent = vUser ? L('Play video', 'Reproducir vídeo') : L('Pause video', 'Pausar vídeo'); }
    if (off) { vv.pause(); return; }
    if (!vv.getAttribute('src')) {
      vv.src = window.innerWidth < 720 ? vv.getAttribute('data-src-sd') : vv.getAttribute('data-src-hd');
      vv.addEventListener('playing', function () { vv.classList.add('on'); });
      vv.addEventListener('timeupdate', function () {
        var t = vv.currentTime, k = 0;
        for (var i = 0; i < vCuts.length; i++) if (t >= vCuts[i]) k = i;
        vch.forEach(function (li, j) { li.classList.toggle('on', j === k); });
      });
    }
    var q = vv.play(); if (q && q.catch) q.catch(function () {});
  }
  if (vb) vb.addEventListener('click', function () { vUser = !vUser; syncVHero(); });
  if (vv && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { vVis = es[0].isIntersecting; syncVHero(); }).observe(vv);
  syncVHero();
  /* mission statement: words light up as it scrolls through the viewport */
  var mw = d.querySelector('[data-words]');
  if (mw && !reduce) {
    (function split(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(t)); return; }
            var sp = d.createElement('span'); sp.className = 'w'; sp.textContent = t; frag.appendChild(sp);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'SUB') split(c);
        else if (c.nodeType === 1) c.classList.add('w');
      });
    })(mw);
    var ws = [].slice.call(mw.querySelectorAll('.w'));
    var onScroll = function () {
      var r = mw.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      var n = Math.round(p * ws.length);
      ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  var stored = null; try { stored = localStorage.getItem('z-motion'); } catch (e) {}
  if (reduce) { toggles.forEach(function (b) { b.hidden = true; }); }
  else if (stored === 'off') setPaused(true);
  toggles.forEach(function (b) { b.addEventListener('click', function () { setPaused(!root.classList.contains('paused')); }); });
  syncHero(); syncStrip();

  /* ---------- tabs helper (process steps, audiences) ---------- */
  function tabs(list, onSelect) {
    var ts = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function select(i, focus) {
      ts.forEach(function (t, j) {
        var on = i === j, p = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        if (p) p.hidden = !on;
      });
      if (focus) ts[i].focus();
      if (onSelect) onSelect(i);
    }
    ts.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = ts.length;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select((i + 1) % n, true); }
        if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (k === 'Home') { e.preventDefault(); select(0, true); }
        if (k === 'End') { e.preventDefault(); select(n - 1, true); }
      });
    });
    return select;
  }

  var stepList = d.querySelector('.proc-steps');
  if (stepList) {
    var units = [].slice.call(d.querySelectorAll('#pf .units g'));
    var selStep = tabs(stepList, function (i) {
      units.forEach(function (u, j) { u.querySelector('rect').classList.toggle('on', i === j); });
      track('process_step_open', { step: i });
    });
    units.forEach(function (u, i) { u.style.cursor = 'pointer'; u.addEventListener('click', function () { selStep(i); }); });
    units[0] && units[0].querySelector('rect').classList.add('on');
  }
  var audList = d.querySelector('.aud-tabs');
  if (audList) {
    var panels = [].slice.call(d.querySelectorAll('.aud-panel')), selAud = tabs(audList), mq = matchMedia('(min-width:960px)');
    var applyAud = function () {
      if (mq.matches) { panels.forEach(function (p) { p.removeAttribute('role'); p.removeAttribute('aria-labelledby'); p.hidden = false; }); }
      else {
        panels.forEach(function (p) { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', p.getAttribute('data-lb')); });
        var cur = [].slice.call(audList.querySelectorAll('[role="tab"]')).findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; });
        selAud(cur < 0 ? 0 : cur);
      }
    };
    applyAud(); mq.addEventListener ? mq.addEventListener('change', applyAud) : mq.addListener(applyAud);
  }

  /* ---------- capacity calculator ---------- */
  var r = d.getElementById('plants');
  if (r) {
    var T = 10, CO2 = 1.393, MWH = 10.87, HOURS = 8000;
    var fmt = function (x, dp) { return x.toLocaleString(ES ? 'es-ES' : 'en-GB', { maximumFractionDigits: dp || 0, minimumFractionDigits: dp || 0 }); };
    var upd = function () {
      var n = +r.value;
      d.getElementById('o-t').textContent = (n * T) + L(' t/day', ' t/día');
      d.getElementById('o-co2').textContent = '~' + fmt(n * T * CO2, 1) + ' t';
      d.getElementById('o-mw').textContent = '~' + fmt(n * T * MWH / 24, 1) + ' MW';
      d.getElementById('o-yr').textContent = '~' + fmt(n * T * HOURS / 24) + ' t';
      d.getElementById('o-n').textContent = n;
      r.setAttribute('aria-valuetext', n + (n === 1 ? L(' plant, ', ' planta, ') : L(' plants, ', ' plantas, ')) + (n * T) + L(' tonnes of methanol a day', ' toneladas de metanol al día'));
    };
    r.addEventListener('input', upd); r.addEventListener('change', function () { track('calc_change', { plants: +r.value }); }); upd();
  }

  /* ---------- film: loads only on demand, with caption tracks ---------- */
  var pl = d.querySelector('[data-player]');
  if (pl) {
    var btn = pl.querySelector('[data-play]');
    btn.addEventListener('click', function () {
      var v = d.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('poster', pl.getAttribute('data-poster'));
      v.setAttribute('aria-label', pl.getAttribute('data-label') || '');
      var small = window.matchMedia && matchMedia('(max-width: 899px)').matches;
      var src = (small && pl.getAttribute('data-src-sd')) || pl.getAttribute('data-src');
      var html = '<source src="' + src + '" type="video/mp4">';
      [].forEach.call(pl.querySelectorAll('[data-vtt]'), function (t) {
        html += '<track kind="subtitles" src="' + t.getAttribute('data-vtt') + '" srclang="' + t.getAttribute('data-lang') + '" label="' + t.textContent + '"' + (t.hasAttribute('data-default') ? ' default' : '') + '>';
      });
      v.innerHTML = html;
      v.addEventListener('error', function () { pl.insertAdjacentHTML('beforeend', '<p class="alert bad" role="alert" style="position:absolute;left:16px;right:16px;bottom:16px">' + L('The film could not load.', 'No se pudo cargar el vídeo.') + '</p>'); }, true);
      btn.replaceWith(v);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus();
      track('film_play', {});
    });
  }

  /* ---------- audience routing into the form ---------- */
  var form = d.getElementById('contact-form');
  function showCtx(val) {
    if (!form) return;
    [].forEach.call(form.querySelectorAll('[data-ctx]'), function (c) {
      var on = c.getAttribute('data-ctx') === val; c.hidden = !on;
      [].forEach.call(c.querySelectorAll('input,select'), function (i) { i.disabled = !on; });
    });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-audience]');
    if (!a || !form) return;
    var v = a.getAttribute('data-audience'), radio = form.querySelector('input[name="audience"][value="' + v + '"]');
    if (radio) { radio.checked = true; showCtx(v); }
  });
  if (form) {
    showCtx((form.querySelector('input[name="audience"]:checked') || {}).value || 'host');
    form.addEventListener('change', function (e) { if (e.target.name === 'audience') { showCtx(e.target.value); track('contact_type', { audience: e.target.value }); } });
  }

  /* ---------- forms: validation + async submit with states ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function check(field) {
    var i = field.querySelector('.input'); if (!i) return true;
    var v = i.value.trim(), ok = true;
    if (i.required && !v) ok = false;
    if (ok && i.type === 'email' && v && !emailRe.test(v)) ok = false;
    if (ok && i.tagName === 'TEXTAREA' && i.required && v.length < 10) ok = false;
    field.classList.toggle('invalid', !ok); i.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  function wire(f) {
    var started = false;
    var fields = [].slice.call(f.querySelectorAll('.field')).filter(function (x) { var i = x.querySelector('.input'); return i && i.required; });
    fields.forEach(function (fl) {
      var i = fl.querySelector('.input');
      i.addEventListener('blur', function () { if (i.value) check(fl); });
      i.addEventListener('input', function () { if (fl.classList.contains('invalid')) check(fl); });
    });
    f.addEventListener('input', function () { if (!started) { started = true; track('form_start', { form: f.getAttribute('name') }); } }, { once: true });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var okEl = f.querySelector('[data-ok]'), badEl = f.querySelector('[data-bad]'), sb = f.querySelector('[type="submit"]');
      okEl.hidden = true; badEl.hidden = true;
      var bad = fields.filter(function (fl) { return !check(fl); });
      if (bad.length) { bad[0].querySelector('.input').focus(); track('form_error', { form: f.getAttribute('name'), fields: bad.length }); return; }
      sb.setAttribute('aria-busy', 'true'); sb.disabled = true;
      var body = new URLSearchParams(new FormData(f)).toString();
      fetch(f.getAttribute('action') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
        .then(function (res) { if (!res.ok) throw new Error(res.status); })
        .then(function () {
          okEl.hidden = false; okEl.focus && okEl.focus();
          track('form_submit', { form: f.getAttribute('name'), audience: (f.querySelector('input[name="audience"]:checked') || {}).value || '' });
          f.reset(); if (f === form) showCtx('host');
        })
        .catch(function () { badEl.hidden = false; badEl.focus && badEl.focus(); track('form_error', { form: f.getAttribute('name'), type: 'network' }); })
        .then(function () { sb.removeAttribute('aria-busy'); sb.disabled = false; });
    });
  }
  [].forEach.call(d.querySelectorAll('form[data-netlify]'), wire);
})();

/* ---------- ZENTRIC assistant (chat). Needs /api/chat (Netlify function); hidden where it can't run. ---------- */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  if (/github\.io$/.test(location.hostname) || location.protocol === 'file:') return;
  var ES = (root.getAttribute('lang') || '').toLowerCase().indexOf('es') === 0;
  var L = function (en, es) { return ES ? es : en; };
  var hb = d.querySelector('.hdr .btn[href*="#contact"]');
  var contact = hb ? hb.getAttribute('href') : '#contact';
  var KEY = 'z-chat-' + (ES ? 'es' : 'en');
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch (e) { hist = []; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(hist.slice(-12))); } catch (e) {} };

  var ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  var fab = d.createElement('button');
  fab.type = 'button'; fab.className = 'zc-fab'; fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'zc');
  fab.innerHTML = ico + '<span>' + L('Ask ZENTRIC', 'Pregunte a ZENTRIC') + '</span>';
  var box = d.createElement('section');
  box.id = 'zc'; box.className = 'zc'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'zc-t');
  box.innerHTML =
    '<header class="zc-h"><div><p class="zc-t" id="zc-t">' + L('ZENTRIC assistant', 'Asistente de ZENTRIC') + '</p><p class="zc-s">' +
    L('AI answers from this site. Plant figures are modelled.', 'Respuestas con IA basadas en este sitio. Las cifras de la planta son modeladas.') +
    '</p></div><button type="button" class="zc-x" aria-label="' + L('Close', 'Cerrar') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>' +
    '<div class="zc-log" role="log" aria-live="polite"></div>' +
    '<div class="zc-sug"></div>' +
    '<form class="zc-f"><label class="sr" for="zc-in">' + L('Your question', 'Su pregunta') + '</label>' +
    '<textarea id="zc-in" rows="1" maxlength="1000" placeholder="' + L('Type your question', 'Escriba su pregunta') + '"></textarea>' +
    '<button type="submit" class="zc-go" aria-label="' + L('Send', 'Enviar') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
    '<p class="zc-foot">' + L('Want to talk to a person? ', '¿Prefiere hablar con una persona? ') + '<a href="' + contact + '">' + L('Use the contact form', 'Use el formulario de contacto') + '</a></p>';
  d.body.appendChild(box); d.body.appendChild(fab); root.classList.add('zc-on');

  var log = box.querySelector('.zc-log'), form = box.querySelector('.zc-f'), inp = box.querySelector('#zc-in'),
      go = box.querySelector('.zc-go'), sug = box.querySelector('.zc-sug');
  var busy = false;
  function bubble(role, text) {
    var p = d.createElement('p'); p.className = 'zc-m ' + (role === 'user' ? 'me' : 'ai'); p.textContent = text;
    log.appendChild(p); log.scrollTop = log.scrollHeight; return p;
  }
  function greet() {
    bubble('assistant', L('Hello. I can answer questions about the ZENTRIC plant, e-methanol and the rules that apply to it.',
      'Hola. Puedo responder preguntas sobre la planta ZENTRIC, el e-metanol y las normas que le aplican.'));
    var qs = ES ? ['¿Qué necesita mi sitio para una planta?', '¿Cuándo son las entregas?', '¿Qué es el e-metanol?']
                : ['What does my site need to host a plant?', 'When are deliveries?', 'What is e-methanol?'];
    sug.innerHTML = '';
    qs.forEach(function (q) { var b = d.createElement('button'); b.type = 'button'; b.textContent = q; b.addEventListener('click', function () { ask(q); }); sug.appendChild(b); });
  }
  hist.forEach(function (m) { bubble(m.role, m.content); });
  if (!hist.length) greet();

  function setOpen(o) {
    box.hidden = !o; fab.setAttribute('aria-expanded', String(o)); fab.classList.toggle('on', o);
    if (o) { inp.focus(); log.scrollTop = log.scrollHeight; } else fab.focus();
  }
  fab.addEventListener('click', function () { setOpen(box.hidden); });
  box.querySelector('.zc-x').addEventListener('click', function () { setOpen(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) setOpen(false); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); } });
  inp.addEventListener('input', function () { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });

  var FAIL = L('The assistant is not available right now. Please use the contact form and we will reply within two working days.',
    'El asistente no está disponible ahora. Use el formulario de contacto y le responderemos en dos días hábiles.');
  var BUSY = L('Too many questions in a short time. Please wait a minute and try again.',
    'Demasiadas preguntas en poco tiempo. Espere un minuto e inténtelo de nuevo.');
  function ask(q) {
    q = (q || '').trim(); if (!q || busy) return;
    busy = true; go.disabled = true; sug.innerHTML = ''; inp.value = ''; inp.style.height = 'auto'; inp.focus();
    bubble('user', q); hist.push({ role: 'user', content: q.slice(0, 1000) }); save();
    var out = bubble('assistant', ''); out.classList.add('wait');
    try { d.dispatchEvent(new CustomEvent('zentric:track', { detail: { event: 'chat_ask', props: {} } })); } catch (e) {}
    fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-12) }) })
      .then(function (r) {
        if (!r.ok || !r.body) throw new Error(r.status === 429 ? 'rate' : 'http');
        var rd = r.body.getReader(), dec = new TextDecoder(), txt = '';
        function pump() {
          return rd.read().then(function (c) {
            if (c.done) return txt;
            txt += dec.decode(c.value, { stream: true });
            out.classList.remove('wait'); out.textContent = txt.replace(/\n?\[error\]$/, ''); log.scrollTop = log.scrollHeight;
            return pump();
          });
        }
        return pump();
      })
      .then(function (txt) {
        txt = (txt || '').replace(/\n?\[error\]$/, '').trim();
        if (!txt) throw new Error('empty');
        out.textContent = txt; hist.push({ role: 'assistant', content: txt }); save();
      })
      .catch(function (err) {
        out.classList.remove('wait'); out.classList.add('err');
        out.textContent = err && err.message === 'rate' ? BUSY : FAIL;
        hist.pop(); save();
      })
      .then(function () { busy = false; go.disabled = false; });
  }
})();
