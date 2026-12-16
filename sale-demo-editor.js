// Colour editor on top of the sale homepage: pick a tile, choose background + letters; two palettes; copy the result.
{
  const COLORS = { pink:'#FF8AD8', red:'#FF3B21', yellow:'#E8FF3A', olive:'#7C8A2E', blue:'#2F5BFF', hamra:'#A24B2A', violet:'#3A0F9E', green:'#1FD66A', white:'#FFFFFF', black:'#000000' };
  const FILTER = { yellow:'Y', red:'R', green:'G', blue:'B', pink:'P', violet:'V', olive:'O', hamra:'H', white:'W', black:'K' };
  const KEY = 'home-colors';
  // white and black letter filters (the page ships the other eight)
  const svg = document.querySelector('filter#sk-ink-Y')?.parentNode;
  if (svg) for (const [id, rgb] of [['W','1 1 1'],['K','0 0 0']]) {
    const [r,g,b] = rgb.split(' ');
    const f = document.createElementNS('http://www.w3.org/2000/svg','filter'); f.id = 'sk-ink-' + id; f.setAttribute('color-interpolation-filters','sRGB');
    f.innerHTML = `<feColorMatrix type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  -0.2126 -0.7152 -0.0722 1 0"/>`;
    svg.appendChild(f);
  }
  let state = {}; try { state = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const tiles = () => [...document.querySelectorAll('.collage a[class*="a"]')].filter(a => /\ba\d+\b/.test(a.className));
  const idOf = a => (a.className.match(/\ba(\d+)\b/) || [])[0];
  function paint(a, bg, ink) {
    a.style.setProperty('--sk-bg', COLORS[bg]); a.style.setProperty('--sk-ink', COLORS[ink]);
    a.style.setProperty('--sk-f', `url(#sk-ink-${FILTER[ink]})`); a.style.setProperty('--sk-fh', `url(#sk-ink-${FILTER[bg]})`);
  }
  function applyAll() {
    document.documentElement.setAttribute('data-pal', state.pal === 'bright' ? 'bright' : 'earth');
    for (const a of tiles()) { const id = idOf(a); for (const p of ['--sk-bg','--sk-ink','--sk-f','--sk-fh']) a.style.removeProperty(p); /* keep --sk-m (shape mask) and --sk-py */ if (state[id]) paint(a, ...state[id]); }
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  const ui = document.createElement('div'); ui.id = 'hc';
  ui.innerHTML = `<style>
    #hc{position:fixed;z-index:99999;inset:auto 0 0 0;font:15px/1.3 system-ui,sans-serif;color:#eee;direction:rtl;pointer-events:none}
    #hc button{font:inherit;min-height:44px;min-width:44px;border:0;border-radius:12px;background:#2a2a2a;color:#eee;padding:0 14px;cursor:pointer;pointer-events:auto}
    #hc .open{position:fixed;left:14px;bottom:14px;background:#E8FF3A;color:#000;font-weight:600;box-shadow:0 2px 10px rgba(0,0,0,.4)}
    #hc .sheet{pointer-events:auto;background:#111;border-top:1px solid #333;padding:12px 14px 16px;max-height:60vh;overflow:auto;display:none}
    #hc.on .sheet{display:block}#hc.on .open{display:none}
    #hc .bar{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;overflow-x:auto;position:sticky;top:-12px;background:#111;padding:6px 0}
    #hc .bar .x{margin-inline-start:auto}#hc .on2{background:#E8FF3A;color:#000}
    #hc h4{margin:6px 0 2px;font-size:14px;font-weight:600}#hc p{margin:6px 0;opacity:.7;font-size:13px}
    #hc .sw{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;padding:4px 2px}#hc .sw button{flex:none}#hc .sw button{width:46px;height:46px;border:2px solid #444;padding:0}
    #hc .sw button.sel{outline:3px solid #fff;outline-offset:2px}
    .hc-picked{outline:4px dashed #fff !important;outline-offset:4px}
  </style>
  <button class="open" type="button">צבעים</button>
  <div class="sheet">
    <div class="bar"><button type="button" data-p="earth">חמרה</button><button type="button" data-p="bright">בוהק</button>
      <button type="button" class="copy">העתק לקלוד</button><button type="button" class="reset">אפס</button><button type="button" class="x" aria-label="סגור">✕</button></div>
    <p class="who">לחץ על אחת הצורות בעמוד</p>
    <h4>רקע</h4><div class="sw" data-w="0"></div><h4>אותיות</h4><div class="sw" data-w="1"></div>
    <p class="msg"></p>
  </div>`;
  document.body.appendChild(ui);
  const $ = s => ui.querySelector(s);
  let pick = null;
  function drawSwatches() {
    for (const box of ui.querySelectorAll('.sw')) {
      const w = +box.dataset.w; box.innerHTML = '';
      for (const [name, hex] of Object.entries(COLORS)) {
        const b = document.createElement('button'); b.type = 'button'; b.style.background = hex; b.title = name;
        if (pick && state[pick] && state[pick][w] === name) b.classList.add('sel');
        b.onclick = () => {
          if (!pick) { $('.who').textContent = 'קודם לחץ על צורה בעמוד'; return; }
          const a = tiles().find(t => idOf(t) === pick); const cs = getComputedStyle(a);
          const cur = state[pick] || [nameOf(cs.getPropertyValue('--sk-bg')) || 'white', nameOf(cs.getPropertyValue('--sk-ink')) || 'black'];
          cur[w] = name; state[pick] = cur; save(); applyAll(); drawSwatches();
        };
        box.appendChild(b);
      }
    }
    ui.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on2', (state.pal || 'earth') === b.dataset.p));
  }
  const nameOf = v => { v = (v || '').trim().toUpperCase(); return Object.keys(COLORS).find(k => COLORS[k] === v); };
  $('.open').onclick = () => { ui.classList.add('on'); drawSwatches(); };
  $('.x').onclick = () => { ui.classList.remove('on'); document.querySelectorAll('.hc-picked').forEach(x => x.classList.remove('hc-picked')); pick = null; };
  ui.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { state.pal = b.dataset.p; save(); applyAll(); drawSwatches(); });
  $('.reset').onclick = () => { state = { pal: state.pal }; save(); applyAll(); drawSwatches(); $('.msg').textContent = 'הצבעים חזרו לפלטה.'; };
  $('.copy').onclick = () => { const t = 'home colors ' + JSON.stringify(state);
    navigator.clipboard.writeText(t).then(() => { $('.msg').textContent = 'הועתק. תדביק לי בצ׳אט.'; }).catch(() => { $('.msg').textContent = t; }); };
  // while the sheet is open, a tap on a tile picks it instead of opening the font page
  document.addEventListener('click', e => {
    if (!ui.classList.contains('on')) return;
    const a = e.target.closest('.collage a'); if (!a || !idOf(a)) return;
    e.preventDefault(); e.stopPropagation();
    document.querySelectorAll('.hc-picked').forEach(x => x.classList.remove('hc-picked'));
    a.classList.add('hc-picked'); pick = idOf(a);
    const img = a.querySelector('img'); $('.who').textContent = 'צורה: ' + (img?.alt || pick);
    drawSwatches();
  }, true);
  applyAll();
  // the page builds parts of the collage after load (phone layout swaps images); repaint then
  addEventListener('load', applyAll); addEventListener('resize', () => setTimeout(applyAll, 200));
}
