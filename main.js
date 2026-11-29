// Hero: al pasar el mouse (o tocar) las portadas se reparten por todo el hero,
// más grandes y apenas superpuestas. Se quedan quietas hasta que el mouse sale del hero.
(function () {
  var zone = document.querySelector('[data-deck]');
  if (!zone) return;
  var cards = Array.prototype.slice.call(zone.querySelectorAll('.deck-card'));
  var base = cards.map(function (c) {
    return { transform: c.style.transform, z: c.style.zIndex, left: parseFloat(c.style.left), top: parseFloat(c.style.top) };
  });
  var open = false;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function scatter() {
    if (open) return;
    open = true;
    // Posiciones de destino medidas con la zona a su ancho de escritorio (tarjeta 381 x 286 px):
    // dos portadas sobre el texto y dos a la derecha, con un poco de azar.
    var w = zone.getBoundingClientRect().width / 595;
    var T = [[-700, -50], [-560, 290], [-170, -30], [170, 270]];
    for (var i = T.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = T[i]; T[i] = T[j]; T[j] = t;
    }
    cards.forEach(function (c, i) {
      var b = base[i];
      var bx = b.left * 5.95, by = b.top * 5.47;
      var x = (T[i][0] + rnd(-30, 30) - bx) / 381 * 100;
      var y = (T[i][1] + rnd(-25, 25) - by) / 286 * 100;
      var s = rnd(1.2, 1.24);
      if (w < 0.9) { x = x * 0.35; y = y * 0.6; s = 1.08; } // en pantallas angostas se abren menos
      c.style.transitionDelay = (i * 0.06) + 's';
      c.style.transform = 'translate(' + x.toFixed(1) + '%, ' + y.toFixed(1) + '%) rotate(' + rnd(-9, 9).toFixed(1) + 'deg) scale(' + s.toFixed(2) + ')';
      c.style.zIndex = String(Math.ceil(rnd(1, 5)));
    });
    zone.setAttribute('aria-pressed', 'true');
  }

  function gather() {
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
  var hero = zone.closest('section') || zone;
  hero.addEventListener('mouseleave', gather);
  zone.addEventListener('click', function () { open ? gather() : scatter(); });
})();
