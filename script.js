

    function updateFontTargets(targets, family, weight, style) {
      targets.forEach(el => { 
        el.style.fontFamily = family; 
        el.style.fontWeight = String(weight);
        el.style.fontStyle = style || 'normal';
      });
    }

    const KILO_PRESETS = {
      'KILO Super Narrow': 80,
      'KILO Narrow': 100,
      'KILO Compact': 140,
      'KILO Standard': 200
    };

    function initTypingControls() {
      // Guard: Only run if fontMap element exists (not on all pages)
      const fontMapEl = document.getElementById('fontMap');
      if (!fontMapEl) return;
      
      const fontMap = JSON.parse(fontMapEl.textContent);
      const isKiloDisplayPage = document.body.classList.contains('kilo-display-page');
      document.querySelectorAll('.type-tester').forEach(section => {
        const textArea = section.querySelector('.type-area');
        const size = section.querySelector('.size');
        const leading = section.querySelector('.leading');
        const spacing = section.querySelector('.spacing');
        const select = section.querySelector('.font-select');
        const alignWrap = section.querySelector('.align-buttons');
        const widthSlider = section.querySelector('.width');

        if (!textArea) return;

        // Disable spellcheck for all type-area elements
        textArea.setAttribute('spellcheck', 'false');

        // Init from computed styles
        const cs = getComputedStyle(textArea);
        size.value = parseFloat(cs.fontSize) || 40;
        leading.value = (parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1.2).toFixed(2);
        const ls = parseFloat(cs.letterSpacing);
        spacing.value = isNaN(ls) ? 0 : (ls / parseFloat(cs.fontSize)).toFixed(2);

        // Sliders - use setProperty with important flag to override CSS !important rules
        size.addEventListener('input', () => { 
          textArea.style.setProperty('font-size', size.value + 'px', 'important');
        });
        leading.addEventListener('input', () => { 
          textArea.style.setProperty('line-height', leading.value, 'important');
        });
        spacing.addEventListener('input', () => { 
          textArea.style.setProperty('letter-spacing', spacing.value + 'em', 'important');
        });

        // Variable width slider (for variable fonts with 'wdth' axis)
        if (widthSlider) {
          if (!widthSlider.value) {
            widthSlider.value = 100;
          }
          textArea.style.fontVariationSettings = `"wdth" ${widthSlider.value}`;
          widthSlider.addEventListener('input', () => {
            textArea.style.fontVariationSettings = `"wdth" ${widthSlider.value}`;
          });
        }
        
        // Font selector, apply both family and weight
        const applySelect = () => {
          const cfg = fontMap[select.value] || { family: 'sans-serif', weight: 400 };
          textArea.style.fontFamily = cfg.family;
          textArea.style.fontWeight = String(cfg.weight);
          textArea.style.fontStyle = cfg.style || 'normal';

          // Map a style preset to a wdth value and sync the slider.
          // Kilo Display keeps its own table; any other page can supply one by setting
          // window.NT_WIDTH_PRESETS = { '<option label>': <wdth>, ... } before this runs.
          const presets = isKiloDisplayPage ? KILO_PRESETS : window.NT_WIDTH_PRESETS;
          if (presets) {
            const presetWidth = presets[select.value];
            if (presetWidth !== undefined) {
              textArea.style.fontVariationSettings = `"wdth" ${presetWidth}`;
              if (widthSlider) {
                widthSlider.value = presetWidth;
              }
            }
          }
        };
        select.addEventListener('change', applySelect);
        applySelect();

        // Align buttons, delegation
        if (alignWrap) {
          alignWrap.addEventListener('click', e => {
            const btn = e.target.closest('.icon-btn');
            if (!btn) return;
            textArea.style.textAlign = btn.dataset.align || 'left';
            alignWrap.querySelectorAll('.icon-btn').forEach(b => b.classList.toggle('is-active', b === btn));
          });
        }

        // Direction auto detect on input
        const rtlRegex = /[\u0590-\u08FF]/; // Hebrew and Arabic ranges
        const updateDir = () => {
          const t = textArea.innerText.trim();
          const first = t.charAt(0);
          const dir = rtlRegex.test(first) ? 'rtl' : 'ltr';
          textArea.setAttribute('dir', dir);
        };
        textArea.addEventListener('input', updateDir);
        updateDir();
      });
    }

    function initGlyphGrid() {
      // Guard: Only run if required elements exist (not on all pages)
      const fontMapEl = document.getElementById('fontMap');
      const glyphMapEl = document.getElementById('glyphMap');
      const grid = document.getElementById('grid');
      const weightSel = document.getElementById('weight');
      
      if (!fontMapEl || !glyphMapEl || !grid || !weightSel) return;
      
      const preview = document.getElementById('preview');
      const details = document.getElementById('details');
      const fontMap = JSON.parse(fontMapEl.textContent);
      const glyphMap = JSON.parse(glyphMapEl.textContent);
      const isKiloDisplayPage = document.body.classList.contains('kilo-display-page');

      const key = 'Safra2';
      const chars = [...(glyphMap[key] || glyphMap.default || '')];
      grid.innerHTML = '';

      const digitCount = {};
      chars.forEach(ch => {
        const cell = document.createElement('div');
        cell.className = 'char-cell';
        cell.setAttribute('data-char', ch);
        // Tag numeric occurrences: first = lining (lf), second+ = oldstyle (osf)
        if (/^\d$/.test(ch)) {
          digitCount[ch] = (digitCount[ch] || 0) + 1;
          cell.classList.add(digitCount[ch] === 1 ? 'lf' : 'osf');
        }
        cell.addEventListener('mouseover', () => {
          if (preview) preview.setAttribute('data-preview', ch);
          if (details) {
            const code = ch.codePointAt(0);
            details.innerHTML = `Unicode decimal: ${code}<br>Unicode hex: ${code.toString(16).toUpperCase().padStart(4,'0')}<br>HTML entity: &#x${code.toString(16).toUpperCase()};`;
          }
        });
        grid.appendChild(cell);
      });
      
      // Debug: Log grid innerHTML to see what was created
      console.log('Grid innerHTML:', grid.innerHTML);

      const apply = () => {
        const cfg = fontMap[weightSel.value] || { family: 'sans-serif', weight: 400 };
        // Styles that share one variable font differ only by width (same tables as the type testers above)
        const presets = isKiloDisplayPage ? KILO_PRESETS : window.NT_WIDTH_PRESETS;
        const presetWidth = presets ? presets[weightSel.value] : null;
        const variation = presetWidth ? `"wdth" ${presetWidth}` : '';
        updateFontTargets(document.querySelectorAll('.char-cell'), cfg.family, cfg.weight, cfg.style);
        if (preview) { 
          preview.style.fontFamily = cfg.family; 
          preview.style.fontWeight = String(cfg.weight);
          preview.style.fontStyle = cfg.style || 'normal';
          if (variation) {
            preview.style.fontVariationSettings = variation;
          }
        }
        if (variation) {
          document.querySelectorAll('.char-cell').forEach(el => el.style.fontVariationSettings = variation);
        }
      };
      
      // Expose changeWeight function globally for custom dropdown
      window.changeWeight = (value) => {
        weightSel.value = value;
        apply();
      };
      
      weightSel.addEventListener('change', apply);
      apply();
    }

    // The big glyph used to be drawn with CSS ::before { content: attr(data-preview) }.
    // Safari does not repaint that reliably when the attribute changes: glyphs get cut off
    // and pieces of the previous glyph stay on screen. Mirror data-preview into a real
    // span instead, replaced on every change so Safari paints it fresh.
    function initPreviewGlyph() {
      document.querySelectorAll('.preview-box').forEach(box => {
        const render = () => {
          const span = document.createElement('span');
          span.className = 'preview-glyph';
          span.textContent = box.getAttribute('data-preview') || '';
          box.replaceChildren(span);
        };
        box.classList.add('has-glyph');
        render();
        new MutationObserver(render).observe(box, { attributes: true, attributeFilter: ['data-preview'] });
      });
    }

    function adjustPreviewHeight() {
  const sampleCell = document.querySelector('.char-cell');
  const preview = document.getElementById('preview');
  const leftPanel = document.querySelector('.left-panel');
  if (!sampleCell || !preview || !leftPanel) return;

  const cellHeight = sampleCell.offsetHeight;
  const width = window.innerWidth;
  let cellCount, panelWidth;

  if (width <= 600) {
    cellCount = 6;
    preview.style.width = '100%';
    leftPanel.style.width = '100%';
    const previewWidth = leftPanel.offsetWidth;
    const cellSize = previewWidth / cellCount;
    preview.style.height = `${cellSize * cellCount}px`;
  } else {
    cellCount = width <= 984 ? 3 : width <= 1305 ? 4 : 5;
    panelWidth = cellHeight * cellCount;
    preview.style.width = `${panelWidth}px`;
    preview.style.height = `${cellHeight * cellCount}px`;
    leftPanel.style.width = `${panelWidth}px`;
  }
}

