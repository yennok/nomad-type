// Year-end sale: pages without header.js still get the sale bar and badge (sale.js skips itself if header.js loaded it).
(function () { if (window.__ntSaleLoaded) return; var s = document.createElement('script'); s.src = '/sale.js?v=3'; document.head.appendChild(s); })();
// Footer HTML content as a string
const footerHTML = `
<!-- ====== MULTILINGUAL MARQUEE (BOTTOM) ====== -->
<div class="multilingual-marquee image-marquee">
  <div class="marquee-container bottom">
    <div class="marquee-content">
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/sugar" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Sugar-Display.png" alt="Sugar Display">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/sugar" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Sugar-Text.png" alt="Sugar Text">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/safra" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Safra.png" alt="Safra">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/werd" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Werd.png" alt="Werd">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/middle-east" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Middle-East.png" alt="Middle East">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/the-bizarre" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/The-Bizarre-Beta.png" alt="The Bizarre Beta">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/dear-ai" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Dear-AI-Beta.png" alt="Dear AI Beta">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/yeffe" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Yeffe.png" alt="Yeffe">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/spitz" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Romanisch-Spitz.png" alt="Romanisch Spitz">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kaldanit" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Kaladnit.png" alt="Kaldanit">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kilo-display" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/KILO-Display.png" alt="Kilo Display">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kilo-text" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/KILO-text.png" alt="Kilo Text">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/sugar" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Sugar-Display.png" alt="Sugar Display">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/sugar" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Sugar-Text.png" alt="Sugar Text">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/safra" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Safra.png" alt="Safra">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/werd" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Werd.png" alt="Werd">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/middle-east" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Middle-East.png" alt="Middle East">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/the-bizarre" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/The-Bizarre-Beta.png" alt="The Bizarre Beta">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/dear-ai" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Dear-AI-Beta.png" alt="Dear AI Beta">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/yeffe" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Yeffe.png" alt="Yeffe">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/spitz" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Romanisch-Spitz.png" alt="Romanisch Spitz">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kaldanit" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/Kaladnit.png" alt="Kaldanit">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kilo-display" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/KILO-Display.png" alt="Kilo Display">
        </a>
      </span>
      <span class="marquee-img">
        <a href="https://www.nomad-type.com/kilo-text" class="marquee-link">
          <img src="https://www.nomad-type.com/assets/font-marquee/KILO-text.png" alt="Kilo Text">
        </a>
      </span>
    </div>
  </div>
</div>

<!-- ====== FOOTER CONTENT ====== -->
<section class="footer-content-section">
  <div class="footer-content-wrapper">
    <div class="footer-column">
      <h3 translate="no">Nomad Type</h3>
      <p><span translate="no">Nomad Type </span>is an independent type foundry exploring multilingual design across Hebrew, Arabic, and Latin scripts. We create typefaces that balance cultural authenticity with contemporary use, bridging writing systems through research and craft.</p>
    </div>
    <div class="footer-column">
      <h3>Licensing</h3>
      <p>Licensing should be straightforward. Download a free trial to test our fonts, and when it's time to publish, choose the license that fits your needs — desktop, web, or app. From students to studios, we keep it clear and fair so you can focus on your work.</p>
    </div>
    <div class="footer-column">
      <h3>Collaborations</h3>
      <p>We're always open to conversations with fellow type designers — whether it's about multilingual design, sharing questions, or exploring collaboration. Feel free to reach out at<span translate="no"> </span><a href="mailto:mail@nomad-type.com" translate="no" dir="ltr" style="white-space: nowrap;">mail@nomad-type.com</a>.</p>
    </div>
  </div>
</section>

<!-- ====== FOOTER NAVIGATION ====== -->
<nav class="footer-nav">
  <div class="footer-nav-wrapper">
    <a href="https://www.nomad-type.com/" class="footer-nav-link">Typefaces</a>
    <a href="https://www.nomad-type.com/journal/" class="footer-nav-link">Journal</a>
    <a href="https://www.nomad-type.com/trial-fonts" class="footer-nav-link">Trial Fonts</a>
    <a href="https://www.nomad-type.com/licensing" class="footer-nav-link">Licensing</a>
    <a href="https://www.nomad-type.com/about" class="footer-nav-link">About</a>
    <a href="https://www.nomad-type.com/faq" class="footer-nav-link">FAQ</a>
    <a href="https://www.nomad-type.com/terms" class="footer-nav-link">Terms</a>
    <a href="https://www.linkedin.com/in/yennok/" target="_blank" class="footer-linkedin-btn">Linkedin</a>
  </div>
</nav>

<!-- ====== FOOTER ====== -->
<footer class="footer">
  <div class="footer-content">
    <div class="footer-left">
      ©<span translate="no"> Nomad Type</span>. All Rights Reserved ${new Date().getFullYear()}
    </div>
    <div class="footer-right">
      Typefaces in Use:<span translate="no"> Safra Sans/Mono</span>
    </div>
  </div>
</footer>
`;

// Load footer component
function loadFooter(fontName = 'Safra') {
  const footerContainer = document.getElementById('footer-container');

  if (footerContainer) {
    footerContainer.innerHTML = footerHTML;
    
    // Font name is always "Safra Sans/Mono" (site UI fonts) - no longer dynamic
    
    // Re-initialize marquee and carousel after loading
    setTimeout(() => {
      // Re-initialize draggable marquee
      if (typeof initDraggableMarquee === 'function') {
        initDraggableMarquee();
      }
      
      // Re-initialize regular marquee if needed
      if (typeof initMarquee === 'function') {
        initMarquee();
      }
    }, 100);
  }
}

