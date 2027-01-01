/* New year fireworks on the homepage (Nir 2027-01-01): small white cubes, in front of the tiles.
   An opening of about 7 seconds -> silence -> one big burst in the middle -> then a small one now and then at the sides.
   Shows in the normal HAPPY NEW YEAR state and for the private 48-hour link (?trial=extra) alike.
   Stops by itself on Sunday 3.1.2027 00:00 in Israel, together with the yellow bar. ?now=2027-01-03T00:00:00Z previews that. */
(function () {
  var END = Date.UTC(2027, 0, 2, 22, 0, 0);
  var nowQ = Date.parse(new URLSearchParams(location.search).get('now') || ''), shift = isNaN(nowQ) ? 0 : nowQ - Date.now();
  function over() { return Date.now() + shift >= END; }
  if (over()) return;

  var css = document.createElement('style');
  css.textContent = '#ntFireworks{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100lvh;pointer-events:none;z-index:900}' +
    'a.nt-sale-bar,.nt-badge{cursor:pointer!important}';
  document.head.appendChild(css);
  var cv = document.createElement('canvas'); cv.id = 'ntFireworks'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var g = cv.getContext('2d'), W = 0, H = 0, D = 1;
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 3), w = cv.clientWidth, h = cv.clientHeight;
    if (d === D && w === W && h === H) return;
    D = d; W = w; H = h; cv.width = W * D; cv.height = H * D;
  }
  size(); window.addEventListener('resize', size);

  var items = [], queue = [], now = 0, last = 0, raf = 0, side = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function phone() { return W < 769; }

  // rockets leave the yellow bar; phones have the round badge instead, so there they leave the bottom of the screen
  function floor() {
    var bar = document.getElementById('ntSaleBar'), r = bar && bar.getBoundingClientRect();
    return r && r.height ? r.top : H;
  }
  // k: 'big' = the one in the middle, a number = a smaller burst
  function rocket(x, y, x0, k) {
    var y0 = floor();
    items.push({ t0: now, k: k, life: (0.55 + 0.5 * (y0 - y) / H) * (k === 'big' ? 1.25 : 1), x: x, y: y, x0: x0 == null ? x + rnd(-0.06, 0.06) * W : x0, y0: y0 });
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function burst(x, y, k) {
    var big = k === 'big', R = big ? Math.min(W * 0.72, H * 0.6) : Math.max(130, Math.min(W, H) * rnd(0.24, 0.36)) * (k || 1);
    var rings = big ? [[12, 0.2, 1], [22, 0.4, 1], [32, 0.6, 1], [44, 0.8, 1], [56, 1, 1]] : [[10, 0.34, 0.8], [18, 0.68, 0.9], [26, 1, 1]];
    var a0 = rnd(0, 6.28), parts = [];
    rings.forEach(function (r, ri) {
      for (var i = 0; i < r[0]; i++) {
        var a = a0 + ri * 0.2 + i / r[0] * Math.PI * 2;
        parts.push({ cx: Math.cos(a), cy: Math.sin(a), r: R * r[1] * rnd(0.94, 1.06), s: r[2], life: rnd(0.85, 1) });
      }
    });
    items.push({ t0: now, life: big ? 3.2 : 2.1, grav: 46 * (phone() ? 0.72 : 1) * (big ? 0.35 : 1), x: x, y: y, parts: parts });
  }

  // always solid white: size and place sit on whole screen pixels, so a shrinking cube never gets a see-through edge
  function square(x, y, z) {
    var n = Math.round(z * D); if (n < 1) return;
    g.fillRect(Math.round(x * D - n / 2), Math.round(y * D - n / 2), n, n);
  }
  function draw(o, t) {
    if (!o.parts) { // on its way up
      var e = 1 - Math.pow(1 - Math.min(1, t / o.life), 2.2), y = o.y0 + (o.y - o.y0) * e;
      if (y < o.y0 - 4) square(o.x0 + (o.x - o.x0) * e, y, phone() ? 2.5 : 4);
      return;
    }
    var out = 1 - Math.exp(-3.2 * t), z = phone() ? 2.25 : 4; // phones: half size (Nir 01-01)
    o.parts.forEach(function (p) {
      var u = t / (o.life * p.life); if (u > 1) return;
      var sc = Math.min(1, t / 0.14) * (u < 0.55 ? 1 : Math.pow(1 - (u - 0.55) / 0.45, 0.8)); // no fading, they shrink away
      square(o.x + p.cx * p.r * out, o.y + p.cy * p.r * out + o.grav * t * t, z * p.s * Math.min(1, sc * 1.3));
    });
  }
  function frame(ms) {
    now += Math.min(0.05, last ? (ms - last) / 1000 : 0); last = ms;
    while (queue.length && queue[0][0] <= now) { var s = queue.shift(); if (s[1] === 'go') ambient(); else rocket(s[1] * W, s[2] * H, s[3] && s[1] * W, s[3]); }
    g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff';
    items.slice().forEach(function (o) {
      var t = now - o.t0;
      if (t < o.life) return draw(o, t);
      items.splice(items.indexOf(o), 1); if (!o.parts) burst(o.x, o.y, o.k);
    });
    raf = items.length || queue.length ? requestAnimationFrame(frame) : 0;
  }

  function show() {
    queue = [[0.2, .5, .3], [1.0, .2, .36], [1.5, .8, .26], [2.3, .36, .2], [2.5, .66, .42], [3.4, .12, .24], [3.55, .88, .38],
      [4.3, .5, .2], [4.45, .26, .42], [4.55, .74, .42], [4.7, .1, .2], [4.8, .9, .2]].map(function (s) { return [now + s[0], s[1] + rnd(-.03, .03), s[2] + rnd(-.03, .03)]; });
    queue.push([now + 9, .5, phone() ? .36 : .42, 'big'], [now + 11, 'go']);
    if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
  }
  function ambient() {
    setTimeout(function () {
      if (over()) return;
      var foot = document.getElementById('footer-container');
      // rests while the tab is hidden or the visitor is down at the footer
      if (!document.hidden && !(foot && foot.getBoundingClientRect().top < H * 0.5)) {
        side = 1 - side;
        var x = phone() ? rnd(.1, .4) : rnd(.05, .12); // wide screens: the black margins next to the tiles
        rocket((side ? x : 1 - x) * W, (phone() ? rnd(.1, .24) : rnd(.18, .58)) * H, null, 0.7);
      }
      ambient();
    }, rnd(3500, 7500));
  }

  // a click on empty black sends one there; the yellow bar or badge sends three
  var down = null;
  document.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
  document.addEventListener('pointerup', function (e) {
    if (!down || over() || e.button || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || !e.target.closest) return;
    if (e.target.closest('#ntSaleBar, #ntBadge')) {
      [0, 1, 2].forEach(function (i) { setTimeout(function () { rocket((.2 + .3 * i + rnd(-.06, .06)) * W, rnd(.18, .42) * H, e.clientX); }, i * 140); });
    } else if (!e.target.closest('a, button, input, .sticky-green-circle, .mobile-hamburger-circle, .mobile-menu-nav, #footer-container')) {
      rocket(e.clientX, Math.min(e.clientY, floor() - 60));
    }
  });

  if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) setTimeout(show, 1200);
})();