function initParallax() {
  const coverTitle = document.querySelector('.cover-title');
  const secondaryBtn = document.querySelector('.btn-secondary');
  const coverHeader = document.querySelector('.cover-header');
  const buttons = document.querySelector('.cover-buttons');
  const stickyTopSection = document.querySelector('.sticky-top-section');
  const stickyGreenLine = document.querySelector('.sticky-green-line');
  const stickyGreenCircle = document.querySelector('.sticky-green-circle');
  const stickyNav = document.querySelector('.sticky-nav');
  
  // Only require essential elements
  if (!secondaryBtn || !coverHeader || !buttons) return;

  // Get all text elements dynamically
  const textElements = coverTitle ? coverTitle.querySelectorAll('div') : [];
  
  function updateParallax() {
    const scrolled = window.pageYOffset;
    
    // Apply parallax to each text element with different speeds
    textElements.forEach((element, index) => {
      // Calculate speed based on position: first element fastest, last element slowest
      const speedMultiplier = -0.6 + (index * 0.2); // -0.6, -0.4, -0.2, 0, 0.2, etc.
      const rate = scrolled * speedMultiplier;
      element.style.transform = `translateY(${rate}px)`;
    });
    
    // Add white background to secondary button when scrolled past cover
    const coverBottom = coverHeader.offsetTop + coverHeader.offsetHeight;
    if (scrolled > coverBottom) {
      secondaryBtn.classList.add('scrolled');
    } else {
      secondaryBtn.classList.remove('scrolled');
    }
    
    // Mobile: Fade out sticky buttons before scroll-buttons-section appears
    if (window.innerWidth <= 768) {
      const scrollButtonsSection = document.querySelector('.scroll-buttons-section');
      if (scrollButtonsSection) {
        const sectionTop = scrollButtonsSection.offsetTop;
        const scrollThreshold = sectionTop - 700; // Start fading 1000px before scroll-buttons-section appears
        
        // Debug logging
        // console.log('Mobile buttons debug:', {
        //   scrolled: scrolled,
        //   sectionTop: sectionTop,
        //   scrollThreshold: scrollThreshold,
        //   shouldFadeOut: scrolled >= scrollThreshold,
        //   buttonsOpacity: buttons.style.opacity
        // });
        
        if (scrolled >= scrollThreshold) {
          buttons.style.opacity = '0';
          buttons.style.pointerEvents = 'none';
        } else {
          buttons.style.opacity = '1';
          buttons.style.pointerEvents = 'auto';
        }
      }
    }
    
    // Simple sticky behavior: when buttons reach 29px from top, make them sticky
    const buttonsRect = buttons.getBoundingClientRect();
    const headerRect = coverHeader.getBoundingClientRect();
    
    // Check if header is visible (gray area appears)
    const headerIsVisible = headerRect.bottom > 0; // Any part of header is visible
    
    // Hide sticky top section and show green line when header top reaches -(headerHeight - 30px)
    // Remove green line when header top reaches -(headerHeight)
    // Add opacity transition to sticky-nav and show green circle
    if (stickyTopSection && stickyGreenLine && stickyGreenCircle && stickyNav) {
      const disappearThreshold = -(headerRect.height - 30);
      const greenLineRemoveThreshold = -(headerRect.height);
      
      // Check for nav animation trigger (this runs regardless of header position)
      const shouldTrigger = headerRect.top >= (disappearThreshold + 40);
      if (!shouldTrigger) {
        // Force the transition to start by setting opacity to 0
        stickyNav.style.transition = 'opacity 0.5s ease';
        stickyNav.style.opacity = '0';
      }

      if (headerRect.top <= greenLineRemoveThreshold) {
        // Both sections hidden when header goes beyond full height
        stickyTopSection.style.display = 'none';
        stickyGreenLine.style.display = 'none';
        stickyGreenCircle.style.transition = 'opacity 0.5s ease';
        stickyGreenCircle.style.opacity = '1'; // Circle fully visible (replaces nav)
        stickyNav.style.opacity = '0';
        
        // Mobile: Add solid background to hamburger circle when left circle is fully visible
        if (window.innerWidth <= 768) {
          const mobileHamburgerCircle = document.getElementById('mobileHamburgerCircle');
          if (mobileHamburgerCircle) {
            mobileHamburgerCircle.classList.add('solid');
          }
        }
      } else if (headerRect.top <= disappearThreshold) {
        // Show green line and transition nav to circle when header reaches disappear threshold
        stickyTopSection.style.display = 'none';
        stickyGreenLine.style.display = 'block';
        // Calculate progress for opacity transitions
        const progress = (headerRect.top - greenLineRemoveThreshold) / (disappearThreshold - greenLineRemoveThreshold);
        
        // Only set normal opacity if shouldTrigger is true
        if (shouldTrigger) {
          stickyNav.style.transition = 'opacity 0.5s ease';
          stickyNav.style.opacity = Math.max(0, Math.min(1, progress));
        }
        
        // Green circle appears when nav disappears (independent of scroll progress)
        stickyGreenCircle.style.transition = 'opacity 0.5s ease';
        if (!shouldTrigger) {
          stickyGreenCircle.style.opacity = '1'; // Circle visible when nav is gone
          
          // Mobile: Add solid background to hamburger circle when left circle appears
          if (window.innerWidth <= 768) {
            const mobileHamburgerCircle = document.getElementById('mobileHamburgerCircle');
            if (mobileHamburgerCircle) {
              mobileHamburgerCircle.classList.add('solid');
            }
          }
        } else {
          stickyGreenCircle.style.opacity = '0'; // Circle hidden when nav is visible
          
          // Mobile: Remove solid background when left circle is hidden
          if (window.innerWidth <= 768) {
            const mobileHamburgerCircle = document.getElementById('mobileHamburgerCircle');
            if (mobileHamburgerCircle) {
              mobileHamburgerCircle.classList.remove('solid');
            }
          }
        }
      } else {
        // Show blue shapes when header is above disappear threshold
        stickyTopSection.style.display = 'block';
        stickyGreenLine.style.display = 'none';
        stickyGreenCircle.style.transition = 'opacity 0.5s ease';
        stickyGreenCircle.style.opacity = '0'; // Circle hidden
        if (shouldTrigger) {
          stickyNav.style.transition = 'opacity 0.5s ease';
          stickyNav.style.opacity = '1';
        }
        
        // Mobile: Remove solid background when scrolled back to top
        if (window.innerWidth <= 768) {
          const mobileHamburgerCircle = document.getElementById('mobileHamburgerCircle');
          if (mobileHamburgerCircle) {
            mobileHamburgerCircle.classList.remove('solid');
          }
        }
      }
    }
    
    // Debug logging
    const disappearThreshold = -(headerRect.height - 30);
    const greenLineRemoveThreshold = -(headerRect.height);
    const shouldTrigger = headerRect.top >= (disappearThreshold + 40);
    // console.log('Header debug:', {
    //   headerTop: headerRect.top,
    //   headerHeight: headerRect.height,
    //   disappearThreshold: disappearThreshold,
    //   triggerPoint: disappearThreshold + 40,
    //   shouldTrigger: shouldTrigger
    // });
    
    if (buttonsRect.top <= 29 && !headerIsVisible) {
      // Buttons reached 29px from top AND header is not visible, make them sticky
      buttons.classList.add('sticky');
    } else {
      // Buttons are above 29px OR header is visible, remove sticky
      buttons.classList.remove('sticky');
    }
  }

  // Throttle scroll events for better performance
  let ticking = false;
  function requestTick() {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }

  function handleScroll() {
    ticking = false;
    requestTick();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  
  // Initial call
  updateParallax();
}

// ====== AUTO-FIT SYSTEM ======
// Reusable auto-fit functionality for any section

class AutoFitManager {
  constructor() {
    this.sections = new Map();
    this.resizeTimeout = null;
    this.initGlobalListeners();
  }

  // Initialize a section with auto-fit
  initSection(sectionElement, options = {}) {
    const config = {
      minFontSize: 40,
      maxFontSize: 512,
      baseFontSize: 244,
      baseWidth: 1920,
      autoFitOnResize: true,
      autoFitOnFontChange: true,
      disableOnUserInput: true,
      ...options
    };

    const textArea = sectionElement.querySelector('.type-area');
    const sizeSlider = sectionElement.querySelector('.size');
    const fontSelect = sectionElement.querySelector('.font-select');

    if (!textArea || !sizeSlider) {
      return;
    }

    // Disable spellcheck for all type-area elements
    textArea.setAttribute('spellcheck', 'false');

    // Store original text - for multi-line sections, preserve line breaks
    let originalText = textArea.textContent || textArea.innerText;
    let originalHTML = null;
    
    if (textArea.classList.contains('auto-fit-multiline')) {
      // For multi-line, store the original HTML to preserve &#10; entities
      originalHTML = textArea.innerHTML;
      // Store in data attribute for restoration
      textArea.setAttribute('data-original-html', originalHTML);
    }
    
    const sectionData = {
      element: sectionElement,
      textArea,
      sizeSlider,
      fontSelect,
      config,
      originalText: originalText,
      originalHTML: originalHTML, // Store HTML for multi-line sections
      autoFitEnabled: true,
      userHasTyped: false,
      sliderBeingSetProgrammatically: false,
      lastContainerWidth: null // Track container width to prevent unnecessary recalculations
    };

    this.sections.set(sectionElement, sectionData);
    this.setupSectionListeners(sectionData);
    // Initialize lastContainerWidth after first update
    this.updateSectionSize(sectionData);
    sectionData.lastContainerWidth = sectionData.textArea.offsetWidth;

  }

  // Calculate optimal font size to fit text in one line
  calculateFittingSize(sectionData) {
    const { textArea, config } = sectionData;
    
    
    // Get the actual available width for the text - more accurate calculation
    const containerWidth = textArea.offsetWidth;
    const computedStyle = getComputedStyle(textArea);
    const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
    const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
    
    // Use almost all available width - very minimal buffer for maximum utilization
    const text = textArea.textContent || textArea.innerText;
    const screenWidth = window.innerWidth;
    
    // Check if this is a multi-line auto-fit section (has line breaks and auto-fit-multiline class)
    // Note: &#10; in HTML becomes \n in textContent, <br> tags don't create \n in textContent
    const innerHTML = textArea.innerHTML || '';
    const hasLineBreaks = text.includes('\n') || 
                          text.includes(String.fromCharCode(10)) ||
                          innerHTML.includes('<br>') || 
                          innerHTML.includes('<br/>') || 
                          innerHTML.includes('<br />');
    if (hasLineBreaks && textArea.classList.contains('auto-fit-multiline')) {
      return this.calculateMultiLineFittingSize(sectionData, text, containerWidth, paddingLeft, paddingRight, computedStyle, config);
    }
    
    // Smart buffer based on text length and screen size
    let buffer;
    if (screenWidth <= 768) {
      // Mobile: very aggressive for short text, more conservative for long text
      if (text.length <= 5) {
        buffer = 2; // Short text like "Hello" - use almost all space
      } else if (text.length <= 10) {
        buffer = 8; // Medium text - moderate buffer
      } else {
        buffer = 15; // Long text like "שלום مرحبا Hello" - more conservative
      }
    } else if (screenWidth <= 1024) {
      // Tablet: moderate buffer
      buffer = text.length < 8 ? 8 : 5;
    } else {
      // Desktop: slightly more conservative
      buffer = text.length < 10 ? 12 : 6;
    }
    
    // Safari-specific adjustments - Safari renders text wider than Chrome
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isSafari) {
      // Add extra buffer for Safari to prevent overflow
      buffer += text.length > 10 ? 20 : 10; // More buffer for longer text in Safari
    }
    
    const availableWidth = containerWidth - paddingLeft - paddingRight - buffer;


    if (!text || !availableWidth) return config.baseFontSize;

    // Create measurement element - Safari-compatible
    const tempElement = document.createElement('span');
    tempElement.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      font-family: ${computedStyle.fontFamily};
      font-weight: ${computedStyle.fontWeight};
      font-style: ${computedStyle.fontStyle};
      letter-spacing: ${computedStyle.letterSpacing};
      font-size: 100px;
      line-height: ${computedStyle.lineHeight};
      font-kerning: ${computedStyle.fontKerning};
      font-variant-ligatures: ${computedStyle.fontVariantLigatures};
      font-feature-settings: ${computedStyle.fontFeatureSettings};
      text-rendering: ${computedStyle.textRendering};
      -webkit-font-smoothing: ${computedStyle.webkitFontSmoothing};
      -webkit-text-stroke: ${computedStyle.webkitTextStroke};
    `;
    tempElement.textContent = text;
    document.body.appendChild(tempElement);

    // Calculate ratio and fitting size
    const textWidthAt100px = tempElement.offsetWidth;
    const ratio = textWidthAt100px / 100;
    const fittingSize = Math.floor(availableWidth / ratio);
    const clampedSize = Math.max(config.minFontSize, Math.min(config.maxFontSize, fittingSize));

    // Binary search for precision - very aggressive range for better fitting
    const searchRange = screenWidth <= 768 ? 100 : 50; // Larger search range on mobile
    let minSize = Math.max(config.minFontSize, clampedSize - searchRange);
    let maxSize = Math.min(config.maxFontSize, clampedSize + searchRange);
    let bestSize = clampedSize;

    for (let i = 0; i < 20; i++) { // More iterations for better precision
      if (maxSize - minSize <= 1) break;

      const testSize = Math.floor((minSize + maxSize) / 2);
      tempElement.style.fontSize = testSize + 'px';

      if (tempElement.offsetWidth <= availableWidth) {
        bestSize = testSize;
        minSize = testSize;
      } else {
        maxSize = testSize;
      }
    }
    
    // Final check: try one size larger to see if we can squeeze it in
    if (bestSize < config.maxFontSize) {
      tempElement.style.fontSize = (bestSize + 1) + 'px';
      if (tempElement.offsetWidth <= availableWidth) {
        bestSize = bestSize + 1;
      }
    }

    document.body.removeChild(tempElement);
    
    
    return bestSize;
  }

  // Calculate optimal font size for multi-line text (based on longest line by rendered width)
  calculateMultiLineFittingSize(sectionData, text, containerWidth, paddingLeft, paddingRight, computedStyle, config) {
    const { textArea } = sectionData;
    
    // Get lines - handle both &#10; (becomes \n) and <br> tags
    let lines = [];
    const innerHTML = textArea.innerHTML;
    
    // Check if HTML contains <br> tags
    if (innerHTML.includes('<br>') || innerHTML.includes('<br/>') || innerHTML.includes('<br />')) {
      // Split by <br> tags and extract text from each part
      const htmlParts = innerHTML.split(/<br\s*\/?>/i);
      lines = htmlParts.map(part => {
        // Create a temporary div to extract text content (handles HTML entities)
        const temp = document.createElement('div');
        temp.innerHTML = part;
        return temp.textContent || temp.innerText || '';
      }).filter(line => line.trim().length > 0);
    } else {
      // Split by \n (from &#10; entities)
      lines = text.split(/\n/).filter(line => line.trim().length > 0);
    }
    
    if (lines.length === 0) return config.baseFontSize;
    
    // Create a temporary measurement element to find the actually widest line
    const tempMeasure = document.createElement('span');
    tempMeasure.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      font-family: ${computedStyle.fontFamily};
      font-weight: ${computedStyle.fontWeight};
      font-style: ${computedStyle.fontStyle};
      letter-spacing: ${computedStyle.letterSpacing};
      font-size: 100px;
      line-height: ${computedStyle.lineHeight};
      font-kerning: ${computedStyle.fontKerning};
      font-variant-ligatures: ${computedStyle.fontVariantLigatures};
      font-feature-settings: ${computedStyle.fontFeatureSettings};
      text-rendering: ${computedStyle.textRendering};
      -webkit-font-smoothing: ${computedStyle.webkitFontSmoothing};
      -webkit-text-stroke: ${computedStyle.webkitTextStroke};
    `;
    document.body.appendChild(tempMeasure);
    
    // Measure actual rendered width of each line to find the widest one
    let longestLine = '';
    let maxWidth = 0;
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed) {
        tempMeasure.textContent = trimmed;
        
        // Safari needs a forced reflow to calculate width correctly
        if (isSafari) {
          void tempMeasure.offsetWidth; // Force reflow
        }
        
        const width = tempMeasure.offsetWidth || tempMeasure.getBoundingClientRect().width;
        if (width > maxWidth) {
          maxWidth = width;
          longestLine = trimmed;
        }
      }
    });
    
    document.body.removeChild(tempMeasure);
    
    if (!longestLine) return config.baseFontSize;
    
    const screenWidth = window.innerWidth;
    
    // Smart buffer based on text length and screen size
    let buffer;
    if (screenWidth <= 768) {
      buffer = longestLine.length <= 5 ? 2 : longestLine.length <= 10 ? 8 : 15;
    } else if (screenWidth <= 1024) {
      buffer = longestLine.length < 8 ? 8 : 5;
    } else {
      buffer = longestLine.length < 10 ? 12 : 6;
    }
    
    // Safari-specific adjustments (isSafari already defined above)
    if (isSafari) {
      buffer += longestLine.length > 10 ? 20 : 10;
    }
    
    const availableWidth = containerWidth - paddingLeft - paddingRight - buffer;
    if (!availableWidth) return config.baseFontSize;
    
    // Create measurement element for the longest line
    const tempElement = document.createElement('span');
    tempElement.style.cssText = `
      position: absolute;
      visibility: hidden;
      white-space: nowrap;
      font-family: ${computedStyle.fontFamily};
      font-weight: ${computedStyle.fontWeight};
      font-style: ${computedStyle.fontStyle};
      letter-spacing: ${computedStyle.letterSpacing};
      font-size: 100px;
      line-height: ${computedStyle.lineHeight};
      font-kerning: ${computedStyle.fontKerning};
      font-variant-ligatures: ${computedStyle.fontVariantLigatures};
      font-feature-settings: ${computedStyle.fontFeatureSettings};
      text-rendering: ${computedStyle.textRendering};
      -webkit-font-smoothing: ${computedStyle.webkitFontSmoothing};
      -webkit-text-stroke: ${computedStyle.webkitTextStroke};
      top: -9999px;
      left: -9999px;
    `;
    tempElement.textContent = longestLine;
    document.body.appendChild(tempElement);
    
    // Safari needs a forced reflow and proper layout calculation
    if (isSafari) {
      // Force multiple reflows to ensure Safari calculates correctly
      void tempElement.offsetWidth;
      void tempElement.offsetHeight;
      // Use getComputedStyle to force style recalculation
      getComputedStyle(tempElement).width;
    }
    
    // Calculate ratio and fitting size based on longest line
    // Use getBoundingClientRect for Safari as it's more reliable
    const textWidthAt100px = isSafari 
      ? tempElement.getBoundingClientRect().width || tempElement.offsetWidth
      : tempElement.offsetWidth || tempElement.getBoundingClientRect().width;
    const ratio = textWidthAt100px / 100;
    const fittingSize = Math.floor(availableWidth / ratio);
    
    // Check for section-specific max font size
    const sectionMaxFontSize = textArea.getAttribute('data-max-font-size');
    const effectiveMaxFontSize = sectionMaxFontSize 
      ? Math.min(config.maxFontSize, parseFloat(sectionMaxFontSize))
      : config.maxFontSize;
    
    const clampedSize = Math.max(config.minFontSize, Math.min(effectiveMaxFontSize, fittingSize));
    
    // Binary search for precision
    const searchRange = screenWidth <= 768 ? 100 : 50;
    let minSize = Math.max(config.minFontSize, clampedSize - searchRange);
    let maxSize = Math.min(effectiveMaxFontSize, clampedSize + searchRange);
    let bestSize = clampedSize;
    
    for (let i = 0; i < 20; i++) {
      if (maxSize - minSize <= 1) break;
      
      const testSize = Math.floor((minSize + maxSize) / 2);
      tempElement.style.fontSize = testSize + 'px';
      
      // Safari needs a forced reflow to calculate width correctly
      if (isSafari) {
        void tempElement.offsetWidth; // Force reflow
      }
      
      const testWidth = tempElement.offsetWidth || tempElement.getBoundingClientRect().width;
      if (testWidth <= availableWidth) {
        bestSize = testSize;
        minSize = testSize;
      } else {
        maxSize = testSize;
      }
    }
    
    // Final check: try one size larger (but not exceeding effectiveMaxFontSize)
    if (bestSize < effectiveMaxFontSize) {
      tempElement.style.fontSize = (bestSize + 1) + 'px';
      
      // Safari needs a forced reflow to calculate width correctly
      if (isSafari) {
        void tempElement.offsetWidth; // Force reflow
      }
      
      const finalWidth = tempElement.offsetWidth || tempElement.getBoundingClientRect().width;
      if (finalWidth <= availableWidth) {
        bestSize = bestSize + 1;
      }
    }
    
    document.body.removeChild(tempElement);
    
    return bestSize;
  }

  // Calculate responsive font size based on viewport width
  calculateResponsiveSize(sectionData) {
    const { config } = sectionData;
    const currentWidth = window.innerWidth;
    const scaleFactor = Math.max(0.2, Math.min(1.0, currentWidth / config.baseWidth));
    return Math.max(config.minFontSize, Math.round(config.baseFontSize * scaleFactor));
  }

  // Update section font size and slider
  updateSectionSize(sectionData, useFitting = true) {
    const { textArea, sizeSlider, config, autoFitEnabled, userHasTyped } = sectionData;

    if (!autoFitEnabled || userHasTyped) return;

    const newSize = useFitting ? 
      this.calculateFittingSize(sectionData) : 
      this.calculateResponsiveSize(sectionData);

    textArea.style.fontSize = newSize + 'px';
    
    // Update slider without triggering manual mode
    sectionData.sliderBeingSetProgrammatically = true;
    sizeSlider.value = newSize;
    sectionData.sliderBeingSetProgrammatically = false;
  }

  // Setup event listeners for a section
  setupSectionListeners(sectionData) {
    const { textArea, sizeSlider, fontSelect, config, element } = sectionData;

    // Text input detection
    if (config.disableOnUserInput) {
      textArea.addEventListener('input', () => this.checkTextChange(sectionData));
      textArea.addEventListener('paste', () => {
        setTimeout(() => this.checkTextChange(sectionData), 10);
      });
    }

    // Size slider - DISABLE auto-fit and single line when user adjusts
    sizeSlider.addEventListener('mousedown', () => {
      if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
        sectionData.autoFitEnabled = false;
        // Allow normal paragraph behavior (multi-line)
        textArea.style.whiteSpace = 'normal';
      }
      // Disable transition for immediate response
      textArea.style.transition = 'none';
    });
    sizeSlider.addEventListener('input', () => {
      if (!sectionData.sliderBeingSetProgrammatically) {
        if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
          sectionData.autoFitEnabled = false;
          // Allow normal paragraph behavior (multi-line)
          textArea.style.whiteSpace = 'normal';
        }
        // Use setProperty with important flag to override CSS !important rules
        textArea.style.setProperty('font-size', sizeSlider.value + 'px', 'important');
      }
    });
    sizeSlider.addEventListener('mouseup', () => {
      // Re-enable transition after user stops dragging
      setTimeout(() => {
        textArea.style.transition = '';
      }, 100);
    });
    // Handle touch events for mobile
    sizeSlider.addEventListener('touchstart', () => {
      if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
        sectionData.autoFitEnabled = false;
        textArea.style.whiteSpace = 'normal';
      }
      textArea.style.transition = 'none';
    });
    sizeSlider.addEventListener('touchend', () => {
      setTimeout(() => {
        textArea.style.transition = '';
      }, 100);
    });

    // Line height slider - DISABLE auto-fit and single line when user adjusts
    const leadingSlider = element.querySelector('.leading');
    if (leadingSlider) {
      leadingSlider.addEventListener('mousedown', () => {
        if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
          sectionData.autoFitEnabled = false;
          // Allow normal paragraph behavior (multi-line)
          textArea.style.whiteSpace = 'normal';
        }
      });
      leadingSlider.addEventListener('input', () => {
        if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
          sectionData.autoFitEnabled = false;
          // Allow normal paragraph behavior (multi-line)
          textArea.style.whiteSpace = 'normal';
        }
      });
    }

    // Letter spacing slider - DISABLE auto-fit and single line when user adjusts
    const spacingSlider = element.querySelector('.spacing');
    if (spacingSlider) {
      spacingSlider.addEventListener('mousedown', () => {
        if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
          sectionData.autoFitEnabled = false;
          // Allow normal paragraph behavior (multi-line)
          textArea.style.whiteSpace = 'normal';
        }
      });
      spacingSlider.addEventListener('input', () => {
        if (sectionData.autoFitEnabled && !sectionData.userHasTyped) {
          sectionData.autoFitEnabled = false;
          // Allow normal paragraph behavior (multi-line)
          textArea.style.whiteSpace = 'normal';
        }
      });
    }

    // Font change detection - KEEP auto-fit enabled
    if (fontSelect && config.autoFitOnFontChange) {
      fontSelect.addEventListener('change', () => {
        setTimeout(() => this.updateSectionSize(sectionData), 10);
        setTimeout(() => this.updateSectionSize(sectionData), 100);
        setTimeout(() => this.updateSectionSize(sectionData), 300);
      });
    }

    // Alignment buttons - DON'T disable auto-fit, just update alignment
    const alignButtons = element.querySelectorAll('.align-left, .align-center, .align-right');
    alignButtons.forEach(button => {
      button.addEventListener('click', () => {
        // Update alignment without disabling auto-fit
        const alignment = button.dataset.align;
        textArea.style.textAlign = alignment;
        
        // Update active state
        alignButtons.forEach(btn => btn.classList.remove('is-active'));
        button.classList.add('is-active');
        
        // Recalculate size after alignment change
        setTimeout(() => this.updateSectionSize(sectionData), 10);
      });
    });

    // Style change detection
    const observer = new MutationObserver(() => {
      setTimeout(() => this.updateSectionSize(sectionData), 50);
    });

    observer.observe(textArea, {
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }

  // Check if text has changed from original
  checkTextChange(sectionData) {
    const { textArea, originalText } = sectionData;
    const currentText = textArea.textContent || textArea.innerText;
    const hasChanged = currentText !== originalText;

    if (hasChanged && !sectionData.userHasTyped) {
      sectionData.userHasTyped = true;
      sectionData.autoFitEnabled = false;
      // Allow normal paragraph behavior (multi-line)
      textArea.style.whiteSpace = 'normal';
    } else if (!hasChanged && sectionData.userHasTyped) {
      sectionData.userHasTyped = false;
      sectionData.autoFitEnabled = true;
      // Restore single line behavior when auto-fit is re-enabled
      textArea.style.whiteSpace = 'nowrap';
    }
  }

  // Global resize handler
  initGlobalListeners() {
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = setTimeout(() => {
        // Update max font size for all sections based on new screen width and text length
        const screenWidth = window.innerWidth;
        
        this.sections.forEach((sectionData) => {
          // Get current container width
          const currentContainerWidth = sectionData.textArea.offsetWidth;
          
          // Only recalculate if container width actually changed (more than 1px difference)
          // This prevents recalculation when only viewport height changes (mobile address bar)
          if (sectionData.lastContainerWidth !== null && 
              Math.abs(currentContainerWidth - sectionData.lastContainerWidth) < 2) {
            return; // Skip recalculation if width hasn't changed
          }
          
          // Update last container width
          sectionData.lastContainerWidth = currentContainerWidth;
          
          const text = sectionData.textArea.textContent || sectionData.textArea.innerText;
          let responsiveMaxFontSize;
          
          if (screenWidth <= 768) {
            // Mobile: adjust based on text length
            if (text.length <= 5) {
              // Short text like "Hello" - allow very large fonts
              responsiveMaxFontSize = Math.min(400, Math.max(150, Math.floor(screenWidth * 0.35)));
            } else if (text.length <= 10) {
              // Medium text - moderate max size
              responsiveMaxFontSize = Math.min(300, Math.max(120, Math.floor(screenWidth * 0.28)));
            } else {
              // Long text like "שלום مرحبا Hello" - more conservative
              responsiveMaxFontSize = Math.min(200, Math.max(80, Math.floor(screenWidth * 0.20)));
            }
          } else if (screenWidth <= 1024) {
            // Tablet: 30% of screen width
            responsiveMaxFontSize = Math.min(450, Math.max(120, Math.floor(screenWidth * 0.30)));
          } else {
            // Desktop: 25% of screen width
            responsiveMaxFontSize = Math.min(512, Math.max(100, Math.floor(screenWidth * 0.25)));
          }
          
          // Update the config with new max font size
          sectionData.config.maxFontSize = responsiveMaxFontSize;
          
          if (sectionData.config.autoFitOnResize) {
            this.updateSectionSize(sectionData);
          }
        });
      }, 16);
    });
  }

  // Public methods for manual control
  enableAutoFit(sectionElement) {
    const sectionData = this.sections.get(sectionElement);
    if (sectionData) {
      sectionData.autoFitEnabled = true;
      sectionData.userHasTyped = false;
      this.updateSectionSize(sectionData);
    }
  }

  disableAutoFit(sectionElement) {
    const sectionData = this.sections.get(sectionElement);
    if (sectionData) {
      sectionData.autoFitEnabled = false;
    }
  }

  resetToOriginal(sectionElement) {
    const sectionData = this.sections.get(sectionElement);
    if (sectionData) {
      // For multi-line sections, restore HTML to preserve &#10;
      if (sectionData.originalHTML) {
        sectionData.textArea.innerHTML = sectionData.originalHTML;
      } else {
        sectionData.textArea.textContent = sectionData.originalText;
      }
      this.enableAutoFit(sectionElement);
    }
  }
}

