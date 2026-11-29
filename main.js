// Hero: las portadas se dispersan por el hero al pasar el mouse (o al tocar),
// la que tiene el mouse encima pasa al frente, y vuelven al abanico
// apenas el mouse sale de las portadas.
(function () {
  var zone = document.querySelector('[data-deck]');
  if (!zone) return;
  var cards = Array.prototype.slice.call(zone.querySelectorAll('.deck-card'));
  var base = cards.map(function (c) {
    return { transform: c.style.transform, z: c.style.zIndex, left: parseFloat(c.style.left), top: parseFloat(c.style.top) };
  });
  var scatterZ = base.map(function (b) { return b.z; });
  var open = false;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function scatter() {
    if (open) return;
    open = true;
    var zones = [[-170, -125, -62, -32], [-150, -100, 52, 88], [-70, -20, -70, -42], [-5, 24, 18, 46]];
    for (var i = zones.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = zones[i]; zones[i] = zones[j]; zones[j] = t;
    }
    cards.forEach(function (c, i) {
      var z = zones[i], b = base[i];
      var x = rnd(z[0], z[1]) - (b.left - 3) * 1.4;
      var y = rnd(z[2], z[3]) - (b.top - 30) * 1.6;
      c.style.transitionDelay = (i * 0.06) + 's';
      c.style.transform = 'translate(' + x.toFixed(1) + '%, ' + y.toFixed(1) + '%) rotate(' + rnd(-14, 14).toFixed(1) + 'deg) scale(' + rnd(1.1, 1.22).toFixed(2) + ')';
      scatterZ[i] = String(Math.ceil(rnd(1, 5)));
      c.style.zIndex = scatterZ[i];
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

  function front(card) {
    cards.forEach(function (c, i) { c.style.zIndex = open ? scatterZ[i] : base[i].z; });
    card.style.zIndex = '20';
  }

  zone.addEventListener('mouseenter', scatter);
  // Las portadas están dentro de la zona: sacar el mouse de todas ellas cierra.
  zone.addEventListener('mouseleave', gather);
  zone.addEventListener('click', function () { open ? gather() : scatter(); });
  cards.forEach(function (c) { c.addEventListener('mouseenter', function () { front(c); }); });
})();
