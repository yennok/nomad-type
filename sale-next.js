/* Year-end sale (Nir 12-16): one switch for the whole site. Loaded by header.js (font pages, synchronously so
   the cover colors never flash) and by footer.js (every other page). SALE_SKIN_ON below is THE switch. */
// ====== YEAR-END SALE SKIN (Nir 12-16) ======
// One switch for every font page: the cover takes the two colors its tile has on the sale homepage
// (hamra palette). SALE_SKIN_ON = false keeps every page exactly as it is today.
// Test without switching: add ?sale=1 to any font page URL (?sale=0 forces it off).
(function () {
  if (window.__ntSaleLoaded) return; window.__ntSaleLoaded = true;
  var SALE_SKIN_ON = true; // ON since 16.12.2026 (Nir). Set false to end the sale.
  var q = new URLSearchParams(location.search).get('sale');
  // Auto-end (Nir 12-16): the sale stops at midnight in Israel, 31.12 to 1.1 (= 22:00 UTC, 23:00 Swiss; Nir 12-31), whatever the switch says.
  // ?now=2027-01-01T00:00:01Z previews the end; ?sale=1 still forces it on for testing.
  var SALE_END = Date.UTC(2026, 11, 31, 22, 0, 0);
  var nowQ = Date.parse(new URLSearchParams(location.search).get('now') || '');
  if ((isNaN(nowQ) ? Date.now() : nowQ) >= SALE_END) SALE_SKIN_ON = false;
  if (q === '1') SALE_SKIN_ON = true;
  if (q === '0') SALE_SKIN_ON = false;
  // New year weekend (Nir 12-31): for 48 hours after the sale the colors stay and the bar says HAPPY NEW YEAR, regular
  // prices. On Sunday 3.1.2027 00:00 in Israel (= 2.1 22:00 UTC) the site goes back to black and white by itself.
  var NY_END = Date.UTC(2027, 0, 2, 22, 0, 0), T0 = isNaN(nowQ) ? Date.now() : nowQ;
  var NY = !SALE_SKIN_ON && q !== '0' && T0 >= SALE_END && T0 < NY_END;
  // Private extension for people who asked for trials (Nir 12-30). One shared link: nomad-type.com/?trial=extra
  // The browser remembers it; after the public sale ends it keeps 50% for the same 48 hours.
  // Israeli prices only (Stripe is not touched), never on the guest fonts. The checkout worker has the same key and date.
  var EXT_KEY = 'extra', EXT_END = NY_END;
  var P0 = new URLSearchParams(location.search), shift = isNaN(nowQ) ? 0 : nowQ - Date.now();
  var IL = P0.get('il') === '1' || (P0.get('il') !== '0' && (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Jerusalem'; } catch (e) { return false; } })());
  var hasKey = P0.get('trial') === EXT_KEY;
  try { if (hasKey) localStorage.setItem('nt_trial_ext', EXT_KEY); else hasKey = localStorage.getItem('nt_trial_ext') === EXT_KEY; } catch (e) {}
  var guest = /^\/(test-)?(techno|dolomit)(\.html)?\/?$/.test(location.pathname);
  var EXT = NY && IL && hasKey && !guest;
  if (!SALE_SKIN_ON && !NY) return;
  var CLOCK_END = EXT ? EXT_END : SALE_END;
  // Store pages read this: sale price in the Buy panel + SALE50 sent to Stripe (EUR and ILS)
  if (SALE_SKIN_ON || EXT) window.NT_SALE = { on: true, percent: 50, promoCode: 'SALE50', ilLive: true, ilKey: EXT ? EXT_KEY : '' }; // ilLive: Israeli checkout worker has the fonts in SALE_FONTS
  // body class -> [cover background, cover letters, accent]. Nir's picks from the sale-colors page, 16.12.2026
  // (the sale homepage keeps its own tile colors; these are the font pages only)
  var PAIRS = {
    'kaldanit-page':     ['#FF8AD8', '#A24B2A', '#2F5BFF'], // pink / hamra / blue
    'safra-page':        ['#FF3B21', '#E8FF3A', '#2F5BFF'], // red / yellow / blue
    'kilo-page':         ['#2F5BFF', '#FFFFFF', '#FF8AD8'], // blue / white / pink
    'spitz-page':        ['#7C8A2E', '#E8FF3A', '#FF3B21'], // olive / yellow / red
    'bizarre-page':      ['#A24B2A', '#E8FF3A', '#7C8A2E'], // hamra / yellow / olive
    'yeffe-page':        ['#7C8A2E', '#E8FF3A', '#FF8AD8'], // olive / yellow / pink
    'kilo-display-page': ['#2F5BFF', '#E8FF3A', '#FF8AD8'], // blue / yellow / pink
    'werd-page':         ['#2F5BFF', '#E8FF3A', '#FF3B21'], // blue / yellow / red
    'dear-ai-page':      ['#7C8A2E', '#E8FF3A', '#FF8AD8'], // olive / yellow / pink
    'sugar-page':        ['#FF3B21', '#E8FF3A', '#FF8AD8'], // red / yellow / pink
    'middle-east-page':  ['#E8FF3A', '#2F5BFF', '#FF3B21'], // yellow / blue / red
    'dolomit-page':      ['#FF8AD8', '#2F5BFF', '#FF3B21'] // pink / blue / red
    // Techno keeps its own two-color system.
  };
  function apply() {
    var b = document.body; if (!b) return;
    if (SALE_SKIN_ON || EXT) startClock();
    // Techno keeps its own colors, but takes the shared sale bar and badge (Nir 12-16)
    if (b.classList.contains('techno-page')) { addBar(); return; }
    for (var k in PAIRS) {
      if (!b.classList.contains(k)) continue;
      b.classList.add('nt-sale-skin');
      // Cover = [background, letters]. Accent (menus, checkboxes, button hovers) = the darker of the two
      // unless a third color is given (Nir 12-16). ?sk=BG.INK.ACCENT previews other colors (sale-colors page).
      var P = PAIRS[k].slice();
      var skq = new URLSearchParams(location.search).get('sk');
      if (skq && /^[0-9a-f]{6}(\.[0-9a-f]{6}){1,2}$/i.test(skq)) P = skq.split('.').map(function (h) { return '#' + h; });
      var lum = function (h) { var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), bl = parseInt(h.substr(5, 2), 16); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
      var accent = P[2] || (lum(P[0]) <= lum(P[1]) ? P[0] : P[1]);
      // One yellow everywhere (Nir 12-31): the wide-gamut yellow of the homepage tiles, not its paler sRGB version.
      var glow = function (c) { return c.toUpperCase() === '#E8FF3A' && window.CSS && CSS.supports('color', 'color(display-p3 1 1 1)') ? 'color(display-p3 0.9098 1 0.2275)' : c; };
      b.style.setProperty('--sale-bg', glow(P[0]));
      b.style.setProperty('--sale-ink', glow(P[1]));
      b.style.setProperty('--primary-color', accent);
      if (!document.getElementById('ntSaleSkinCss')) {
        var s = document.createElement('style'); s.id = 'ntSaleSkinCss';
        s.textContent =
          'body.nt-sale-skin .cover-header { background: var(--sale-bg) !important; }' +
          'body.nt-sale-skin .cover-header .cover-title, body.nt-sale-skin .cover-header .cover-title * { color: var(--sale-ink) !important; }' +
          'body.nt-sale-skin .cover-header .cover-title svg [fill]:not([fill="none"]) { fill: var(--sale-ink) !important; }';
        document.head.appendChild(s);
      }
      addBar();
      if (P[0].toUpperCase() === '#E8FF3A') whiteBadge();
      addNote(k);
      return;
    }
    // Every other page (about, FAQ, journal, trial fonts, licensing...) gets the bar and badge too (Nir 12-16: it's a campaign)
    addBar();
  }
  // Countdown (Nir 12-30): in the last 24 hours the bar stops running and shows the time left; on phones the badge
  // keeps its size and holds 50% OFF + the clock. Works on the shared bar and on the homepage's own bar.
  // ?cd=1 shows it early. Digits are the font's tabular set (tnum), so the clock never changes width.
  function startClock() {
    var DAY = 864e5, on = false;
    function left() { return CLOCK_END - Date.now() - shift; }
    function txt() {
      var t = Math.max(0, Math.floor(left() / 1000));
      return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(function (v) { return String(v).padStart(2, '0'); }).join(':');
    }
    function show() {
      var bar = document.getElementById('ntysBar') || document.getElementById('ntSaleBar');
      var badge = document.querySelector('.ntys-badge') || document.getElementById('ntBadge');
      var svg = badge && badge.querySelector('svg');
      if (!bar || !svg || !svg.getAttribute('width')) return; // not built yet, try on the next tick
      var s = document.createElement('style'); s.id = 'ntClockCss';
      s.textContent = '@font-face{font-family:"Safra Sans Condensed Clock";src:url("/fonts/SafraSansCondensed-clock.woff2?v=3") format("woff2");font-display:block}' +
        '.nt-cd .ntys-track,.nt-cd .nt-sale-track,.nt-cd svg g{display:none!important}' +
        '.nt-cd-row{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 27px}' +
        '.nt-cd .nt-cd-row span,.nt-cd .nt-cd-mid span{font-family:"Safra Sans Condensed Clock",sans-serif!important;color:#000!important;letter-spacing:.02em;white-space:pre;line-height:1;position:relative;top:-.04em;flex:none;width:auto!important;max-width:none!important}' +
        '.nt-cd .nt-cd-row span{font-size:38px}.nt-cd-row b{font:inherit;color:inherit;letter-spacing:inherit}' +
        '.nt-cd-mid{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}' +
        '.nt-cd .nt-cd-mid span{font-size:26px;line-height:.95;letter-spacing:0}' +
        '.nt-cd .nt-clock{font-variant-numeric:tabular-nums;font-feature-settings:"tnum"}';
      document.head.appendChild(s);
      var row = document.createElement('div'); row.className = 'nt-cd-row';
      row.innerHTML = (EXT ? '<span>50% OFF ALL FONTS</span><span>ENDS IN ' : '<span>50% OFF ALL FONTS</span><span>SALE ENDS IN ') + '<b class="nt-clock"></b></span>';
      bar.classList.add('nt-cd'); bar.appendChild(row);
      var mid = document.createElement('div'); mid.className = 'nt-cd-mid';
      mid.innerHTML = '<span>50% OFF</span><span class="nt-clock"></span>';
      badge.classList.add('nt-cd'); badge.appendChild(mid);
      on = true;
    }
    function tick() {
      if (left() <= 0) { clearInterval(iv); if (isNaN(nowQ) && q !== '1') location.reload(); return; } // sale over: fresh prices
      if (!on && (EXT || left() <= DAY || P0.get('cd') === '1')) show();
      if (on) { var t = txt(); document.querySelectorAll('.nt-clock').forEach(function (e) { if (e.textContent !== t) e.textContent = t; }); }
    }
    var iv = setInterval(tick, 200);
  }
  // Yellow cover (Nir 12-31): the phone badge is white while it sits on the cover, so it doesn't sink into the yellow.
  // Below the cover the page itself is white, so there it goes back to yellow.
  function whiteBadge() {
    var s = document.createElement('style'); s.id = 'ntWhiteBadgeCss';
    s.textContent = 'body.nt-white-badge .ntys-badge circle{fill:#fff!important}';
    document.head.appendChild(s);
    function put() {
      var h = document.querySelector('.cover-header'), g = document.querySelector('.ntys-badge'); if (!h || !g) return;
      var r = g.getBoundingClientRect();
      document.body.classList.toggle('nt-white-badge', h.getBoundingClientRect().bottom > r.top + r.height / 2);
    }
    document.body.classList.add('nt-white-badge');
    window.addEventListener('scroll', put, { passive: true }); window.addEventListener('resize', put);
  }
  // Update notes (Nir 12-16, Figma section 'Update stickers'): a white circle with black condensed type,
  // bottom-left corner of the cover. Same size as the phone sale badge (its diameter is copied into --ntys-d), same type size.
  var NOTES = { 'safra-page': ['NEW', 'VERSION', 'OUT'], 'middle-east-page': ['BOLD', 'COMING', 'SOON'] };
  function addNote(k) {
    var lines = NOTES[k]; if (!lines) return;
    var s = document.createElement('style'); s.id = 'ntysNoteCss';
    s.textContent = '.ntys-note{position:absolute;left:22px;bottom:24px;z-index:5;width:var(--ntys-d,104px);height:var(--ntys-d,104px);border-radius:50%;background:#fff;color:#000;display:flex;align-items:center;justify-content:center;text-align:center;font-family:"Safra Sans Condensed",sans-serif;font-size:27px;line-height:.9;letter-spacing:.01em;pointer-events:none}' +
      '.ntys-note span{display:block;position:relative;top:.04em}' +
      '@media (max-width:768px){.ntys-note{left:9px;bottom:10px}}';
    document.head.appendChild(s);
    function put() {
      var h = document.querySelector('.cover-header'); if (!h || document.getElementById('ntysNote')) return;
      var n = document.createElement('div'); n.className = 'ntys-note'; n.id = 'ntysNote'; n.setAttribute('aria-label', lines.join(' '));
      var sp = document.createElement('span'); sp.innerHTML = lines.join('<br>'); n.appendChild(sp); h.appendChild(n);
    }
    // The cover is built by the page after this runs (and may be rebuilt), so keep checking for a few seconds.
    var tries = 0, iv = setInterval(function () { put(); if (++tries > 40) clearInterval(iv); }, 250);
    put();
  }
  // The yellow sale bar, same as the sale homepage: Safra Sans Condensed, one continuous loop.
  // Desktop: bottom of the screen, 66px. Phone: bottom too, 40px, under the Trial/Buy buttons.
  // Layout rules follow techno.html's bar, scoped to body.nt-ysale so no other page is touched.
  function addBar() {
    var Y = '#E8FF3A';
    var css =
      '@font-face{font-family:"Safra Sans Condensed";src:url("/fonts/SafraSansCondensed-clock.woff2?v=3") format("woff2");font-display:block}' +
      'body.nt-ysale{--nt-sale-h:66px;padding-bottom:var(--nt-sale-h)}' +
      '.ntys-bar{position:fixed;left:0;right:0;bottom:0;height:var(--nt-sale-h);z-index:1001;background:' + Y + ';overflow:hidden}' +
      '@supports (color: color(display-p3 1 1 1)){.ntys-bar{background:color(display-p3 0.9098 1 0.2275)}}' +
      '.ntys-track{position:absolute;top:0;left:0;height:100%;display:flex;align-items:center;width:max-content!important;max-width:none!important;will-change:transform}' +
      '.ntys-track span{font-family:"Safra Sans Condensed",sans-serif;font-size:38px;letter-spacing:.02em;color:#000;white-space:pre;position:relative;top:-.04em;flex:none;max-width:none!important;width:auto!important}' +
      'body.nt-ysale .cover-header{height:calc(100vh - 120px - var(--nt-sale-h));height:calc(var(--vh,1vh)*100 - 120px - var(--nt-sale-h))}' +
      'body.nt-ysale .cover-buttons:not(.sticky){bottom:calc(29px + var(--nt-sale-h))}' +
      '.ntys-badge{position:fixed;right:27px;bottom:98px;z-index:1001;display:none;pointer-events:none}' +
      '.ntys-badge svg{display:block;overflow:visible}.ntys-badge circle{fill:' + Y + '}' +
      '@supports (color: color(display-p3 1 1 1)){.ntys-badge circle{fill:color(display-p3 0.9098 1 0.2275)}}' +
      '.ntys-badge text{fill:#000;font-family:"Safra Sans Condensed",sans-serif;font-size:18px;letter-spacing:.02em}' +
      '.ntys-spin{transform-origin:50% 50%;animation:ntysSpin 12s linear infinite}' +
      '@keyframes ntysSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
      '@media (prefers-reduced-motion: reduce){.ntys-spin{animation:none}}' +
      '@media (max-width:768px){' +
        // Phone (Nir 12-16): no bar; the round spinning badge instead, in Safra Sans Condensed
        'body.nt-ysale{--nt-sale-h:0px;padding-bottom:var(--nt-buttons-h,70px)}' +
        '.ntys-bar{display:none}.ntys-badge{display:block}' +
        'body.nt-ysale .cover-buttons{bottom:0!important}' +
        'body.nt-ysale .cover-header{height:calc(100vh - 40px - var(--nt-sale-h) - var(--nt-buttons-h,70px));height:calc(var(--vh,1vh)*100 - 40px - var(--nt-sale-h) - var(--nt-buttons-h,70px))}' +
      '}' +
      '@media (max-width:480px){body.nt-ysale .cover-header{height:calc(100vh - 20px - var(--nt-sale-h));height:calc(var(--vh,1vh)*100 - 106px - var(--nt-sale-h))}}';
    // Price tag in the Buy panel (Nir 12-16): the same yellow tag on every font page, set in Safra Sans Condensed
    css += 'body .ssv2-sale-tag, body .nt-sale-tag{background:' + Y + '!important;color:#000!important;font-size:0!important;padding:5px 8px!important;margin-left:8px!important;line-height:1!important;display:inline-block!important;vertical-align:middle!important;white-space:nowrap}' +
      // Nir 12-16: one wording everywhere, SALE 50% OFF; the caps sit on the optical middle of the tag
      'body .ssv2-sale-tag::before, body .nt-sale-tag::before{content:"SALE 50% OFF";font-family:"Safra Sans Condensed",sans-serif;font-size:17px;letter-spacing:.02em;line-height:1;display:block;position:relative;top:-.07em}' +
      '@supports (color: color(display-p3 1 1 1)){body .ssv2-sale-tag, body .nt-sale-tag{background:color(display-p3 0.9098 1 0.2275)!important}}';
    var s = document.createElement('style'); s.id = 'ntYSaleBarCss'; s.textContent = css; document.head.appendChild(s);
    function build() {
      // The homepage keeps its own bar. Techno and Dolomit also carry an old bar in their markup, which their own
      // script removes during the sale, so those two never skip.
      var own = document.getElementById('ntSaleBar'), bc = document.body.classList;
      if (document.getElementById('ntysBar') || (own && !bc.contains('techno-page') && !bc.contains('dolomit-page'))) return;
      var bar = document.createElement('div'); bar.className = 'ntys-bar'; bar.id = 'ntysBar'; bar.setAttribute('translate', 'no');
      bar.setAttribute('role', 'note'); bar.setAttribute('aria-label', NY && !EXT ? 'Happy new year' : 'End of year sale, 50% off');
      var track = document.createElement('div'); track.className = 'ntys-track';
      var a = document.createElement('span'), b = document.createElement('span');
      track.appendChild(a); track.appendChild(b); bar.appendChild(track); document.body.appendChild(bar);
      document.body.classList.add('nt-ysale');
      var unit = NY ? 'HAPPY NEW YEAR \u2192 ' : 'END OF YEAR SALE \u2192 50% OFF \u2192 nomad-type.com \u2192 ';
      function fill() {
        a.textContent = unit; var g = 0;
        while (a.scrollWidth < window.innerWidth && g++ < 60) a.textContent += unit;
        b.textContent = a.textContent;
      }
      var half = 0, x = 0, last = 0, SPEED = 60; // px per second
      function measure() { fill(); half = a.scrollWidth; }
      function step(t) {
        if (last) { x -= SPEED * (t - last) / 1000; if (half && -x >= half) x += half; }
        last = t; track.style.transform = 'translate3d(' + x + 'px,0,0)';
        requestAnimationFrame(step);
      }
      var ready = document.fonts ? document.fonts.load('38px "Safra Sans Condensed"').then(function () { return document.fonts.ready; }) : Promise.resolve();
      ready.then(function () {
        measure();
        if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) requestAnimationFrame(step);
      });
      window.addEventListener('resize', function () { measure(); });
      // Phone badge: the sentence wraps the circle exactly once (r = text width / 2pi), like the homepage badge
      var NS = 'http://www.w3.org/2000/svg';
      var box = document.createElement('div'); box.className = 'ntys-badge'; box.setAttribute('translate', 'no'); box.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg'), disc = document.createElementNS(NS, 'circle'), g = document.createElementNS(NS, 'g');
      var path = document.createElementNS(NS, 'path'), text = document.createElementNS(NS, 'text'), tp = document.createElementNS(NS, 'textPath');
      g.setAttribute('class', 'ntys-spin'); path.setAttribute('id', 'ntysPath'); path.setAttribute('fill', 'none');
      var badgeUnit = NY ? 'HAPPY NEW YEAR \u2192 HAPPY NEW YEAR \u2192 ' : 'END OF YEAR \u2192 SALE 50% OFF \u2192 '; // Nir 12-16: no web address on the badge
      tp.setAttribute('href', '#ntysPath'); tp.textContent = badgeUnit; text.setAttribute('xml:space', 'preserve');
      text.appendChild(tp); g.appendChild(path); g.appendChild(text); svg.appendChild(disc); svg.appendChild(g); box.appendChild(svg);
      document.body.appendChild(box);
      function drawBadge() {
        var ruler = document.createElement('span');
        ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-family:"Safra Sans Condensed",sans-serif;font-size:18px;letter-spacing:.02em;';
        ruler.textContent = badgeUnit; document.body.appendChild(ruler);
        var w = ruler.getBoundingClientRect().width; ruler.remove();
        var rT = w / (2 * Math.PI), R = rT + 20, size = Math.ceil(2 * R), c = size / 2;
        svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
        disc.setAttribute('cx', c); disc.setAttribute('cy', c); disc.setAttribute('r', R);
        path.setAttribute('d', 'M ' + c + ' ' + (c - rT) + ' a ' + rT + ' ' + rT + ' 0 1 1 -0.01 0');
        document.body.style.setProperty('--ntys-d', (2 * R) + 'px'); // update-note circle = sale badge size
      }
      ready.then(drawBadge);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  }
  if (document.body) apply(); else document.addEventListener('DOMContentLoaded', apply);
})();
// ====== END YEAR-END SALE SKIN ======