// Global auto-fit manager instance
const autoFitManager = new AutoFitManager();

// Preserve line breaks for multi-line auto-fit sections on page load
function preserveMultiLineBreaks() {
  const multiLineSections = document.querySelectorAll('.type-area.auto-fit-multiline');
  multiLineSections.forEach(textArea => {
    // Disable spellcheck
    textArea.setAttribute('spellcheck', 'false');
    // Store original HTML to preserve line breaks (&#10; becomes \n in DOM, but we store HTML)
    const innerHTML = textArea.innerHTML;
    textArea.setAttribute('data-original-html', innerHTML);
    
    // Ensure white-space is set to preserve line breaks (CSS should handle this, but ensure it)
    textArea.style.whiteSpace = 'pre-line';
    
    // Verify text has line breaks
    const text = textArea.textContent || textArea.innerText;
    if (!text.includes('\n') && innerHTML.includes('&#10;')) {
      // If textContent lost the newlines but HTML has &#10;, restore from HTML
      // This shouldn't happen, but just in case
      console.warn('Line breaks may have been lost, restoring from HTML');
    }
  });
}

function initResponsiveSection() {
  const responsiveSections = document.querySelectorAll('.responsive-section');
  if (responsiveSections.length === 0) {
    return;
  }

  // Initialize all responsive sections with auto-fit
  responsiveSections.forEach((section, index) => {
    
    const textArea = section.querySelector('.type-area');
    const sizeSlider = section.querySelector('.size');
    const fontSelect = section.querySelector('.font-select');
    
    // Disable spellcheck for all type-area elements
    if (textArea) {
      textArea.setAttribute('spellcheck', 'false');
    }
    
    // Check if section has explicit max font size via data attribute
    const sectionMaxFontSize = textArea.getAttribute('data-max-font-size');
    let responsiveMaxFontSize;
    
    if (sectionMaxFontSize) {
      // Use the explicit max font size from data attribute
      responsiveMaxFontSize = parseFloat(sectionMaxFontSize);
    } else {
      // Calculate responsive max font size based on screen width and text length
      const screenWidth = window.innerWidth;
      const text = textArea.textContent || textArea.innerText;
      
      if (screenWidth <= 768) {
        // Mobile: adjust based on text length
        if (text.length <= 5) {
          // Short text like "Hello" - allow very large fonts
          responsiveMaxFontSize = Math.min(400, Math.max(150, Math.floor(screenWidth * 0.35)));
        } else if (text.length <= 10) {
          // Medium text - moderate max size
          responsiveMaxFontSize = Math.min(300, Math.max(120, Math.floor(screenWidth * 0.28)));
        } else {
          // Long text like "שלום مرحبا Hello" - more conservative
          responsiveMaxFontSize = Math.min(200, Math.max(80, Math.floor(screenWidth * 0.20)));
        }
      } else if (screenWidth <= 1024) {
        // Tablet: 30% of screen width
        responsiveMaxFontSize = Math.min(450, Math.max(120, Math.floor(screenWidth * 0.30)));
      } else {
        // Desktop: 25% of screen width
        responsiveMaxFontSize = Math.min(512, Math.max(100, Math.floor(screenWidth * 0.25)));
      }
    }
    
    autoFitManager.initSection(section, {
      minFontSize: 40,
      maxFontSize: responsiveMaxFontSize,
      baseFontSize: 244,
      baseWidth: 1920,
      autoFitOnResize: true,
      autoFitOnFontChange: true,
      disableOnUserInput: true
    });


    // Force immediate auto-fit on page load (multiple attempts to catch it early)
    setTimeout(() => {
      const sectionData = autoFitManager.sections.get(section);
      if (sectionData) {
        autoFitManager.updateSectionSize(sectionData);
      }
    }, 0);

    setTimeout(() => {
      const sectionData = autoFitManager.sections.get(section);
      if (sectionData) {
        autoFitManager.updateSectionSize(sectionData);
      }
    }, 100);

    setTimeout(() => {
      const sectionData = autoFitManager.sections.get(section);
      if (sectionData) {
        autoFitManager.updateSectionSize(sectionData);
      }
    }, 300);
  });

  // Add global functions for testing
  window.testAutoFit = () => {
    responsiveSections.forEach(section => {
      autoFitManager.updateSectionSize(autoFitManager.sections.get(section));
    });
  };

  window.resetAutoFit = () => {
    responsiveSections.forEach(section => {
      autoFitManager.resetToOriginal(section);
    });
  };

  // Function to create a new responsive section
  window.createResponsiveSection = (containerId = 'main-content') => {
    const container = document.getElementById(containerId) || document.querySelector('.content-wrapper');
    if (!container) {
      return;
    }

    const sectionCount = document.querySelectorAll('.responsive-section').length + 1;
    
    const newSection = document.createElement('section');
    newSection.className = 'type-tester responsive-section';
    newSection.innerHTML = `
      <div class="controls">
        <div class="sliders-wrapper">
          <label class="label-custom" for="size-${sectionCount}">Size</label>
          <input class="size" id="size-${sectionCount}" type="range" min="16" max="512" />
          <label class="label-custom" for="leading-${sectionCount}">Leading</label>
          <input class="leading" id="leading-${sectionCount}" type="range" min="0.5" max="2" step="0.05" />
          <label class="label-custom" for="spacing-${sectionCount}">Letter Spacing</label>
          <input class="spacing" id="spacing-${sectionCount}" type="range" min="-0.1" max="0.1" step="0.01" />
        </div>
        <div class="font-align-wrapper">
          <div class="font-wrapper">
            <div class="custom-select font-select-custom" data-section="${sectionCount}">
              <div class="select-header">
                <span class="select-value" translate="no">Safra Sans Bold</span>
                <span class="select-arrow"></span>
              </div>
              <div class="select-options">
                <div class="select-option" translate="no" data-value="Safra Regular">Safra Regular</div>
                <div class="select-option" translate="no" data-value="Safra Bold">Safra Bold</div>
                <div class="select-option" translate="no" data-value="Safra Sans Regular">Safra Sans Regular</div>
                <div class="select-option" translate="no" data-value="Safra Sans Bold">Safra Sans Bold</div>
              </div>
            </div>
            <select class="font-select" aria-label="Font and weight" style="display: none;">
              <option value="Safra Regular">Safra Regular</option>
              <option value="Safra Bold">Safra Bold</option>
              <option value="Safra Sans Regular">Safra Sans Regular</option>
              <option value="Safra Sans Bold" selected>Safra Sans Bold</option>
            </select>
          </div>
          <div class="align-buttons" role="group" aria-label="Align">
            <button class="icon-btn align-left" type="button" data-align="left" aria-label="Align left"></button>
            <button class="icon-btn align-center is-active" type="button" data-align="center" aria-label="Align center"></button>
            <button class="icon-btn align-right" type="button" data-align="right" aria-label="Align right"></button>
          </div>
        </div>
      </div>
      <div class="type-area column-count-1 responsive-text" translate="no" contenteditable="true" dir="rtl" style="font-family: 'Safra Sans'; font-weight: 700; font-size: 244px; line-height: 1; letter-spacing: -0.035em; text-align: center; white-space: nowrap;">שלום مرحبا Hello</div>
    `;

    // Insert before the last section (before footer or other content)
    const lastSection = container.querySelector('section:last-of-type');
    if (lastSection) {
      container.insertBefore(newSection, lastSection);
    } else {
      container.appendChild(newSection);
    }

    // Initialize the new section
    autoFitManager.initSection(newSection, {
      minFontSize: 40,
      maxFontSize: 244,
      baseFontSize: 244,
      baseWidth: 1920,
      autoFitOnResize: true,
      autoFitOnFontChange: true,
      disableOnUserInput: true
    });

    return newSection;
  };

  // Add carousel testing functions
  window.testCarousel = (carouselId) => {
    const track = document.getElementById(carouselId);
    if (track) {
      track.style.transform = 'translateX(-100%)';
      setTimeout(() => {
        track.style.transform = 'translateX(0%)';
      }, 1000);
    }
  };

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'F') {
      e.preventDefault();
      window.testAutoFit();
    }
    if (e.ctrlKey && e.shiftKey && e.key === 'R') {
      e.preventDefault();
      window.resetAutoFit();
    }
  });
}

