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

  // Centros de destino como fracción del hero (escritorio): una grilla 2 x 2 corrida, para que
  // apenas se toquen.
  var C = [[0.2, 0.35], [0.62, 0.31], [0.4, 0.75], [0.82, 0.71]];
  for (var i = C.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = C[i]; C[i] = C[j]; C[j] = t; }
  var jitter = cards.map(function () { return { x: rnd(-20, 20), y: rnd(-16, 16), r: rnd(-7, 7), s: rnd(1.38, 1.42), z: Math.ceil(rnd(1, 5)) }; });

  function build() {
    var hr = hero.getBoundingClientRect(), zr = zone.getBoundingClientRect();
    var narrow = hr.width < 900;
    return cards.map(function (c, i) {
      var cx = zr.left - hr.left + c.offsetLeft + c.offsetWidth / 2;
      var cy = zr.top - hr.top + c.offsetTop + c.offsetHeight / 2;
      var j = jitter[i], tx, ty, s;
      if (narrow) {
        // En pantallas angostas se abren dentro de la zona de las portadas.
        tx = zr.left - hr.left + zr.width * (C[i][0] < 0.5 ? 0.3 : 0.7);
        ty = zr.top - hr.top + zr.height * (C[i][1] < 0.5 ? 0.3 : 0.72);
        s = 1.04;
      } else {
        tx = C[i][0] * hr.width + j.x;
        ty = C[i][1] * hr.height + j.y;
        s = j.s;
      }
      return 'translate(' + (tx - cx).toFixed(0) + 'px, ' + (ty - cy).toFixed(0) + 'px) rotate(' + j.r.toFixed(1) + 'deg) scale(' + s.toFixed(2) + ')';
    });
  }

  function scatter() {
    clearTimeout(timer);
    if (open) return;
    open = true;
    layout = layout || build();
    cards.forEach(function (c, i) {
      c.style.transitionDelay = (i * 0.05) + 's';
      c.style.transform = layout[i];
      c.style.zIndex = String(jitter[i].z);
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
  document.querySelectorAll('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (a.getAttribute('aria-current') === 'true') { e.preventDefault(); return; }
      var cur = null;
      anchors.forEach(function (el) { if (el.getBoundingClientRect().top <= 120) cur = el; });
      var data = { id: cur ? cur.id : null, off: cur ? cur.getBoundingClientRect().top : 0, y: window.scrollY };
      try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (err) {}
      if (!('onpagereveal' in window)) {
        e.preventDefault();
        document.documentElement.classList.add('leaving');
        setTimeout(function () { location.href = a.href; }, 280);
      }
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
