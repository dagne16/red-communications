/* Logo animation with a real alpha channel. The video holds colour in the top half and alpha in the
   bottom half, because this plays in every browser, iPhone Safari included. */
(() => {
  const vid = document.getElementById('vid-logo');
  const stages = [...document.querySelectorAll('.lk')];
  if (!vid || !stages.length) return;
  const conn = navigator.connection || {};
  const lite = !!(conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || lite;   /* data-saver: show the finished logo, no autoplay */
  const S = (innerWidth < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 2)) ? 480 : 640;
  stages.forEach(st => { const c = st.querySelector('canvas'); c.width = c.height = S; st._ctx = c.getContext('2d'); });
  /* one small WebGL canvas joins the colour (top half) with the alpha (bottom half) */
  const buf = document.createElement('canvas'); buf.width = buf.height = S;
  const gl = buf.getContext('webgl');
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float a=clamp((texture2D(t,vec2(v.x,.5+v.y*.5)).r-.02)/.96,0.,1.);gl_FragColor=vec4(c*a,a);}'));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  }
  function key() {
    if (!active || document.hidden || vid.readyState < 2) return;
    const ctx = active._ctx;
    ctx.clearRect(0, 0, S, S);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      ctx.drawImage(buf, 0, 0);
    } catch (err) {
      /* no WebGL: show the colour half only */
      ctx.drawImage(vid, 0, 0, vid.videoWidth, vid.videoHeight / 2, 0, 0, S, S);
    }
  }
  vid.muted = true; vid.loop = false;
  let active = null, running = false, loopT = 0, waiting = false, srcP = null;
  /* the video is fetched only when a logo is about to be seen (opened from a folder, it is read from logo-data.js instead) */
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
    const go = () => { vid.currentTime = Math.max(0, (vid.duration || 8) - 0.15); };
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