// ====== CAROUSEL FUNCTIONALITY ======
// Helper function to create carousel HTML structure
function createCarouselHTML(carouselId, slides, images) {
  const carouselHTML = `
    <div class="specimen-carousel">
      <div class="carousel-container">
        <div class="carousel-track" id="${carouselId}">
          ${slides.map((slide, index) => `
            <div class="carousel-slide">
              <img src="${images[index]}" alt="Specimen ${index + 1}" />
            </div>
          `).join('')}
          <!-- Duplicate all slides for infinite loop -->
          ${slides.map((slide, index) => `
            <div class="carousel-slide">
              <img src="${images[index]}" alt="Specimen ${index + 1}" />
            </div>
          `).join('')}
        </div>
      </div>
      <div class="carousel-indicators" id="indicators-${carouselId.replace('carousel-', '')}">
        ${slides.map((_, index) => `
          <span class="indicator ${index === 0 ? 'active' : ''}" data-slide="${index}"></span>
        `).join('')}
      </div>
    </div>
  `;
  return carouselHTML;
}

function initCarousels() {
  // Auto-detect carousels and their slide counts
  const carousels = [];
  
  // Check for carousel-a
  const carouselA = document.getElementById('carousel-a');
  const indicatorsA = document.getElementById('indicators-a');
  if (carouselA && indicatorsA) {
    const totalSlides = carouselA.querySelectorAll('.carousel-slide').length;
    const originalSlides = totalSlides / 2; // Divide by 2 for duplicates
    carousels.push({
      track: 'carousel-a',
      indicators: 'indicators-a',
      totalSlides: originalSlides,
      interval: 7500,
      delay: 2000
    });
  }
  
  // Check for carousel-b
  const carouselB = document.getElementById('carousel-b');
  const indicatorsB = document.getElementById('indicators-b');
  if (carouselB && indicatorsB) {
    const totalSlides = carouselB.querySelectorAll('.carousel-slide').length;
    const originalSlides = totalSlides / 2; // Divide by 2 for duplicates
    carousels.push({
      track: 'carousel-b',
      indicators: 'indicators-b',
      totalSlides: originalSlides,
      interval: 5500,
      delay: 4500
    });
  }

  carousels.forEach(carousel => {
    const track = document.getElementById(carousel.track);
    let indicators = document.getElementById(carousel.indicators);
    const container = track.closest('.carousel-container');
    
    if (!track || !container) return;
    
    // Auto-generate indicators if they don't exist
    if (!indicators) {
      const carouselElement = track.closest('.specimen-carousel');
      if (carouselElement) {
        indicators = document.createElement('div');
        indicators.className = 'carousel-indicators';
        indicators.id = carousel.indicators;
        
        // Generate indicator dots
        for (let i = 0; i < carousel.totalSlides; i++) {
          const indicator = document.createElement('span');
          indicator.className = 'indicator';
          if (i === 0) indicator.classList.add('active');
          indicator.setAttribute('data-slide', i);
          indicators.appendChild(indicator);
        }
        
        carouselElement.appendChild(indicators);
      }
    }

    // Set aspect ratio and ensure all images are loaded before starting carousel
    const allImages = track.querySelectorAll('img');
    let loadedImages = 0;
    let aspectRatioSet = false;
    
    function setAspectRatio(img) {
      if (!aspectRatioSet && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const aspectRatio = img.naturalWidth / img.naturalHeight;
        container.style.aspectRatio = `${aspectRatio}`;
        aspectRatioSet = true;
      }
    }
    
    allImages.forEach(img => {
      if (img.complete && img.naturalWidth > 0) {
        loadedImages++;
        setAspectRatio(img);
      } else {
        img.onload = () => {
          loadedImages++;
          setAspectRatio(img);
          if (loadedImages === allImages.length) {
          }
        };
        img.onerror = () => {
          loadedImages++;
          if (loadedImages === allImages.length) {
          }
        };
      }
    });
    
    // Fallback: if no aspect ratio is set after 2 seconds, use default
    setTimeout(() => {
      if (!aspectRatioSet) {
        container.style.aspectRatio = '4/3'; // Default fallback
      }
    }, 2000);

    let currentSlide = 0;
    let autoPlayInterval;

    function updateCarousel() {
      const translateX = -currentSlide * 100;
      track.style.transform = `translateX(${translateX}%)`;
      
      // Update indicators (only show indicators for original slides)
      const indicatorElements = indicators.querySelectorAll('.indicator');
      const indicatorIndex = currentSlide % carousel.totalSlides;
      indicatorElements.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === indicatorIndex);
      });
    }

    function nextSlide() {
      currentSlide++;
      
      // When we reach the end of the original slides, jump to the duplicate set
      if (currentSlide >= carousel.totalSlides) {
        updateCarousel();
        
        // After transition completes, reset to beginning seamlessly
        const transitionDuration = carousel.track === 'carousel-b' ? 2700 : 2000; // 2.7s for right, 2s for left
        setTimeout(() => {
          currentSlide = 0;
          track.style.transition = 'none'; // Disable transition for instant jump
          updateCarousel();
          // Force the browser to apply the jump before transitions come back.
          // (A 10ms timeout was sometimes shorter than a frame, so the jump back to slide 1 animated
          // backwards across every slide: the "fast jumping / skipping" seen on 2026-09-13.)
          void track.offsetWidth;
          requestAnimationFrame(() => requestAnimationFrame(() => {
            const transitionSpeed = carousel.track === 'carousel-b' ? '2.7s' : '2s';
            track.style.transition = `transform ${transitionSpeed} ease-in-out`;
          }));
        }, transitionDuration); // Wait for the transition to complete
      } else {
        updateCarousel();
      }
    }

    function goToSlide(slideIndex) {
      currentSlide = slideIndex;
      updateCarousel();
    }

    // Auto-play functionality
    function startAutoPlay() {
      clearInterval(autoPlayInterval); // never run two timers at once (hover + delayed start could double it)
      autoPlayInterval = setInterval(nextSlide, carousel.interval);
    }

    function stopAutoPlay() {
      clearInterval(autoPlayInterval);
    }

    // Indicator click handlers (only for multi-slide carousels)
    const indicatorElements = indicators.querySelectorAll('.indicator');
    if (carousel.totalSlides > 1) {
      indicatorElements.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
          goToSlide(index);
          stopAutoPlay();
          startAutoPlay(); // Restart auto-play after manual interaction
        });
      });
    }

    // Pause on hover (only for multi-slide carousels)
    const carouselContainer = track.closest('.carousel-container');
    if (carouselContainer && carousel.totalSlides > 1) {
      carouselContainer.addEventListener('mouseenter', stopAutoPlay);
      carouselContainer.addEventListener('mouseleave', startAutoPlay);
    }

    // Initialize
    updateCarousel();
    
    // Only start auto-play if there's more than one slide
    if (carousel.totalSlides > 1) {
      // Start auto-play with delay for right carousel
      if (carousel.delay > 0) {
        setTimeout(() => {
          startAutoPlay();
        }, carousel.delay);
      } else {
        startAutoPlay();
      }
    }
  });
}

// ====== INVERT TOGGLE FUNCTIONALITY ======
function initInvertToggle() {
  const invertToggle = document.getElementById('invertToggle');
  const body = document.body;
  
  if (!invertToggle) return;
  
  // Check if inverted state is saved in localStorage
  const isInverted = localStorage.getItem('safra-inverted') === 'true';
  if (isInverted) {
    body.classList.add('inverted');
  }
  
  invertToggle.addEventListener('click', function() {
    body.classList.toggle('inverted');
    
    // Save state to localStorage
    const isCurrentlyInverted = body.classList.contains('inverted');
    localStorage.setItem('safra-inverted', isCurrentlyInverted.toString());
    
  });
}

// ====== CUSTOM DROPDOWN FUNCTIONALITY ======
function initCustomDropdown() {
  // Initialize all custom dropdowns
  const customSelects = document.querySelectorAll('.custom-select');
  
  customSelects.forEach(customSelect => {
    const selectHeader = customSelect.querySelector('.select-header');
    const selectValue = customSelect.querySelector('.select-value');
    const selectOptions = customSelect.querySelectorAll('.select-option');
    const section = customSelect.getAttribute('data-section');

    // Toggle dropdown
    selectHeader.addEventListener('click', function(e) {
      e.stopPropagation();
      customSelect.classList.toggle('open');
    });

    // Handle option selection
    selectOptions.forEach(option => {
      option.addEventListener('click', function(e) {
        e.stopPropagation();
        const value = this.getAttribute('data-value');
        const text = this.textContent;
        
        // Update display value
        selectValue.textContent = text;
        
        // Close dropdown
        customSelect.classList.remove('open');
        
        // Find and trigger the corresponding hidden select
        const hiddenSelect = customSelect.parentElement.querySelector('.font-select');
        if (hiddenSelect) {
          hiddenSelect.value = value;
          hiddenSelect.dispatchEvent(new Event('change'));
        }
        
        // Special handling for glyph grid
        if (customSelect.id === 'weight-select') {
          if (window.changeWeight) {
            window.changeWeight(value);
          }
        }
      });
    });
  });

  // Close all dropdowns when clicking outside
  document.addEventListener('click', function(e) {
    customSelects.forEach(customSelect => {
      if (!customSelect.contains(e.target)) {
        customSelect.classList.remove('open');
      }
    });
  });
}

