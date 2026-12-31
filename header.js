// Year-end sale: the switch and all its code live in sale.js (loaded here synchronously, before the page paints).
document.write('<script src="/sale.js?v=4"><\/script>');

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
    <div class="circle-marquee-content" translate="no">Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type Nomad Type  </div>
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
  <div class="nav-brand"><a href="./" translate="no">Nomad Type</a></div>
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
      <h2><a href="./" translate="no">Nomad Type</a></h2>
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
      <p>©<span translate="no"> Nomad Type</span>. All Rights Reserved 2026</p>
    </div>
  </div>
</div>

<!-- ====== COVER HEADER ====== -->
<header class="cover-header">
  <div class="parallax-content">
    <div class="cover-title" id="coverTitleContainer" translate="no">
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


/* Meta pixel for the ads (22.12.2026): every page that loads header.js also loads pixel.js */
(function(){var s=document.createElement("script");s.src="/pixel.js";s.async=true;document.head.appendChild(s);})();
