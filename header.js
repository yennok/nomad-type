// ====== YEAR-END SALE SKIN (Nir 12-16) ======
// One switch for every font page: the cover takes the two colors its tile has on the sale homepage
// (hamra palette). SALE_SKIN_ON = false keeps every page exactly as it is today.
// Test without switching: add ?sale=1 to any font page URL (?sale=0 forces it off).
(function () {
  var SALE_SKIN_ON = false;
  var q = new URLSearchParams(location.search).get('sale');
  if (q === '1') SALE_SKIN_ON = true;
  if (q === '0') SALE_SKIN_ON = false;
  if (!SALE_SKIN_ON) return;
  // Store pages read this: sale price in the Buy panel + SALE50 sent to Stripe (EUR and ILS)
  window.NT_SALE = { on: true, percent: 50, promoCode: 'SALE50', ilLive: true }; // ilLive: Israeli checkout worker has the fonts in SALE_FONTS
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
      b.style.setProperty('--sale-bg', P[0]);
      b.style.setProperty('--sale-ink', P[1]);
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
      addNote(k);
      return;
    }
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
      '@font-face{font-family:"Safra Sans Condensed";src:url("fonts/SafraSansCondensed-sale-bar.woff2?v=2") format("woff2");font-display:block}' +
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
    var s = document.createElement('style'); s.id = 'ntYSaleBarCss'; s.textContent = css; document.head.appendChild(s);
    function build() {
      if (document.getElementById('ntysBar')) return;
      var bar = document.createElement('div'); bar.className = 'ntys-bar'; bar.id = 'ntysBar';
      bar.setAttribute('role', 'note'); bar.setAttribute('aria-label', 'End of year sale, 50% off');
      var track = document.createElement('div'); track.className = 'ntys-track';
      var a = document.createElement('span'), b = document.createElement('span');
      track.appendChild(a); track.appendChild(b); bar.appendChild(track); document.body.appendChild(bar);
      document.body.classList.add('nt-ysale');
      var unit = 'END OF YEAR SALE \u2192 50% OFF \u2192 nomad-type.com \u2192 ';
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
      var box = document.createElement('div'); box.className = 'ntys-badge'; box.setAttribute('aria-hidden', 'true');
      var svg = document.createElementNS(NS, 'svg'), disc = document.createElementNS(NS, 'circle'), g = document.createElementNS(NS, 'g');
      var path = document.createElementNS(NS, 'path'), text = document.createElementNS(NS, 'text'), tp = document.createElementNS(NS, 'textPath');
      g.setAttribute('class', 'ntys-spin'); path.setAttribute('id', 'ntysPath'); path.setAttribute('fill', 'none');
      var badgeUnit = 'END OF YEAR \u2192 SALE 50% OFF \u2192 '; // Nir 12-16: no web address on the badge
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

// Header HTML content as a string
const headerHTML = `
<!-- ====== STICKY TOP SECTION ====== -->
<div class="sticky-top-section">
  <div class="svg-shape left"></div>
  <div class="svg-shape center"></div>
  <div class="svg-shape right"></div>
</div>

<!-- ====== STICKY GREEN LINE ====== -->
<div class="sticky-green-line"></div>

<!-- ====== STICKY GREEN CIRCLE ====== -->
<div class="sticky-green-circle">
  <div class="circle-marquee">
    <div class="circle-marquee-content">Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type  </div>
  </div>
  <div class="menu-background">
    <div class="menu-items">
      <a href="./" class="menu-item">Typefaces</a>
      <a href="journal/" class="menu-item">Journal</a>
      <a href="about" class="menu-item">About</a>
    </div>
  </div>
  <div class="circle-hamburger"></div>
</div>

<!-- ====== STICKY NAVIGATION MENU ====== -->
<nav class="sticky-nav">
  <div class="nav-brand"><a href="./">Nomad Type</a></div>
  <div class="nav-links">
    <a href="./" class="nav-link">Typefaces</a>
    <a href="journal/" class="nav-link">Journal</a>
    <a href="about" class="nav-link">About</a>
  </div>
</nav>

<!-- ====== MOBILE HAMBURGER CIRCLE ====== -->
<div class="mobile-hamburger-circle" id="mobileHamburgerCircle"></div>

<!-- ====== MOBILE OVERLAY MENU ====== -->
<div class="mobile-overlay" id="mobileOverlay">
  <div class="mobile-overlay-content">
    <div class="mobile-menu-header">
      <h2><a href="./">Nomad Type</a></h2>
      <button class="close-btn" id="closeMobileMenu"></button>
    </div>
    <nav class="mobile-menu-nav">
      <a href="./" class="mobile-menu-link">Typefaces</a>
      <a href="journal/" class="mobile-menu-link">Journal</a>
      <a href="trial-fonts" class="mobile-menu-link">Trial Fonts</a>
      <a href="licensing" class="mobile-menu-link">Licensing</a>
      <a href="about" class="mobile-menu-link">About</a>
      <a href="faq" class="mobile-menu-link">FAQ</a>
    </nav>
    <div class="mobile-menu-footer">
      <p>© Nomad Type. All Rights Reserved 2026</p>
    </div>
  </div>
</div>

<!-- ====== COVER HEADER ====== -->
<header class="cover-header">
  <div class="parallax-content">
    <div class="cover-title" id="coverTitleContainer">
      <!-- Title will be inserted here dynamically -->
    </div>
  </div>
</header>

<!-- ====== STICKY BUTTONS ====== -->
<div class="cover-buttons">
  <button class="btn btn-primary" id="trialBtn">Download Trial</button>
  <button class="btn btn-secondary" id="buyBtn">Buy Now</button>
</div>
`;

// Load header component
function loadHeader(titleHTML = '') {
  const headerContainer = document.getElementById('header-container');
  
  if (headerContainer) {
    headerContainer.innerHTML = headerHTML;
    
    // Set the cover title with pure HTML
    const coverTitleContainer = document.getElementById('coverTitleContainer');
    if (coverTitleContainer && titleHTML) {
      coverTitleContainer.innerHTML = titleHTML;
    }
  }
}