// ====== OVERLAY FORMS FUNCTIONALITY ======
function initOverlayForms() {
  const trialBtn = document.getElementById('trialBtn');
  const buyBtn = document.getElementById('buyBtn');
  const trialOverlay = document.getElementById('trialOverlay');
  const buyOverlay = document.getElementById('buyOverlay');
  const closeTrial = document.getElementById('closeTrial');
  const closeBuy = document.getElementById('closeBuy');

  // Open trial form
  if (trialBtn && trialOverlay) {
    trialBtn.addEventListener('click', function() {
      trialOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      // Recalculate viewport height for iOS Safari
      if (window.innerWidth <= 768) {
        setViewportHeight();
      }
    });
  }

  // Open buy form
  if (buyBtn && buyOverlay) {
    buyBtn.addEventListener('click', function() {
      buyOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
      // Recalculate viewport height for iOS Safari
      if (window.innerWidth <= 768) {
        setViewportHeight();
      }
    });
  }

  // Close trial form
  if (closeTrial && trialOverlay) {
    closeTrial.addEventListener('click', function() {
      trialOverlay.classList.remove('active');
      document.body.style.overflow = '';
      
      // Reset form after overlay closes
      setTimeout(() => {
        document.getElementById('trialFormContent').reset();
        document.getElementById('trialFormContent').style.display = '';
        document.getElementById('trialSuccessMessage').style.display = 'none';
        
        const submitBtn = document.querySelector('.trial-form button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit';
        }
      }, 600);
    });
  }

  // Close buy form
  if (closeBuy && buyOverlay) {
    closeBuy.addEventListener('click', function() {
      buyOverlay.classList.remove('active');
      document.body.style.overflow = '';
      
      // Reset form after overlay closes
      setTimeout(() => {
        document.getElementById('buyFormContent').reset();
        document.getElementById('buyIntroText').style.display = '';
        document.getElementById('buyFormContent').style.display = '';
        document.getElementById('buySuccessMessage').style.display = 'none';
        
        const submitBtn = document.querySelector('.buy-form button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Request';
        }
      }, 600);
    });
  }
  
  // Handle "Continue to website" buttons
  const trialSuccessBtn = document.getElementById('trialSuccessBtn');
  const buySuccessBtn = document.getElementById('buySuccessBtn');
  
  if (trialSuccessBtn && trialOverlay) {
    trialSuccessBtn.addEventListener('click', function() {
      // Close overlay
      trialOverlay.classList.remove('active');
      document.body.style.overflow = '';
      
      // Reset form and show it again after overlay animation completes
      setTimeout(() => {
        document.getElementById('trialFormContent').reset();
        document.getElementById('trialFormContent').style.display = '';
        document.getElementById('trialSuccessMessage').style.display = 'none';
        
        // Reset submit button
        const submitBtn = document.querySelector('.trial-form button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit';
        }
      }, 600);
    });
  }
  
  if (buySuccessBtn && buyOverlay) {
    buySuccessBtn.addEventListener('click', function() {
      // Close overlay
      buyOverlay.classList.remove('active');
      document.body.style.overflow = '';
      
      // Reset form and show it again after overlay animation completes
      setTimeout(() => {
        document.getElementById('buyFormContent').reset();
        document.getElementById('buyIntroText').style.display = '';
        document.getElementById('buyFormContent').style.display = '';
        document.getElementById('buySuccessMessage').style.display = 'none';
        
        // Reset submit button
        const submitBtn = document.querySelector('.buy-form button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Request';
        }
      }, 600);
    });
  }

  // Close overlays when clicking outside
  document.addEventListener('click', function(e) {
    if (trialOverlay && trialOverlay.classList.contains('active')) {
      const scrollTrialBtn = document.getElementById('scrollTrialBtn');
      if (!trialOverlay.contains(e.target) && !trialBtn.contains(e.target) && !scrollTrialBtn.contains(e.target)) {
        trialOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form after overlay closes
        setTimeout(() => {
          document.getElementById('trialFormContent').reset();
          document.getElementById('trialFormContent').style.display = '';
          document.getElementById('trialSuccessMessage').style.display = 'none';
          
          const submitBtn = document.querySelector('.trial-form button[type="submit"]');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit';
          }
        }, 600);
      }
    }
    
    if (buyOverlay && buyOverlay.classList.contains('active')) {
      const scrollBuyBtn = document.getElementById('scrollBuyBtn');
      if (!buyOverlay.contains(e.target) && !buyBtn.contains(e.target) && !scrollBuyBtn.contains(e.target)) {
        buyOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form after overlay closes
        setTimeout(() => {
          document.getElementById('buyFormContent').reset();
          document.getElementById('buyIntroText').style.display = '';
          document.getElementById('buyFormContent').style.display = '';
          document.getElementById('buySuccessMessage').style.display = 'none';
          
          const submitBtn = document.querySelector('.buy-form button[type="submit"]');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Request';
          }
        }, 600);
      }
    }
  });

  // Close overlays with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (trialOverlay && trialOverlay.classList.contains('active')) {
        trialOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form after overlay closes
        setTimeout(() => {
          document.getElementById('trialFormContent').reset();
          document.getElementById('trialFormContent').style.display = '';
          document.getElementById('trialSuccessMessage').style.display = 'none';
          
          const submitBtn = document.querySelector('.trial-form button[type="submit"]');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit';
          }
        }, 600);
      }
      if (buyOverlay && buyOverlay.classList.contains('active')) {
        buyOverlay.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset form after overlay closes
        setTimeout(() => {
          document.getElementById('buyFormContent').reset();
          document.getElementById('buyIntroText').style.display = '';
          document.getElementById('buyFormContent').style.display = '';
          document.getElementById('buySuccessMessage').style.display = 'none';
          
          const submitBtn = document.querySelector('.buy-form button[type="submit"]');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Send Request';
          }
        }, 600);
      }
    }
  });

  // Form submission handlers
  const trialForm = document.querySelector('.trial-form');
  const buyForm = document.querySelector('.buy-form');

  // Pages that build their own trial request (trial-fonts.html sends ONE email listing every
  // font the visitor ticked) mark the form with data-custom-submit. Binding the generic
  // handler there too sent a second, wrong email per submit: font_requested came from the
  // overlay heading ("Request Trial Fonts") instead of the chosen fonts, so the dispatcher
  // could not parse it and the visitor got a "not ready yet" reply.
  if (trialForm && !trialForm.hasAttribute('data-custom-submit')) {
    trialForm.addEventListener('submit', function(e) {
      e.preventDefault();
      sendTrialEmail();
    });
  }

  if (buyForm) {
    buyForm.addEventListener('submit', function(e) {
      e.preventDefault();
      sendBuyEmail();
    });
  }
}

// ====== COLLAPSIBLE SECTIONS ======
let collapsibleInitialized = false;
function initCollapsibleSections() {
  // Only set up event delegation once
  if (collapsibleInitialized) return;
  collapsibleInitialized = true;
  
  // Use event delegation on document to handle dynamically added elements
  document.addEventListener('click', function(e) {
    const header = e.target.closest('.collapsible-header');
    if (!header) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const content = header.nextElementSibling;
    if (!content || !content.classList.contains('collapsible-content')) return;
    
    // Toggle active class on header
    header.classList.toggle('active');
    
    // Toggle active class on content
    content.classList.toggle('active');
  });
}

// ====== CHECKBOX FUNCTIONALITY ======
function initCheckboxLogic() {
  // Find all family checkboxes in the buy form
  const buyForm = document.querySelector('.buy-form');
  if (!buyForm) return;

  const fullFamilyCheckbox = buyForm.querySelector('input[name="family"][value="entire"]');
  const individualCheckboxes = buyForm.querySelectorAll('input[name="family"]:not([value="entire"])');

  if (!fullFamilyCheckbox || individualCheckboxes.length === 0) return;

  // When "Full Family" is checked/unchecked, check/uncheck all individual options
  fullFamilyCheckbox.addEventListener('change', function() {
    individualCheckboxes.forEach(checkbox => {
      checkbox.checked = this.checked;
    });
  });

  // When any individual option is unchecked, uncheck "Full Family"
  individualCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
      if (!this.checked) {
        fullFamilyCheckbox.checked = false;
      } else {
        // If all individual options are checked, check "Full Family"
        const allChecked = Array.from(individualCheckboxes).every(cb => cb.checked);
        if (allChecked) {
          fullFamilyCheckbox.checked = true;
        }
      }
    });
  });
}

// ====== TRIAL FORM CONDITIONAL LOGIC ======
function initTrialFormLogic() {
  const useTypeRadios = document.querySelectorAll('input[name="useType"]');
  const clientFields = document.getElementById('clientFields');
  const studentFields = document.getElementById('studentFields');
  const clientConsent = document.getElementById('clientConsent');
  const studentConsent = document.getElementById('studentConsent');

  if (!useTypeRadios.length || !clientFields || !studentFields) return;

  useTypeRadios.forEach(radio => {
    radio.addEventListener('change', function() {
      // Hide all conditional sections first
      clientFields.style.display = 'none';
      studentFields.style.display = 'none';
      clientConsent.style.display = 'none';
      studentConsent.style.display = 'none';

      // Show relevant sections based on selection
      if (this.value === 'Client') {
        clientFields.style.display = 'block';
        clientConsent.style.display = 'block';
      } else if (this.value === 'Student') {
        studentFields.style.display = 'block';
        studentConsent.style.display = 'block';
      }
    });
  });
}

