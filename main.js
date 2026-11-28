// Hero: las portadas se dispersan por el hero al pasar el mouse (o al tocar)
// y vuelven al abanico al salir del hero.
(function () {
  var zone = document.querySelector('[data-deck]');
  var hero = document.getElementById('top');
  if (!zone || !hero) return;
  var cards = Array.prototype.slice.call(zone.querySelectorAll('.deck-card'));
  var base = cards.map(function (c) {
    return { transform: c.style.transform, z: c.style.zIndex, left: parseFloat(c.style.left), top: parseFloat(c.style.top) };
  });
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
      c.style.transform = 'translate(' + x.toFixed(1) + '%, ' + y.toFixed(1) + '%) rotate(' + rnd(-14, 14).toFixed(1) + 'deg) scale(' + rnd(1.1, 1.22).toFixed(2) + ')';
      c.style.zIndex = String(Math.ceil(rnd(1, 5)));
    });
    zone.setAttribute('aria-pressed', 'true');
  }

  function gather() {
    if (!open) return;
    open = false;
    cards.forEach(function (c, i) { c.style.transform = base[i].transform; c.style.zIndex = base[i].z; });
    zone.setAttribute('aria-pressed', 'false');
  }

  zone.addEventListener('mouseenter', scatter);
  zone.addEventListener('click', function () { open ? gather() : scatter(); });
  hero.addEventListener('mouseleave', gather);
})();
