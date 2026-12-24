/* Logo animation with the background removed.
   The source video is white behind the artwork. Each frame is copied to a canvas and the white that
   touches the edge is made transparent (flood fill), so the logo floats on any page colour while
   enclosed whites (eyes, rings) stay solid. Red edges are re-keyed so they stay smooth.
   One shared video feeds every page; only the stage that is on screen is drawn. */
(() => {
  const vid = document.getElementById('vid-logo');
  const stages = [...document.querySelectorAll('.lk')];
  if (!vid || !stages.length) return;
  const conn = navigator.connection || {};
  const lite = !!(conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || lite;   /* data-saver: show the finished logo, no autoplay */
  let S = (innerWidth < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 2)) ? 360 : 540;
  const buf = document.createElement('canvas'); buf.width = buf.height = S;
  const bctx = buf.getContext('2d', { willReadFrequently: true }); bctx.imageSmoothingEnabled = true; bctx.imageSmoothingQuality = 'high';
  const YR = 255 - 103.4;   /* brightness range between the page white and the logo red */
  let N = S * S, seen = new Uint8Array(N), stack = new Int32Array(N);
  stages.forEach(st => { const c = st.querySelector('canvas'); c.width = c.height = S; st._ctx = c.getContext('2d'); });
  vid.muted = true; vid.loop = false;
  let keyFailed = false;
  let active = null, running = false, loopT = 0, waiting = false, srcP = null;
  /* the 1 MB video is fetched only when a logo is about to be seen (opened from a folder, it is read from logo-data.js instead) */
  function ensureSource() {
    if (srcP) return srcP;
    srcP = new Promise(res => {
      const isData = /^data:/.test(vid.getAttribute('src') || '');
      if (!isData && location.protocol === 'file:') {
        const s = document.createElement('script'); s.src = 'assets/js/logo-data.js';
        s.onload = () => { if (window.RED_LOGO_VIDEO) vid.src = window.RED_LOGO_VIDEO; vid.preload = 'auto'; vid.load(); res(); };
        s.onerror = () => { vid.preload = 'auto'; vid.load(); res(); };
        document.head.appendChild(s);
      } else { vid.preload = 'auto'; vid.load(); res(); }
    });
    return srcP;
  }
  /* quality follows the device: if a frame takes too long, draw a smaller picture */
  let frames = 0, spent = 0;
  function shrink() {
    S = 320; buf.width = buf.height = S; N = S * S; seen = new Uint8Array(N); stack = new Int32Array(N);
    stages.forEach(st => { const c = st.querySelector('canvas'); c.width = c.height = S; st._ctx = c.getContext('2d'); });
    bctx.imageSmoothingEnabled = true; bctx.imageSmoothingQuality = 'high';
  }

  const light = (d, p) => { const r = d[p], g = d[p + 1], b = d[p + 2]; return (r >= 228 && g >= 100 && b >= 100) || (r >= 215 && g >= 215 && b >= 215); };
  function key() {
    if (!active || document.hidden) return;
    const t0 = performance.now();
    bctx.drawImage(vid, 0, 0, S, S);
    let im; try { im = bctx.getImageData(0, 0, S, S); } catch (err) {
      /* pixels are not readable (browser security): show the frames as they are, blended onto the page */
      if (!keyFailed) { keyFailed = true; document.documentElement.classList.add('lk-nokey'); }
      active._ctx.drawImage(vid, 0, 0, S, S); return;
    }
    const d = im.data;
    /* from 7.7 s the frames are plain red shapes on white: key every white pixel (centre of the logo and the ring hole
       become see-through). Before that, only white touching the edge goes, so eyes and rings in the artwork stay solid. */
    const whole = vid.currentTime >= 7.7;
    seen.fill(0);
    if (whole) { for (let i = 0; i < N; i++) if (light(d, i * 4)) seen[i] = 1; }
    else {
      let sp = 0;
      const push = (x, y) => { const i = y * S + x; if (!seen[i] && light(d, i * 4)) { seen[i] = 1; stack[sp++] = i; } };
      for (let x = 0; x < S; x++) { push(x, 0); push(x, S - 1); }
      for (let y = 0; y < S; y++) { push(0, y); push(S - 1, y); }
      while (sp) {
        const i = stack[--sp], x = i % S, y = (i / S) | 0;
        if (x > 0) push(x - 1, y); if (x < S - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < S - 1) push(x, y + 1);
      }
    }
    for (let i = 0; i < N; i++) {
      const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
      if (seen[i]) {
        if (r - g > 5) { let a = (255 - (.299 * r + .587 * g + .114 * b)) / YR; a = a < .03 ? 0 : a > .96 ? 1 : a; d[p] = 238; d[p + 1] = 48; d[p + 2] = 36; d[p + 3] = a * 255; }
        else { const m = Math.min(r, g, b); d[p + 3] = whole ? (m >= 215 ? 0 : m <= 190 ? 255 : (215 - m) / 25 * 255) : (m >= 215 ? 0 : m <= 185 ? 255 : (215 - m) / 30 * 255); }
      } else if (r >= 200 && r - g > 14 && g < 235) {
        /* anti-aliased rim of a red shape that touches the keyed area: smooth it too */
        const x = i % S, y = (i / S) | 0;
        if ((x > 0 && seen[i - 1]) || (x < S - 1 && seen[i + 1]) || (y > 0 && seen[i - S]) || (y < S - 1 && seen[i + S])) {
          const a = (255 - (.299 * r + .587 * g + .114 * b)) / YR; if (a < .96) { d[p] = 238; d[p + 1] = 48; d[p + 2] = 36; d[p + 3] = (a < 0 ? 0 : a) * 255; }
        }
      }
    }
    active._ctx.putImageData(im, 0, 0);
    if (S > 320 && frames < 24) { spent += performance.now() - t0; if (++frames === 24 && spent / 24 > 18) shrink(); }
  }
  const schedule = () => { if (vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(loop); else requestAnimationFrame(loop); };
  function loop() { if (!active || vid.paused || vid.ended) { running = false; return; } key(); schedule(); }
  function play() {
    if (!active) return;
    active.classList.remove('is-done');
    vid.currentTime = 0;
    const p = vid.play(); if (p && p.catch) p.catch(() => waitForTouch());
    if (!running) { running = true; schedule(); }
  }
  function showFinal() {
    const go = () => { vid.currentTime = Math.max(0, (vid.duration || 11) - 0.15); };
    vid.addEventListener('seeked', function once() { vid.removeEventListener('seeked', once); key(); if (active) active.classList.add('is-done'); });
    if (vid.readyState >= 1) go(); else vid.addEventListener('loadedmetadata', go, { once: true });
  }
  /* some phones block autoplay until the first touch: start as soon as the visitor touches or scrolls */
  function waitForTouch() {
    if (waiting) return; waiting = true;
    const go = () => { waiting = false; ['pointerdown', 'touchstart', 'keydown', 'scroll', 'click'].forEach(ev => removeEventListener(ev, go)); if (active && vid.paused && !reduce) play(); };
    ['pointerdown', 'touchstart', 'keydown', 'scroll', 'click'].forEach(ev => addEventListener(ev, go, { passive: true }));
  }
  /* autoplay on a loop: hold on the finished logo for a moment, then play again */
  vid.addEventListener('ended', () => {
    key(); running = false;
    const cur = active; if (!cur) return;
    cur.classList.add('is-done');
    clearTimeout(loopT);
    if (!reduce) loopT = setTimeout(() => { if (active === cur && cur._vis) play(); }, 3000);
  });

  function activate(st) { if (active === st) return; clearTimeout(loopT); active = st; ensureSource().then(() => { if (active !== st) return; reduce ? showFinal() : play(); }); }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const st = e.target; st._vis = e.isIntersecting;
    if (e.isIntersecting) activate(st);
    else if (active === st) { clearTimeout(loopT); vid.pause(); running = false; active = null; const other = stages.find(s => s._vis); if (other) activate(other); }
  }), { threshold: .3 });
  stages.forEach(st => io.observe(st));
  const warm = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { ensureSource(); warm.disconnect(); } }, { rootMargin: '700px' });
  stages.forEach(st => warm.observe(st));

  stages.forEach(st => {
    const replay = () => { st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); active = st; clearTimeout(loopT); play(); };
    st.addEventListener('click', replay);
    if (!reduce) {
      st.addEventListener('pointermove', e => {
        const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        st.style.setProperty('--ry', ((x - .5) * 18).toFixed(1) + 'deg'); st.style.setProperty('--rx', ((.5 - y) * 18).toFixed(1) + 'deg');
        st.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); st.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
      });
      st.addEventListener('pointerleave', () => { st.style.setProperty('--rx', '0deg'); st.style.setProperty('--ry', '0deg'); });
    }
  });
})();