// ====== GSAP DRAGGABLE MARQUEE ======
function initDraggableMarquee() {
  const marqueeContents = document.querySelectorAll('.marquee-content');
  if (!marqueeContents.length || typeof gsap === 'undefined') return;

  // Wait for layout to be calculated before initializing
  requestAnimationFrame(() => {
    // Force a layout recalculation to ensure accurate positions
    marqueeContents.forEach(content => {
      if (content.offsetHeight === 0) return; // Skip if not visible
      content.offsetHeight; // Force layout recalculation
    });

    marqueeContents.forEach((marqueeContent, index) => {
      // Remove CSS animation to avoid conflicts
      marqueeContent.style.animation = 'none';

      const texts = marqueeContent.querySelectorAll('.marquee-text, .marquee-img');
      if (texts.length === 0) return;

      // Different speeds for different marquees
      const speed = index === 0 ? 1.5 : 0.8; // First marquee (top) = 1.5, second marquee (bottom) = 0.8
      const paddingRight = index === 0 ? 60 : 100; // First marquee (top) = 60px, second marquee (bottom) = 100px

      // Check if we're on the Kaldanit or Yeffe page - reverse direction for left-to-right
      const isKaldanitPage = document.body.classList.contains('kaldanit-page');
      const isYeffePage = document.body.classList.contains('yeffe-page');
      const isReversed = (isKaldanitPage || isYeffePage) && index === 0; // Only reverse the first (top) marquee on these pages

      // Create horizontal loop with GSAP
      const tl = horizontalLoop(texts, {
        repeat: -1,
        speed: speed,
        draggable: true,
        reversed: isReversed,
        paddingRight: paddingRight
      });

      // Add hover functionality to the entire marquee content
      marqueeContent.addEventListener("mouseenter", () => {
        gsap.to(tl, {timeScale: 0.25, overwrite: true, duration: 0.5});
      });
      marqueeContent.addEventListener("mouseleave", () => {
        gsap.to(tl, {timeScale: 1, overwrite: true, duration: 0.5});
      });

      // Debug: Track speed of each span
      let lastPositions = [];
      let debugInterval;
      
      function startDebug() {
        lastPositions = Array.from(texts).map(el => ({
          element: el,
          xPercent: gsap.getProperty(el, "xPercent") || 0,
          timestamp: Date.now()
        }));
        
        debugInterval = setInterval(() => {
          const currentTime = Date.now();
          const timeDiff = currentTime - lastPositions[0].timestamp;
          
          texts.forEach((el, i) => {
            const currentXPercent = gsap.getProperty(el, "xPercent") || 0;
            const lastXPercent = lastPositions[i].xPercent;
            const speed = Math.abs(currentXPercent - lastXPercent) / (timeDiff / 1000); // % per second
            
            // console.log(`Marquee ${index}, Span ${i}: Speed = ${speed.toFixed(2)}% per second, Position = ${currentXPercent.toFixed(2)}%`);
            
            lastPositions[i] = {
              element: el,
              xPercent: currentXPercent,
              timestamp: currentTime
            };
          });
          // console.log('---');
        }, 1000); // Check every second
      }
      
      // Start debugging after a short delay to let the animation begin
      setTimeout(startDebug, 1000);
    });
  }); // Close requestAnimationFrame

  // GSAP Horizontal Loop function (from CodePen example)
  function horizontalLoop(items, config) {
    items = gsap.utils.toArray(items);
    config = config || {};
    let tl = gsap.timeline({repeat: config.repeat, paused: config.paused, defaults: {ease: "none"}, onReverseComplete: () => tl.totalTime(tl.rawTime() + tl.duration() * 100)}),
        length = items.length,
        startX = items[0].offsetLeft,
        times = [],
        widths = [],
        xPercents = [],
        curIndex = 0,
        pixelsPerSecond = (config.speed || 1) * 100,
        snap = config.snap === false ? v => v : gsap.utils.snap(config.snap || 1),
        populateWidths = () => items.forEach((el, i) => {
          widths[i] = parseFloat(gsap.getProperty(el, "width", "px"));
          xPercents[i] = snap(parseFloat(gsap.getProperty(el, "x", "px")) / widths[i] * 100 + gsap.getProperty(el, "xPercent"));
        }),
        getTotalWidth = () => items[length-1].offsetLeft + xPercents[length-1] / 100 * widths[length-1] - startX + items[length-1].offsetWidth * gsap.getProperty(items[length-1], "scaleX") + (parseFloat(config.paddingRight) || 0),
        totalWidth, curX, distanceToStart, distanceToLoop, item, i;
    
    populateWidths();
    gsap.set(items, {
      xPercent: i => xPercents[i]
    });
    gsap.set(items, {x: 0});
    totalWidth = getTotalWidth();
    
    for (i = 0; i < length; i++) {
      item = items[i];
      curX = xPercents[i] / 100 * widths[i];
      distanceToStart = item.offsetLeft + curX - startX;
      distanceToLoop = distanceToStart + widths[i] * gsap.getProperty(item, "scaleX");
      tl.to(item, {xPercent: snap((curX - distanceToLoop) / widths[i] * 100), duration: distanceToLoop / pixelsPerSecond}, 0)
        .fromTo(item, {xPercent: snap((curX - distanceToLoop + totalWidth) / widths[i] * 100)}, {xPercent: xPercents[i], duration: (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond, immediateRender: false}, distanceToLoop / pixelsPerSecond)
        .add("label" + i, distanceToStart / pixelsPerSecond);
      times[i] = distanceToStart / pixelsPerSecond;
    }
    
    function toIndex(index, vars) {
      vars = vars || {};
      (Math.abs(index - curIndex) > length / 2) && (index += index > curIndex ? -length : length);
      let newIndex = gsap.utils.wrap(0, length, index),
          time = times[newIndex];
      if (time > tl.time() !== index > curIndex) {
        vars.modifiers = {time: gsap.utils.wrap(0, tl.duration())};
        time += tl.duration() * (index > curIndex ? 1 : -1);
      }
      curIndex = newIndex;
      vars.overwrite = true;
      return tl.tweenTo(time, vars);
    }
    
    tl.next = vars => toIndex(curIndex+1, vars);
    tl.previous = vars => toIndex(curIndex-1, vars);
    tl.current = () => curIndex;
    tl.toIndex = (index, vars) => toIndex(index, vars);
    tl.updateIndex = () => curIndex = Math.round(tl.progress() * (items.length - 1));
    tl.times = times;
    tl.progress(1, true).progress(0, true);
    
    if (config.reversed) {
      tl.vars.onReverseComplete();
      tl.reverse();
    }
    
    if (config.draggable && typeof(Draggable) === "function") {
      let proxy = document.createElement("div"),
          wrap = gsap.utils.wrap(0, 1),
          ratio, startProgress, draggable, dragSnap, roundFactor,
          align = () => tl.progress(wrap(startProgress + (draggable.startX - draggable.x) * ratio)),
          syncIndex = () => tl.updateIndex();
      
      draggable = Draggable.create(proxy, {
        trigger: items[0].parentNode,
        type: "x",
        onPress() {
          startProgress = tl.progress();
          tl.progress(0);
          populateWidths();
          totalWidth = getTotalWidth();
          ratio = 1 / totalWidth;
          dragSnap = totalWidth / items.length;
          roundFactor = Math.pow(10, ((dragSnap + "").split(".")[1] || "").length);
          tl.progress(startProgress);
        },
        onDrag: align,
        onThrowUpdate: align,
        inertia: true,
        snap: value => {
          let n = Math.round(parseFloat(value) / dragSnap) * dragSnap * roundFactor;
          return (n - n % 1) / roundFactor;
        },
        onRelease: syncIndex,
        onThrowComplete: () => gsap.set(proxy, {x: 0}) && syncIndex()
      })[0];
    }
    
    return tl;
  }
}

// ====== GSAP DRAGGABLE MARQUEE, FIXED VERSION (test: pages that set window.NT_MARQUEE_FIX = true) ======
// Bug in the original: widths are measured once, before the web fonts finish loading. The loop animates
// in xPercent (relative to each item's own width), so when the real font swaps in and every item changes
// width by a different ratio, items move at different pixel speeds and drift into each other.
// Fix: build only after document.fonts.ready, and rebuild (keeping the position) when fonts load later
// or the window is resized. The per-second debug interval from the original is dropped.
function initDraggableMarqueeFixed() {
  const marqueeContents = document.querySelectorAll('.marquee-content');
  if (!marqueeContents.length || typeof gsap === 'undefined') return;

  const loops = []; // { content, index, tl, draggable }

  function build(entry, progress) {
    const { content, index } = entry;
    const texts = content.querySelectorAll('.marquee-text, .marquee-img');
    if (!texts.length || content.offsetHeight === 0) return;
    content.style.animation = 'none';
    const speed = index === 0 ? 1.5 : 0.8;
    const paddingRight = index === 0 ? 60 : 100;
    const reversed = (document.body.classList.contains('kaldanit-page') || document.body.classList.contains('yeffe-page')) && index === 0;
    entry.tl = horizontalLoop(texts, { repeat: -1, speed, draggable: true, reversed, paddingRight }, entry);
    if (typeof progress === 'number') entry.tl.progress(progress);
  }

  function rebuildAll() {
    loops.forEach(entry => {
      const progress = entry.tl ? entry.tl.progress() : undefined;
      const timeScale = entry.tl ? entry.tl.timeScale() : 1;
      if (entry.draggable) { entry.draggable.kill(); entry.draggable = null; }
      if (entry.tl) entry.tl.kill();
      const texts = entry.content.querySelectorAll('.marquee-text, .marquee-img');
      gsap.set(texts, { clearProps: 'transform' });
      build(entry, progress);
      if (entry.tl) entry.tl.timeScale(timeScale);
    });
  }

  function start() {
    marqueeContents.forEach((content, index) => {
      const entry = { content, index, tl: null, draggable: null };
      loops.push(entry);
      content.addEventListener('mouseenter', () => entry.tl && gsap.to(entry.tl, { timeScale: 0.25, overwrite: true, duration: 0.5 }));
      content.addEventListener('mouseleave', () => entry.tl && gsap.to(entry.tl, { timeScale: 1, overwrite: true, duration: 0.5 }));
      build(entry);
    });

    let t;
    const later = () => { clearTimeout(t); t = setTimeout(rebuildAll, 200); };
    window.addEventListener('resize', later);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', later);
  }

  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => requestAnimationFrame(start));

  // Same GSAP horizontalLoop as the original, plus: the Draggable is stored on `entry` so it can be killed on rebuild.
  function horizontalLoop(items, config, entry) {
    items = gsap.utils.toArray(items);
    config = config || {};
    let tl = gsap.timeline({repeat: config.repeat, paused: config.paused, defaults: {ease: "none"}, onReverseComplete: () => tl.totalTime(tl.rawTime() + tl.duration() * 100)}),
        length = items.length,
        startX = items[0].offsetLeft,
        times = [],
        widths = [],
        xPercents = [],
        curIndex = 0,
        pixelsPerSecond = (config.speed || 1) * 100,
        snap = config.snap === false ? v => v : gsap.utils.snap(config.snap || 1),
        populateWidths = () => items.forEach((el, i) => {
          widths[i] = parseFloat(gsap.getProperty(el, "width", "px"));
          xPercents[i] = snap(parseFloat(gsap.getProperty(el, "x", "px")) / widths[i] * 100 + gsap.getProperty(el, "xPercent"));
        }),
        getTotalWidth = () => items[length-1].offsetLeft + xPercents[length-1] / 100 * widths[length-1] - startX + items[length-1].offsetWidth * gsap.getProperty(items[length-1], "scaleX") + (parseFloat(config.paddingRight) || 0),
        totalWidth, curX, distanceToStart, distanceToLoop, item, i;

    populateWidths();
    gsap.set(items, { xPercent: i => xPercents[i] });
    gsap.set(items, {x: 0});
    totalWidth = getTotalWidth();

    for (i = 0; i < length; i++) {
      item = items[i];
      curX = xPercents[i] / 100 * widths[i];
      distanceToStart = item.offsetLeft + curX - startX;
      distanceToLoop = distanceToStart + widths[i] * gsap.getProperty(item, "scaleX");
      tl.to(item, {xPercent: snap((curX - distanceToLoop) / widths[i] * 100), duration: distanceToLoop / pixelsPerSecond}, 0)
        .fromTo(item, {xPercent: snap((curX - distanceToLoop + totalWidth) / widths[i] * 100)}, {xPercent: xPercents[i], duration: (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond, immediateRender: false}, distanceToLoop / pixelsPerSecond)
        .add("label" + i, distanceToStart / pixelsPerSecond);
      times[i] = distanceToStart / pixelsPerSecond;
    }

    tl.progress(1, true).progress(0, true);
    if (config.reversed) {
      tl.vars.onReverseComplete();
      tl.reverse();
    }

    if (config.draggable && typeof(Draggable) === "function") {
      let proxy = document.createElement("div"),
          wrap = gsap.utils.wrap(0, 1),
          ratio, startProgress, draggable, dragSnap, roundFactor,
          align = () => tl.progress(wrap(startProgress + (draggable.startX - draggable.x) * ratio));
      draggable = Draggable.create(proxy, {
        trigger: items[0].parentNode,
        type: "x",
        onPress() {
          startProgress = tl.progress();
          tl.progress(0);
          populateWidths();
          totalWidth = getTotalWidth();
          ratio = 1 / totalWidth;
          dragSnap = totalWidth / items.length;
          roundFactor = Math.pow(10, ((dragSnap + "").split(".")[1] || "").length);
          tl.progress(startProgress);
        },
        onDrag: align,
        onThrowUpdate: align,
        inertia: true,
        snap: value => {
          let n = Math.round(parseFloat(value) / dragSnap) * dragSnap * roundFactor;
          return (n - n % 1) / roundFactor;
        },
        onThrowComplete: () => gsap.set(proxy, {x: 0})
      })[0];
      if (entry) entry.draggable = draggable;
    }
    return tl;
  }
}

// ====== CIRCLE MARQUEE ======
function initCircleMarquee() {
  const circleMarqueeContent = document.querySelector('.circle-marquee-content');
  if (!circleMarqueeContent || typeof gsap === 'undefined') return;

  // Get total width of all content
  const totalWidth = circleMarqueeContent.offsetWidth;
  const circleWidth = 36; // Circle width
  
  // Set initial position
  gsap.set(circleMarqueeContent, { x: circleWidth });
  
  // Simple infinite scroll
  gsap.to(circleMarqueeContent, {
    x: circleWidth - totalWidth,
    duration: totalWidth / 25,
    ease: "none",
    repeat: -1
  });
}

// ====== DYNAMIC MENU WIDTH ======
function initDynamicMenuWidth() {
  const stickyGreenCircle = document.querySelector('.sticky-green-circle');
  const menuBackground = document.querySelector('.menu-background');
  const menuItems = document.querySelector('.menu-items');
  
  if (!stickyGreenCircle || !menuBackground || !menuItems) return;

  // Calculate the content width
  function calculateMenuWidth() {
    // Create a temporary clone to measure
    const tempClone = menuItems.cloneNode(true);
    tempClone.style.position = 'absolute';
    tempClone.style.visibility = 'hidden';
    tempClone.style.opacity = '1';
    tempClone.style.width = 'auto';
    tempClone.style.display = 'flex';
    
    // Add to DOM temporarily
    document.body.appendChild(tempClone);
    
    // Measure the width
    const contentWidth = tempClone.offsetWidth;
    
    // Remove temporary clone
    document.body.removeChild(tempClone);
    
    // Calculate total width with full padding (36px on each side)
    const totalWidth = contentWidth + 72;
    
    // Set CSS variables for animation
    stickyGreenCircle.style.setProperty('--menu-width', totalWidth + 'px');
    stickyGreenCircle.style.setProperty('--menu-padding', '0 36px');
  }

  // Calculate after a short delay to ensure DOM is ready
  setTimeout(calculateMenuWidth, 100);
  window.addEventListener('resize', calculateMenuWidth);
}


// ====== STICKY NAVIGATION ======
function initStickyNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ====== SCROLL BUTTONS ======
function initScrollButtons() {
  const scrollButtons = document.querySelector('.scroll-buttons');
  const scrollSection = document.querySelector('.scroll-buttons-section');
  
  if (!scrollButtons || !scrollSection || typeof gsap === 'undefined') return;

  // Use GSAP ScrollTrigger for smooth animations
  gsap.registerPlugin(ScrollTrigger);
  
  ScrollTrigger.create({
    trigger: scrollSection,
    start: "top bottom",
    end: "bottom top",
    scrub: 0.3, // Smooth scrubbing
    onUpdate: (self) => {
      const progress = self.progress;
      
      // 0-45% progress: small buttons
      // 45-80% progress: large buttons
      // 80-100% progress: small buttons
      // Don't add 'large' class on mobile
      if (window.innerWidth > 768) {
        if (progress > 0.45 && progress <= 0.8) {
          scrollButtons.classList.add('large');
        } else {
          scrollButtons.classList.remove('large');
        }
      } else {
        // On mobile, always remove 'large' class
        scrollButtons.classList.remove('large');
      }
    }
  });
}


function initInitialNavState() {
  const stickyNav = document.querySelector('.sticky-nav');
  const stickyGreenCircle = document.querySelector('.sticky-green-circle');
  const coverHeader = document.querySelector('.cover-header');
  
  if (!stickyNav || !stickyGreenCircle || !coverHeader) return;
  
  // Check initial scroll position
  const headerRect = coverHeader.getBoundingClientRect();
  const disappearThreshold = -(headerRect.height - 30);
  const shouldTrigger = headerRect.top >= (disappearThreshold + 40);
  
  if (!shouldTrigger) {
    // We're already past the trigger point, hide nav and show circle
    stickyNav.style.transition = 'none'; // No transition on initial load
    stickyNav.style.opacity = '0';
    stickyNav.style.top = '32px';
    
    stickyGreenCircle.style.transition = 'none'; // No transition on initial load
    stickyGreenCircle.style.opacity = '1';
  }
}

function initScrollButtonClicks() {
  // Simple click handler for scroll buttons
  document.addEventListener('click', function(e) {
    if (e.target.id === 'scrollTrialBtn') {
      const trialOverlay = document.getElementById('trialOverlay');
      if (trialOverlay) {
        trialOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Recalculate viewport height for iOS Safari
        if (window.innerWidth <= 768) {
          setViewportHeight();
        }
      }
    }
    
    if (e.target.id === 'scrollBuyBtn') {
      const buyOverlay = document.getElementById('buyOverlay');
      if (buyOverlay) {
        buyOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Recalculate viewport height for iOS Safari
        if (window.innerWidth <= 768) {
          setViewportHeight();
        }
      }
    }
  });
}

// ====== MOBILE MENU ======
function initMobileMenu() {
  const mobileHamburgerCircle = document.getElementById('mobileHamburgerCircle');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const closeBtn = document.getElementById('closeMobileMenu');
  
  if (!mobileHamburgerCircle || !mobileOverlay || !closeBtn) return;
  
  // Show/hide based on screen size
  function updateVisibility() {
    if (window.innerWidth <= 768) {
      mobileHamburgerCircle.style.display = 'block';
    } else {
      mobileHamburgerCircle.style.display = 'none';
      mobileOverlay.classList.remove('active');
    }
  }
  
  // Initial visibility check
  updateVisibility();
  
  // Open menu
  mobileHamburgerCircle.addEventListener('click', () => {
    mobileOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Recalculate viewport height for iOS Safari
    if (window.innerWidth <= 768) {
      setViewportHeight();
    }
  });
  
  // Close menu
  closeBtn.addEventListener('click', () => {
    mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
  });
  
  // Close menu when clicking overlay background
  mobileOverlay.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) {
      mobileOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
  
  // Handle window resize
  window.addEventListener('resize', updateVisibility);
}

// ====== TYPEWRITER EFFECT FOR KALDANIT PAGE ======
function initTypewriterEffect() {
  // Only apply to Kaldanit page
  if (!document.body.classList.contains('kaldanit-page')) return;
  
  // Wait for header to load, check multiple times
  let attempts = 0;
  const maxAttempts = 20; // Check for up to 2 seconds (20 * 100ms)
  
  function tryInitTypewriter() {
    const coverTitleDiv = document.querySelector('.cover-title div');
    
    if (coverTitleDiv && coverTitleDiv.textContent) {
      const fullText = coverTitleDiv.textContent.trim();
      if (fullText) {
        // Clear the text initially (CSS already hides it)
        coverTitleDiv.textContent = '';
        // Make it visible and add active class
        coverTitleDiv.classList.add('typewriter-active');
        
        // Typewriter effect
        let charIndex = 0;
        const typeSpeed = 100; // milliseconds per character
        const cursorChar = '|';
        const textWithoutCursor = fullText.replace(cursorChar, '');
        let cursorSpan = null;
        let blinkInterval = null;
        
        function startBlinking() {
          if (cursorSpan && !blinkInterval) {
            let isVisible = true; // Start visible
            // Blink function
            const blink = () => {
              cursorSpan.style.opacity = isVisible ? '1' : '0';
              isVisible = !isVisible;
            };
            // Start with cursor visible
            cursorSpan.style.opacity = '1'; // Start visible
            // First blink happens immediately, then continue every 500ms
            blink(); // First blink immediately
            blinkInterval = setInterval(blink, 500); // Then continue every 500ms
          }
        }
        
        function typeChar() {
          if (charIndex < textWithoutCursor.length) {
            // Type the text without cursor
            coverTitleDiv.textContent = textWithoutCursor.substring(0, charIndex + 1);
            charIndex++;
            setTimeout(typeChar, typeSpeed);
          } else {
            // Add the cursor and start blinking immediately (no delay)
            cursorSpan = document.createElement('span');
            cursorSpan.className = 'typewriter-cursor';
            cursorSpan.textContent = cursorChar;
            coverTitleDiv.appendChild(cursorSpan);
            
            // Start blinking animation immediately - starts hidden, then appears
            startBlinking();
          }
        }
        
        // Start typing immediately
        typeChar();
        return true; // Success
      }
    }
    
    // If not found and haven't exceeded max attempts, try again
    if (attempts < maxAttempts) {
      attempts++;
      setTimeout(tryInitTypewriter, 100);
    }
    
    return false;
  }
  
  // Start trying after a short initial delay
  setTimeout(tryInitTypewriter, 200);
}

// ====== TRUNCATE TEXT TO SPECIFIED WORD COUNT ON MOBILE ======
// Usage: Add class "truncate-text" to .type-area and data attribute "data-truncate-words" with word count
// Example: <div class="type-area truncate-text" data-truncate-words="40">...</div>
function initTextTruncations() {
  const textAreas = document.querySelectorAll('.type-area.truncate-text');
  
  textAreas.forEach((textArea) => {
    const wordCount = parseInt(textArea.getAttribute('data-truncate-words')) || 80;
    const debug = textArea.hasAttribute('data-truncate-debug');
    
    const originalText = textArea.textContent || textArea.innerText;
    const words = originalText.trim().split(/\s+/);
    
    if (debug) {
      console.log(`Text truncate initialized:`, {
        element: textArea,
        wordCount: wordCount,
        originalWordCount: words.length,
        originalText: originalText.substring(0, 100) + '...'
      });
    }
    
    function truncateText() {
      const isMobile = window.innerWidth <= 768;
      
      if (isMobile) {
        // Mobile: truncate to specified word count
        if (words.length > wordCount) {
          const truncated = words.slice(0, wordCount).join(' ') + '...';
          if (textArea.textContent !== truncated) {
            textArea.textContent = truncated;
            if (debug) console.log(`Text truncated to ${wordCount} words on mobile`, textArea);
          }
        } else {
          // Text is already short enough, ensure it's not truncated
          if (textArea.textContent !== originalText) {
            textArea.textContent = originalText;
          }
        }
      } else {
        // Desktop: restore original text
        if (textArea.textContent !== originalText) {
          textArea.textContent = originalText;
          if (debug) console.log('Original text restored on desktop', textArea);
        }
      }
    }
    
    // Run on load and resize
    truncateText();
    
    // Store the truncate function on the element for manual control
    textArea._truncateFunction = truncateText;
    
    // Add resize listener (we'll debounce this globally)
    if (!window._truncateResizeHandler) {
      let resizeTimeout;
      window._truncateResizeHandler = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          document.querySelectorAll('.type-area.truncate-text').forEach(el => {
            if (el._truncateFunction) el._truncateFunction();
          });
        }, 100);
      };
      window.addEventListener('resize', window._truncateResizeHandler);
    }
  });
}

