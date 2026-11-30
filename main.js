// Hero: al pasar el mouse por las portadas se reparten por el hero, más grandes y apenas
// superpuestas. Se quedan quietas mientras el mouse está sobre ellas y vuelven al abanico
// poco después de salir (el margen evita que se cierren al cruzar el hueco entre dos).
(function () {
  var zone = document.querySelector('[data-deck]');
  if (!zone) return;
  var hero = zone.closest('section') || zone.parentNode;
  var cards = Array.prototype.slice.call(zone.querySelectorAll('.deck-card'));
  var base = cards.map(function (c) { return { transform: c.style.transform, z: c.style.zIndex }; });
  var open = false, timer = null, layout = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // Cada portada se abre hacia su propio lado: las dos de arriba quedan arriba y las dos de
  // abajo, abajo; cada fila se reparte a lo ancho y conserva su altura, sin salirse de la pantalla.
  var S = 1.26;
  var jitter = cards.map(function () { return { x: rnd(-16, 16), y: rnd(-8, 0), r: rnd(-5, 5), z: Math.ceil(rnd(1, 5)) }; });

  function build() {
    var hr = hero.getBoundingClientRect(), zr = zone.getBoundingClientRect();
    var narrow = hr.width < 900;
    var nav = hero.querySelector('nav');
    var top = nav ? nav.getBoundingClientRect().bottom - hr.top : 80;
    var bottom = Math.min(hr.height, window.innerHeight - hr.top);
    var pos = cards.map(function (c, i) {
      return { i: i, cx: zr.left - hr.left + c.offsetLeft + c.offsetWidth / 2, cy: zr.top - hr.top + c.offsetTop + c.offsetHeight / 2, h: c.offsetHeight };
    });
    var byY = pos.slice().sort(function (a, b) { return a.cy - b.cy; });
    var rows = [byY.slice(0, 2), byY.slice(2)];
    var X = narrow ? [[0.3, 0.7], [0.3, 0.7]] : [[0.2, 0.6], [0.4, 0.8]];
    var out = [];
    rows.forEach(function (row, r) {
      row.sort(function (a, b) { return a.cx - b.cx; }).forEach(function (p, k) {
        var j = jitter[p.i], s = narrow ? 1.04 : S, tx, ty;
        if (narrow) {
          tx = zr.left - hr.left + zr.width * X[r][k];
          ty = zr.top - hr.top + zr.height * (r ? 0.72 : 0.3);
        } else {
          var half = p.h * s * 0.55;
          tx = X[r][k] * hr.width + j.x;
          // la fila de arriba sube hasta el menú y la de abajo baja hasta el borde: se abren sin cambiar de lugar
          ty = r ? bottom - half - 12 + j.y : top + half + 8 + j.y;
        }
        out[p.i] = 'translate(' + (tx - p.cx).toFixed(0) + 'px, ' + (ty - p.cy).toFixed(0) + 'px) rotate(' + j.r.toFixed(1) + 'deg) scale(' + s.toFixed(2) + ')';
      });
    });
    return out;
  }

  function scatter() {
    clearTimeout(timer);
    if (open) return;
    open = true;
    layout = layout || build();
    cards.forEach(function (c, i) {
      c.style.transitionDelay = '0s'; // todas a la vez y a la misma velocidad
      c.style.transform = layout[i];
      // el orden de apilado no cambia: ninguna portada pasa al frente
    });
    zone.setAttribute('aria-pressed', 'true');
  }

  function gather() {
    clearTimeout(timer);
    if (!open) return;
    open = false;
    cards.forEach(function (c, i) {
      c.style.transitionDelay = '0s';
      c.style.transform = base[i].transform;
      c.style.zIndex = base[i].z;
    });
    zone.setAttribute('aria-pressed', 'false');
  }

  zone.addEventListener('mouseenter', scatter);
  zone.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(gather, 260); });
  hero.addEventListener('mouseleave', gather);
  zone.addEventListener('click', function () { open ? gather() : scatter(); });
  window.addEventListener('resize', function () { layout = null; if (open) { open = false; scatter(); } });
})();

// Aparición al hacer scroll.
(function () {
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('on'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
})();

// Preguntas: se abren y cierran con una transición de altura, de a una por vez.
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('details.faq'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.22,1,.36,1)';
  function animate(d, opening) {
    var a = d.querySelector('.faq-a');
    var from = d._anim ? a.offsetHeight : (opening ? 0 : a.offsetHeight);
    if (d._anim) d._anim.cancel();
    d._closing = !opening;
    if (reduce) { d.open = opening; return; }
    if (opening) d.open = true;
    var to = opening ? a.scrollHeight : 0;
    d._anim = a.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: opening ? 650 : 480, easing: EASE });
    d._anim.onfinish = function () { d._anim = null; if (!opening) d.open = false; };
  }
  items.forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (e) {
      e.preventDefault();
      var opening = !d.open || d._closing;
      if (opening) items.forEach(function (o) { if (o !== d && o.open && !o._closing) animate(o, false); });
      animate(d, opening);
    });
  });
})();

// Cambio de idioma: guarda en qué sección estabas y la otra versión abre en el mismo lugar,
// con un fundido (View Transitions donde el navegador lo soporta).
(function () {
  var KEY = 'bisagra-lang';
  var anchors = Array.prototype.slice.call(document.querySelectorAll('[id]'));
  document.querySelectorAll('a.lang-sw').forEach(function (a) {
    // precarga la otra versión apenas el mouse o el dedo se acerca, así el cambio es inmediato
    var pre = function () {
      if (a._pre) return; a._pre = true;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    };
    a.addEventListener('pointerenter', pre);
    a.addEventListener('touchstart', pre, { passive: true });
    a.addEventListener('focus', pre);
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var cur = null;
      anchors.forEach(function (el) { if (el.getBoundingClientRect().top <= 120) cur = el; });
      var data = { id: cur ? cur.id : null, off: cur ? cur.getBoundingClientRect().top : 0, y: window.scrollY };
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
      // recuerda el idioma elegido (un año): la redirección por país de Vercel lo respeta
      document.cookie = 'bisagra-lang=' + (/^\/en\//.test(a.getAttribute('href')) ? 'en' : 'es') + '; path=/; max-age=31536000; samesite=lax';
      a.setAttribute('data-on', a.getAttribute('data-on') === 'es' ? 'en' : 'es');
      if (!('onpagereveal' in window)) setTimeout(function () { document.documentElement.classList.add('leaving'); }, 120);
      // navega recién cuando la bolita terminó de llegar al otro idioma: así queda quieta ahí
      var thumb = a.querySelector('.lang-thumb'), gone = false;
      var go = function () { if (gone) return; gone = true; location.href = a.href; };
      if (thumb) thumb.addEventListener('transitionend', go, { once: true });
      setTimeout(go, 360);
    });
  });
  var raw = null;
  try { raw = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (err) {}
  if (!raw) return;
  try {
    var d = JSON.parse(raw);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    var el = d.id && document.getElementById(d.id);
    var y = el ? el.getBoundingClientRect().top + window.scrollY - d.off : d.y;
    window.scrollTo({ top: y, behavior: 'instant' });
  } catch (err) {}
})();