function boot() { 
  initStickyNav();
  initScrollButtons();
  initScrollButtonClicks();
  initTypingControls(); 
  initGlyphGrid(); 
  initPreviewGlyph();
  adjustPreviewHeight(); 
  initParallax();
  preserveMultiLineBreaks(); // Preserve line breaks before initializing responsive sections
  initResponsiveSection();
  initCarousels();
  initInvertToggle();
  initMobileMenu();
  initCustomDropdown();
  initOverlayForms();
  initCollapsibleSections();
  initCheckboxLogic();
  initTrialFormLogic();
  // Weights marquee: fixed version on every page since 2026-09-13 (old initDraggableMarquee kept for one-line rollback).
  initDraggableMarqueeFixed();
  initCircleMarquee();
  initDynamicMenuWidth();
  initInitialNavState();
  initTypewriterEffect();
  initTextTruncations();
  
  // Additional immediate auto-fit for responsive section
  setTimeout(() => {
    const responsiveSection = document.querySelector('.responsive-section');
    if (responsiveSection) {
      const textArea = responsiveSection.querySelector('.responsive-text');
      if (textArea) {
        // Force single line and trigger auto-fit
        textArea.style.whiteSpace = 'nowrap';
        
        const sectionData = autoFitManager.sections.get(responsiveSection);
        if (sectionData) {
          autoFitManager.updateSectionSize(sectionData);
        }
      }
    }
  }, 50);
}

document.addEventListener('DOMContentLoaded', boot); 
window.addEventListener('resize', () => {
  adjustPreviewHeight();
  // The responsive section resize is handled within initResponsiveSection
});

// ====== FIX MOBILE VIEWPORT HEIGHT ISSUE ======
// Based on: https://css-tricks.com/the-trick-to-viewport-units-on-mobile/
function setViewportHeight() {
  // First we get the viewport height and we multiple it by 1% to get a value for a vh unit
  let vh = window.innerHeight * 0.01;
  // Then we set the value in the --vh custom property to the root of the document
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

// Set initial viewport height
setViewportHeight();

// Store the initial height to detect significant changes
let initialHeight = window.innerHeight;
let lastHeight = window.innerHeight;

// Update viewport height only on significant resize events (orientation change, major resize)
// This prevents jumping when Safari address bar appears/disappears during scroll
window.addEventListener('resize', () => {
  const currentHeight = window.innerHeight;
  const heightDifference = Math.abs(currentHeight - lastHeight);
  
  // Only update if the height change is significant (orientation change or major resize)
  // This prevents updates when Safari address bar shows/hides during scroll
  if (heightDifference > 100 || 
      (window.innerWidth > window.innerHeight && lastHeight < window.innerHeight) || // Landscape
      (window.innerWidth < window.innerHeight && lastHeight > window.innerHeight)) { // Portrait
    setViewportHeight();
    lastHeight = currentHeight;
  }
});

// Also update on orientation change for better reliability
window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    setViewportHeight();
    lastHeight = window.innerHeight;
  }, 100);
});

// ====== ARABIC LETTER-SPACING FIX FOR SAFARI ======
// Detect Arabic characters and wrap them in spans with no letter-spacing
function isArabic(char) {
  // Arabic Unicode ranges
  const arabicRanges = [
    [0x0600, 0x06FF], // Arabic
    [0x0750, 0x077F], // Arabic Supplement
    [0x08A0, 0x08FF], // Arabic Extended-A
    [0xFB50, 0xFDFF], // Arabic Presentation Forms-A
    [0xFE70, 0xFEFF], // Arabic Presentation Forms-B
  ];
  
  const code = char.charCodeAt(0);
  return arabicRanges.some(([start, end]) => code >= start && code <= end);
}

function containsArabic(text) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

function isArabicEnabledPage() {
  if (typeof document === 'undefined') return false;
  const body = document.body;
  if (!body) return false;
  return body.classList.contains('safra-page') ||
         body.classList.contains('middle-east-page') ||
         body.classList.contains('arabic-page');
}

function getCaretInfo(typeArea) {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!typeArea.contains(range.startContainer)) return null;

  // Compute caret offset from start of the typeArea text
  const preCaretRange = range.cloneRange();
  preCaretRange.selectNodeContents(typeArea);
  preCaretRange.setEnd(range.startContainer, range.startOffset);
  return {
    offset: preCaretRange.toString().length,
    isCollapsed: selection.isCollapsed
  };
}

function restoreCaret(typeArea, caretInfo) {
  if (!caretInfo) return;
  const { offset, isCollapsed } = caretInfo;
  const selection = window.getSelection();
  if (!selection) return;

  let currentOffset = 0;
  const walker = document.createTreeWalker(typeArea, NodeFilter.SHOW_TEXT, null);
  let node;

  while ((node = walker.nextNode())) {
    const nextOffset = currentOffset + node.textContent.length;
    if (offset <= nextOffset) {
      const pos = Math.max(0, Math.min(node.textContent.length, offset - currentOffset));
      const range = document.createRange();
      range.setStart(node, pos);
      range.collapse(isCollapsed);
      selection.removeAllRanges();
      selection.addRange(range);
      return;
    }
    currentOffset = nextOffset;
  }

  // Fallback: place at end
  const range = document.createRange();
  range.selectNodeContents(typeArea);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function wrapArabicCharacters() {
  // Only apply on Safari
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isIOS = /iP(hone|od|ad)/i.test(navigator.userAgent);
  const isMobileSafari = isSafari && isIOS;
  if (!isSafari || !isArabicEnabledPage()) return;
  
  const typeAreas = document.querySelectorAll('.type-area');
  
  typeAreas.forEach(typeArea => {
    const text = typeArea.textContent || '';
    
    // Mobile Safari: avoid DOM rewrites, but enforce zero letter-spacing when Arabic is present
    if (isMobileSafari) {
      if (containsArabic(text)) {
        typeArea.style.letterSpacing = '0';
      }
      return;
    }
    
    if (!containsArabic(text)) return; // Only run when Arabic is present
    
    // Check if this is the responsive section
    const isResponsiveSection = typeArea.closest('.responsive-section');
    
    const caretInfo = getCaretInfo(typeArea);
    
    // Always process - don't skip based on flag for live updates
    let newHTML = '';
    let currentArabicGroup = '';
    let currentNonArabicGroup = '';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      if (isArabic(char)) {
        // If we were building a non-Arabic group, flush it first
        if (currentNonArabicGroup) {
          newHTML += currentNonArabicGroup;
          currentNonArabicGroup = '';
        }
        // Add to Arabic group
        currentArabicGroup += char;
      } else {
        // If we were building an Arabic group, flush it first
        if (currentArabicGroup) {
          // For responsive section, use CSS class only (no inline styles)
          // For other sections, use inline styles for stronger override
          if (isResponsiveSection) {
            newHTML += `<span class="arabic-no-spacing" dir="rtl">${currentArabicGroup}</span>`;
          } else {
            newHTML += `<span class="arabic-no-spacing" dir="rtl" style="letter-spacing: 0 !important; direction: rtl;">${currentArabicGroup}</span>`;
          }
          currentArabicGroup = '';
        }
        // Add to non-Arabic group
        currentNonArabicGroup += char;
      }
    }
    
    // Flush any remaining groups
    if (currentArabicGroup) {
      if (isResponsiveSection) {
        newHTML += `<span class="arabic-no-spacing" dir="rtl">${currentArabicGroup}</span>`;
      } else {
        newHTML += `<span class="arabic-no-spacing" dir="rtl" style="letter-spacing: 0 !important; direction: rtl;">${currentArabicGroup}</span>`;
      }
    }
    if (currentNonArabicGroup) {
      newHTML += currentNonArabicGroup;
    }
    
    // Only update if content has changed
    if (typeArea.innerHTML !== newHTML) {
      typeArea.innerHTML = newHTML;
      // Restore caret to original logical position to prevent jumps
      restoreCaret(typeArea, caretInfo);
      
      // If this is the responsive section, trigger auto-fit recalculation
      if (isResponsiveSection) {
        const sectionData = autoFitManager?.sections?.get(typeArea.closest('.responsive-section'));
        if (sectionData) {
          // Small delay to ensure DOM is updated
          setTimeout(() => {
            autoFitManager.updateSectionSize(sectionData);
          }, 50);
        }
      }
    }
  });
}

// Run on page load and when content changes
document.addEventListener('DOMContentLoaded', wrapArabicCharacters);

// Update Arabic character wrapping in real-time when user types
function setupLiveArabicUpdate() {
  if (!isArabicEnabledPage()) return;
  const typeAreas = document.querySelectorAll('.type-area');
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isIOS = /iP(hone|od|ad)/i.test(navigator.userAgent);
  const isMobileSafari = isSafari && isIOS;
  
  typeAreas.forEach(typeArea => {
    let isTyping = false;
    let typingTimeout;
    
    // Listen for keydown to detect when user starts typing
    typeArea.addEventListener('keydown', function() {
      isTyping = true;
      clearTimeout(typingTimeout);
    });
    
    // Listen for input events but delay processing until user stops typing
    typeArea.addEventListener('input', function() {
      isTyping = true;
      clearTimeout(typingTimeout);
      
      if (isMobileSafari) {
        typingTimeout = setTimeout(() => {
          isTyping = false;
          if (containsArabic(typeArea.textContent || '')) {
            typeArea.style.letterSpacing = '0';
          }
        }, 50);
        return;
      }
      
      // Only process after user has stopped typing for a longer period
      typingTimeout = setTimeout(() => {
        isTyping = false;
        wrapArabicCharacters();
      }, 500); // Increased delay to avoid splitting words
    });
    
    // Handle paste events immediately
    typeArea.addEventListener('paste', function() {
      clearTimeout(typingTimeout);
      if (isMobileSafari) {
        setTimeout(() => {
          if (containsArabic(typeArea.textContent || '')) {
            typeArea.style.letterSpacing = '0';
          }
        }, 50);
        return;
      }
      setTimeout(() => {
        wrapArabicCharacters();
      }, 100);
    });
    
    // Also use MutationObserver but only when not actively typing
    const observer = new MutationObserver(function(mutations) {
      if (!isTyping) {
        mutations.forEach(function(mutation) {
          if (mutation.type === 'childList' || mutation.type === 'characterData') {
            clearTimeout(typeArea.arabicUpdateTimeout);
            typeArea.arabicUpdateTimeout = setTimeout(() => {
              if (isMobileSafari) {
                if (containsArabic(typeArea.textContent || '')) {
                  typeArea.style.letterSpacing = '0';
                }
                return;
              }
              wrapArabicCharacters();
            }, 100);
          }
        });
      }
    });
    
    // Start observing
    observer.observe(typeArea, {
      childList: true,
      subtree: true,
      characterData: true
    });
  });
}

// Setup live updates when DOM is ready
document.addEventListener('DOMContentLoaded', setupLiveArabicUpdate);

// ====== EMAILJS INITIALIZATION ======
// Initialize EmailJS with your public key when the page loads
document.addEventListener('DOMContentLoaded', function() {
  if (typeof emailjs !== 'undefined') {
    emailjs.init('SY_sCUJHCR5MtWgI5'); // Replace with your actual public key from EmailJS dashboard
  } else {
  }
});

// ====== WHERE A VISITOR CAME FROM (for Nir's Nomad Type app) ======
// Remembers how this browser first reached the site (utm tags, the in-app browser of
// Instagram / Facebook / LinkedIn, or the referring site) and how this visit started.
// Sent only together with a trial or buy request, next to the email the person typed.
// Wrapped so it can never stop a form from sending.
(function ntSource() {
  try {
    const q = new URLSearchParams(location.search);
    const ua = navigator.userAgent || '';
    const app = /Instagram/i.test(ua) ? 'Instagram' : /FBAN|FBAV/i.test(ua) ? 'Facebook' : /LinkedInApp/i.test(ua) ? 'LinkedIn' : '';
    let ref = '';
    try { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (!/(^|\.)nomad-type\.com$/.test(h)) ref = h; } catch (e) {}
    const visit = { ref, app, utm: { source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '' }, landing: location.pathname, at: new Date().toISOString() };
    const outside = visit.ref || visit.app || visit.utm.source;
    let first = null, now = null;
    try { first = JSON.parse(localStorage.getItem('nt_src_first') || 'null'); } catch (e) {}
    if (!first) { first = visit; try { localStorage.setItem('nt_src_first', JSON.stringify(visit)); } catch (e) {} }
    try { now = JSON.parse(sessionStorage.getItem('nt_src_now') || 'null'); } catch (e) {}
    if (!now || outside) { now = visit; try { sessionStorage.setItem('nt_src_now', JSON.stringify(visit)); } catch (e) {} }
    window.ntSourceInfo = () => ({ first, now });
  } catch (e) {}
})();
function ntSendSource(email, kind) {
  try {
    if (!email || !window.ntSourceInfo) return;
    const body = JSON.stringify(Object.assign({ email: email, kind: kind }, window.ntSourceInfo()));
    const url = 'https://nomad-type-app.fly.dev/api/source';
    if (navigator.sendBeacon && navigator.sendBeacon(url, body)) return;
    fetch(url, { method: 'POST', body: body, mode: 'no-cors', keepalive: true }).catch(function () {});
  } catch (e) {}
}

// ====== EMAILJS FUNCTIONS ======
function sendTrialEmail() {
  // Get error message element
  const errorMsg = document.getElementById('trialError');
  
  // Check if consent is checked
  const consentCheckbox = document.querySelector('.trial-form input[name="consent"]:checked');
  if (!consentCheckbox) {
    errorMsg.textContent = 'Please accept the consent agreement before submitting.';
    errorMsg.style.display = 'block';
    // Scroll to error message on mobile
    if (window.innerWidth <= 768) {
      errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  
  // Hide error message if it was showing
  errorMsg.style.display = 'none';
  
  // Get submit button and show loading
  const submitBtn = document.querySelector('.trial-form button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span style="display: inline-block; animation: spin 1s linear infinite;">⏳</span> Sending...';
  
  // Get the use type (client or student)
  const useType = document.querySelector('input[name="useType"]:checked')?.value;
  
  // Get detailed information based on use type
  let company = '';
  let clientName = '';
  let clientWebsite = '';
  let institutionName = '';
  let graduationYear = '';
  
  if (useType === 'Client') {
    company = document.getElementById('clientCompany')?.value || '';
    clientName = document.getElementById('clientName')?.value || '';
    clientWebsite = document.getElementById('clientWebsite')?.value || '';
  } else if (useType === 'Student') {
    institutionName = document.getElementById('institutionName')?.value || '';
    graduationYear = document.getElementById('graduationYear')?.value || '';
  }
  
  // The font name comes from the overlay's data-font attribute, NOT from the heading on
  // screen. A visitor reading the site through Google Translate gets a translated heading,
  // and the translated name reached the trial dispatcher: a real request on 3 Oct 2026
  // arrived as "Descargar Spitz romanico". That one still matched on "spitz", but
  // "Middle East" becomes "Medio Oriente" and matches nothing, so the person is told the
  // font is not ready. Attribute values are never translated. The heading stays as a
  // fallback for any page that has no data-font yet.
  const trialOverlayEl = document.getElementById('trialOverlay');
  const fontRequested = trialOverlayEl?.dataset.font
    || (document.querySelector('#trialOverlay .form-header h2')?.textContent?.trim() || 'Font Request').replace(/^Download\s+/i, '');
  
  const templateParams = {
    from_name: document.getElementById('trialName').value,
    from_email: document.getElementById('trialEmail').value,
    font_requested: fontRequested,
    use_type: useType,
    // Client project details
    company: company,
    client_name: clientName,
    client_website: clientWebsite,
    // Student work details
    institution_name: institutionName,
    graduation_year: graduationYear,
    // Consent
    consent: document.querySelector('input[name="consent"]:checked') ? 'Yes' : 'No'
  };

  ntSendSource(templateParams.from_email, 'trial');
  emailjs.send('service_fzf0ivr', 'template_7un2cmq', templateParams)
    .then(function(response) {
      submitBtn.innerHTML = '✓ Sent!';
      setTimeout(() => {
        // Hide form and show success message
        document.getElementById('trialFormContent').style.display = 'none';
        document.getElementById('trialSuccessMessage').style.display = 'block';
      }, 500);
    }, function(error) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    });
}

function sendBuyEmail() {
  // Get error message element
  const errorMsg = document.getElementById('buyError');
  
  // Check if at least one font is selected
  const selectedFontsCheckboxes = document.querySelectorAll('.buy-form input[name="family"]:checked');
  if (selectedFontsCheckboxes.length === 0) {
    errorMsg.textContent = 'Please select at least one font.';
    errorMsg.style.display = 'block';
    // Scroll to error message on mobile
    if (window.innerWidth <= 768) {
      errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  
  // Check if at least one intended use is selected
  const selectedUses = document.querySelectorAll('.buy-form input[name="use"]:checked');
  if (selectedUses.length === 0) {
    errorMsg.textContent = 'Please select at least one intended use.';
    errorMsg.style.display = 'block';
    // Scroll to error message on mobile
    if (window.innerWidth <= 768) {
      errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  
  // Check if consent is checked
  const consentCheckbox = document.querySelector('.buy-form input[name="consent"]:checked');
  if (!consentCheckbox) {
    errorMsg.textContent = 'Please accept the consent agreement before submitting.';
    errorMsg.style.display = 'block';
    // Scroll to error message on mobile
    if (window.innerWidth <= 768) {
      errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  
  // Hide error message if it was showing
  errorMsg.style.display = 'none';
  
  // Get submit button and show loading
  const submitBtn = document.querySelector('.buy-form button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span style="display: inline-block; animation: spin 1s linear infinite;">⏳</span> Sending...';
  
  // Same as the trial form above: data-font first, so a machine-translated page does not
  // send a translated font name. Heading text only as a fallback.
  const buyOverlayEl = document.getElementById('buyOverlay');
  const fontRequested = buyOverlayEl?.dataset.font
    || (document.querySelector('#buyOverlay .form-header h2')?.textContent?.trim() || 'Font Request').replace(/^Buy\s+/i, '');
  
  // Get selected fonts (excluding Full Family)
  const selectedFonts = Array.from(document.querySelectorAll('.buy-form input[name="family"]:checked'))
    .map(checkbox => {
      // Get the label text content and extract just the font name
      const label = checkbox.closest('label');
      return label ? label.textContent.trim() : checkbox.value;
    })
    .filter(fontName => !fontName.includes('Full Family'))
    .join(', ');
  
  // Check if Full Family is selected
  const fullFamilySelected = Array.from(document.querySelectorAll('.buy-form input[name="family"]:checked'))
    .some(checkbox => {
      const label = checkbox.closest('label');
      return label && label.textContent.includes('Full Family');
    });
  
  // Get intended uses
  const intendedUses = Array.from(document.querySelectorAll('.buy-form input[name="use"]:checked'))
    .map(checkbox => checkbox.value)
    .join(', ');
  
  const templateParams = {
    from_name: document.getElementById('buyName').value,
    from_email: document.getElementById('buyEmail').value,
    company: document.getElementById('buyCompany').value,
    font_requested: fontRequested,
    selected_fonts: selectedFonts,
    full_family: fullFamilySelected ? 'Yes' : 'No',
    intended_use: intendedUses,
    consent: document.querySelector('.buy-form input[name="consent"]:checked') ? 'Yes' : 'No'
  };

  ntSendSource(templateParams.from_email, 'buy');
  emailjs.send('service_fzf0ivr', 'template_y27yzjn', templateParams)
    .then(function(response) {
      submitBtn.innerHTML = '✓ Sent!';
      setTimeout(() => {
        // Hide intro text and form, show success message
        document.getElementById('buyIntroText').style.display = 'none';
        document.getElementById('buyFormContent').style.display = 'none';
        document.getElementById('buySuccessMessage').style.display = 'block';
      }, 500);
    }, function(error) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    });
}

// COVER TURNS WHITE OFF-SCREEN (2026-11-15, Nir's idea, tested on safra-frame-test).
// iOS 26 Safari draws the page under the clock bar, so once the frame hides, the bottom of
// the red cover peeked up there. When the cover has fully left the screen it turns white
// (content hidden too), so nothing red is left under the clock. Scrolling back restores it.
// To undo: delete this block (backup: backups/script-pre-cover-white-2026-11-15.js).
(function () {
  var st = document.createElement('style');
  st.textContent = '.cover-header.nt-cover-gone{background:#fff !important}' +
                   '.cover-header.nt-cover-gone > *{visibility:hidden}';
  document.head.appendChild(st);
  var tick = false;
  function check() {
    tick = false;
    var c = document.querySelector('.cover-header'); if (!c) return;
    c.classList.toggle('nt-cover-gone', c.getBoundingClientRect().bottom <= 1);
  }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(check); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
})();
