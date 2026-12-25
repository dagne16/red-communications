(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* slow or data-saving connections: skip the autoplaying hero videos */
  const conn = navigator.connection || {};
  const lite = !!(conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''));
  if (lite) document.documentElement.classList.add('lite');
  /* instant scroll that also works on older Safari (no 'instant' option) */
  function jump(y) { const de = document.documentElement, p = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; scrollTo(0, y); de.style.scrollBehavior = p; }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if (!reduce) document.documentElement.classList.add('js');

  /* ---------- header ---------- */
  const hdr = $('.hdr');
  const onScroll = () => hdr.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- desktop nav: sliding highlight follows the pointer and rests on the current page ---------- */
  const dnav = $('.dnav'), dind = $('.dnav__ind');
  const activeLink = () => $('.dnav a[aria-current="page"]');
  function moveInd(el) {
    if (!dnav || !dind) return;
    if (!el || !el.offsetWidth) { dind.style.opacity = 0; return; }
    dind.style.width = el.offsetWidth + 'px'; dind.style.transform = 'translateX(' + el.offsetLeft + 'px)'; dind.style.opacity = 1;
  }
  if (dnav) {
    dnav.addEventListener('mouseover', e => { const a = e.target.closest('a'); if (a) moveInd(a); });
    dnav.addEventListener('mouseleave', () => moveInd(activeLink()));
    dnav.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a) moveInd(a); });
    dnav.addEventListener('focusout', () => moveInd(activeLink()));
    addEventListener('resize', () => moveInd(activeLink()));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInd(activeLink()));
  }

  /* ---------- full-screen menu ---------- */
  const menu = $('#menu'), openBtn = $('#menu-open'), closeBtn = $('#menu-close');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('no-scroll', open);
    document.documentElement.classList.toggle('menu-open', open);
    (open ? closeBtn : openBtn).focus({ preventScroll: true });
  }
  openBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => setMenu(false));
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('is-open'); menu.inert = true;
    openBtn.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('no-scroll', 'menu-open');
  }));

  /* ---------- hero slideshow ---------- */
  if (lite) $$('.hero__slide').forEach(s => { if ($('video', s)) s.remove(); });
  const slides = $$('.hero__slide'), arc = $('.ring__arc'), cap = $('#hero-cap'), DUR = 6000;
  const hvids = slides.map(s => $('video', s));
  let cur = 0, timer;
  let heroOn = true, heroVisible = true;
  function restart() {
    clearTimeout(timer);
    arc.classList.remove('run');
    void arc.getBoundingClientRect();
    const dur = +slides[cur].dataset.dur || DUR;
    arc.style.setProperty('--rd', dur + 'ms');
    hvids.forEach((v, k) => { if (!v) return; if (k === cur && heroOn && heroVisible && !reduce && !document.hidden) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); });
    if (!reduce && heroOn && heroVisible) { arc.classList.add('run'); timer = setTimeout(() => show(cur + 1), dur); preloadNext(); }
  }
  function show(n) {
    slides[cur].classList.remove('is-on');
    cur = (n + slides.length) % slides.length;
    const s = slides[cur];
    s.classList.add('is-on');
    $('b', cap).textContent = s.dataset.title;
    $('em', cap).textContent = s.dataset.tags;
    restart();
  }
  $('#hero-next').addEventListener('click', () => show(cur + 1));
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : restart());
  const preloadNext = () => { const nx = hvids[(cur + 1) % hvids.length]; if (nx && nx.preload !== 'auto') { nx.preload = 'auto'; nx.load(); } };
  /* stop the slideshow (and its video) while the hero is scrolled out of view */
  const heroEl = $('.hero');
  if (heroEl) new IntersectionObserver(es => es.forEach(e => { heroVisible = e.isIntersecting; if (heroOn) { heroVisible ? restart() : (clearTimeout(timer), hvids.forEach(v => v && v.pause())); } }), { threshold: .05 }).observe(heroEl);
  function heroState(on) { heroOn = on; on ? restart() : clearTimeout(timer); }

  /* ---------- save battery: pause endless decorations while they are off screen ---------- */
  const offIO = new IntersectionObserver(es => es.forEach(e => { e.target.toggleAttribute('data-off', !e.isIntersecting); }), { rootMargin: '120px' });
  $$('.marquee,.ticker,.tstrip,.phead,.success,.talk,.cta').forEach(el => offIO.observe(el));

  /* ---------- logo marquees ---------- */
  if (!reduce) $$('.marquee__track').forEach(t => {
    [...t.children].forEach(c => { const k = c.cloneNode(true); k.alt = ''; k.setAttribute('aria-hidden', 'true'); t.appendChild(k); });
  });

  /* ---------- team strip: duplicate once so the phone slider loops seamlessly ---------- */
  if (!reduce) $$('.tstrip__track').forEach(t => {
    [...t.children].forEach(c => { const k = c.cloneNode(true); k.classList.add('is-clone'); k.setAttribute('aria-hidden', 'true'); $$('img', k).forEach(i => { i.alt = ''; }); t.appendChild(k); });
  });

  /* ---------- hero headline: words rise in ---------- */
  const h1 = $('.hero h1');
  if (h1 && !reduce) {
    const words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  }

  /* ---------- section headings: words rise when scrolled into view ---------- */
  const headings = $$('.h2,.talk__t,.phead__t,.cta__t');
  function splitHeading(el) {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'sw'; w.setAttribute('aria-hidden', 'true');
          const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = part;
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
    el.setAttribute('aria-label', label);
  }
  if (!reduce) {
    headings.forEach(splitHeading);
    const hio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('sw-on'); hio.unobserve(e.target); }
    }), { threshold: .35 });
    headings.forEach(h => hio.observe(h));
  }

  /* ---------- services page: letters rise, lines draw, chips pop in ---------- */
  if (!reduce) {
    $$('.sv__t').forEach(t => {
      const label = t.textContent.trim(); t.setAttribute('aria-label', label);
      t.innerHTML = [...label].map((ch, i) => '<span class="sc" aria-hidden="true"><span style="--i:' + i + '">' + esc(ch) + '</span></span>').join('');
    });
    $$('.sv__list').forEach(ul => $$('li', ul).forEach((li, i) => li.style.setProperty('--i', i)));
    const svio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('sv-on'); svio.unobserve(e.target); } }), { threshold: .28 });
    $$('.sv').forEach(s => svio.observe(s));
  }

  /* ---------- footer logo mark plays when it comes into view ---------- */
  const fmark = $('.mark--foot');
  if (fmark && !reduce) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fmark.classList.add('in'); o.disconnect(); } }), { threshold: .6 }).observe(fmark);

  /* ---------- count-up numbers ---------- */
  $$('.proof b').forEach(b => {
    const m = b.textContent.trim().match(/^(\d+)(.*)$/);
    if (m) { b.dataset.n = m[1]; b.dataset.s = m[2]; }
  });
  const nio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    nio.unobserve(e.target);
    if (reduce) return;
    const n = +e.target.dataset.n, s = e.target.dataset.s || '';
    let i = 0;
    const t = setInterval(() => {
      i += Math.max(1, Math.ceil(n / 28));
      if (i >= n) { i = n; clearInterval(t); }
      e.target.textContent = i + s;
    }, 35);
  }), { threshold: .6 });
  $$('[data-n]').forEach(b => nio.observe(b));

  /* ---------- hover fill (mouse) + tap fill (touch) ---------- */
  const hfSel = '.btn,.chip,.pillar,.card,.svc li,.proof li,.orb,.proj__more,.sv__list li';
  function bindFill(el) {
    if (el.dataset.hf) return; el.dataset.hf = 1;
    el.classList.add('hf');
    const setPos = e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', (e.clientX - r.left) + 'px');
      el.style.setProperty('--y', (e.clientY - r.top) + 'px');
    };
    el.addEventListener('pointerenter', setPos);
    el.addEventListener('pointerleave', setPos);
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || e.target.closest('video')) return;
      setPos(e); el._px = e.clientX; el._py = e.clientY;
      el.classList.add('is-tap'); el._touch = true;
      clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('is-tap'); el._touch = false; }, 950);
    });
    /* on touch: let the red circle fill first, then perform the action */
    el.addEventListener('click', e => {
      if (!el._touch || el._go || e.target.closest('video')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      el._go = true;
      setTimeout(() => { el.click(); el._go = false; }, 300);
    }, true);
  }
  $$(hfSel).forEach(bindFill);

  /* ---------- scroll reveal ---------- */
  function revealObserver(root) {
    return new IntersectionObserver((es, io) => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      el.classList.add('in');
      const wait = 1900 + parseFloat(el.style.getPropertyValue('--d') || 0) * 1000;
      setTimeout(() => { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, wait);
    }), { root, threshold: .1, rootMargin: '0px' });
  }
  function stagger(list) {
    const seen = new Map();
    list.forEach(el => {
      const p = el.parentElement, n = seen.get(p) || 0; seen.set(p, n + 1);
      const step = el.classList.contains('card') ? (n % 3) : Math.min(n, 5);
      el.style.setProperty('--d', (step * 0.09) + 's');
      el.classList.add('rv');
    });
  }
  if (!reduce) {
    const sel = '.clients__t,.marquee,.about__photo,.about__text>*:not(.h2),.stats div,.pillars__t,.pillar,.services__head>*:not(.h2),.svc li,.work__head>*:not(.h2),.chips,.card,.work__more,.proof li,.success__t,.talk__p,.talk__links,.talk .orb,.form,.sv__more,.founder,.team__t,.tstrip,.lk,.cgrid img,.cta .orb,.ftr>*';
    const items = $$(sel).filter(el => !el.matches('.h2,.talk__t,.phead__t,.cta__t'));
    stagger(items);
    const rio = revealObserver(null);
    $$('.rv').forEach(el => rio.observe(el));
  }

  /* ---------- Safaricom film: autoplay while on screen ---------- */
  const vid = $('#vid-saf');
  if (vid) {
    vid.muted = true; vid.defaultMuted = true; vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
    let onScreen = false;
    const go = () => { const p = vid.play(); if (p && p.catch) p.catch(() => {}); };
    new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; e.isIntersecting ? go() : vid.pause(); }), { threshold: .25 }).observe(vid);
    ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { if (onScreen && vid.paused) go(); }, { once: true, passive: true }));
    vid.addEventListener('loadeddata', () => { if (onScreen) go(); });
  }

  /* ---------- work filter ---------- */
  const allCards = $$('.card'), cards = $$('#v-work .card'), chips = $$('.chip');
  let filter = 'all';
  function applyFilter(animate) {
    let k = 0;
    cards.forEach(c => {
      const was = c.hidden;
      c.hidden = !(filter === 'all' || c.dataset.cat.split(' ').includes(filter));
      if (animate && !c.hidden && !reduce) {
        c.classList.remove('rv', 'in');
        c.style.setProperty('--d', (Math.min(k++, 8) * 0.06) + 's');
        c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
        c.addEventListener('animationend', () => c.classList.remove('pop'), { once: true });
      }
    });
  }
  chips.forEach(ch => ch.addEventListener('click', () => {
    filter = ch.dataset.f;
    chips.forEach(x => x.setAttribute('aria-pressed', String(x === ch)));
    applyFilter(true);
  }));

  /* ---------- contact form ---------- */
  const form = $('#form'), err = $('#form-err');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('msg') || '').trim();
    if (!name || !email || !msg || !form.email.checkValidity()) { err.hidden = false; return; }
    err.hidden = true;
    location.href = `mailto:info@red.et?subject=${encodeURIComponent('Project enquiry from ' + name)}&body=${encodeURIComponent(msg + '\n\n' + name + '\n' + email)}`;
  });

  /* =====================================================
     PROJECT DETAIL VIEW
     ===================================================== */
  const P = {
    loli: { client: 'Loli Chips', scope: ['Ad film', 'Video production'],
      lead: 'A cosy night in, shared with a bowl of crunchy chips.',
      body: ['The Loli Chips film settles into a warm living room where a couple share the sofa, a bowl of chips between them. Hands reach in, faces light up, and a game plays on the TV in the background.', 'It ends on the red Loli Chips pack and a holiday greeting, so the snack feels like part of the celebration.'],
      facts: [['Length', 'About 23 s'], ['Format', 'Ad film']] },
    '7up': { client: '7UP', scope: ['Ad film', 'Video production'],
      lead: 'A relaxed family gathering, a cold bottle and the first sip.',
      body: ['The 7UP film follows an easy afternoon at home: a bottle is opened, a glass is poured and a man takes the first refreshing sip while family and friends settle in around him.', 'An old radio, warm interiors and a calm pace keep the mood familiar and unhurried, so the drink feels like part of the moment.'],
      facts: [['Length', 'About 1 min 11 s'], ['Format', 'Ad film']] },
    'safaricom-07': { client: 'Safaricom Ethiopia', scope: ['Video production'],
      lead: 'We can’t go back to childhood, but we can still enjoy the freedom to call whoever we want.',
      body: ['With the Safaricom Tele Package, you can freely call 09 Tele numbers from your 07 number.', '#SafaricomEthiopia #እንደሙዳችን #CallFreely'] },
    safaricom: { client: 'Safaricom Ethiopia', scope: ['Concept', 'Four hero films', 'Social teasers'],
      lead: 'Freedom to Call flips everyday Ethiopian “don’ts” into relatable comedy.',
      body: ['The campaign takes the little things young people hear “no” to every day and turns them into comedy, told through social teasers and four punchy hero films.', 'The idea positions Safaricom as the one place young people never hear “no” when calling 07 to 09.'],
      facts: [['Films', '4 hero films'], ['Channels', 'Social, video']] },
    sofi: { client: 'SOFI', scope: ['Photoshoot', 'Video production'],
      lead: 'Photography and film for the SOFI Great Run.',
      body: ['Race day at the Great Run is loud, orange and covered in face paint. We shot both stills and video to capture that energy, from the crowd to the moment a bottle is poured.', 'Red produced the photoshoot and the campaign film, so one team carried the look from the stills to the screen.'] },
    'bedele-special': { client: 'Bedele', scope: ['Photoshoot'],
      lead: 'Product and lifestyle photography for Bedele Special.',
      body: ['A hero bottle with beaded condensation, close-ups of the label, and warm evening scenes with the beer served beside traditional dishes.', 'The set mixes tight product shots with relaxed table moments, so the brand shows up both as a product and as part of the occasion.'] },
    'heineken-afterwork': { client: 'Heineken', scope: ['Video', 'Vertical social content'],
      lead: 'Vertical videos for Heineken Afterwork.',
      body: ['Afterwork is built around the first sip at the end of a working day. We produced vertical videos for social, shot in bars and in creator-style setups with a ring light.', 'Each cut carries the line “Brewed for that refreshing first sip”, with Afterwork by Heineken in the corner.'] },
    tecno: { client: 'TECNO, Infinix and itel', scope: ['Influencer campaigns', 'Social phone launches', 'TikTok content'], stat: ['45M+', 'organic impressions', 'red'],
      lead: 'Phone launches told through creators, nationwide.',
      body: ['We ran six phone launches on social media to drive sales, working with more than 80 influencers across the country.', 'Together the campaigns earned more than 45M organic impressions, and two of the launches set records for the highest phone sales.'],
      facts: [['Influencers', '80+'], ['Campaigns', '6'], ['Organic impressions', '45M+']] },
    jano: { client: 'Jano Beer', scope: ['Photoshoot', 'Video'],
      lead: 'Photography and film for Jano lager.',
      body: ['Bold red staging, bottles reaching towards the camera against open sky, and moody bar scenes. We produced both the photographs and the films for Jano Lager Beer.', 'The stills and the video share one look, so the brand is recognisable at a glance on any screen.'] },
    'doc-derash': { client: 'Heineken', scope: ['Creative', 'Pre-production', 'Production', 'Post-production'],
      lead: 'Documenting the rebuilding of homes in Kechene.',
      body: ['People around Kechene have been living in houses in poor condition. Heineken launched a project to demolish and rebuild homes for the people of Kechene.', 'To document the project step by step, we developed the concept and carried out the video and audio production.'],
      facts: [['Series', 'Heineken Corporate Affairs documentaries']] },
    bestbet: { client: 'Best Bet', scope: ['Video'],
      lead: 'Over-the-top reactions to a one-million-birr win.',
      body: ['Video for Best Bet, built around the moment a phone lights up with “You’ve won 1,000,000 ETB”. Wide-eyed disbelief in a neon-lit bar sits beside a prehistoric cave scene.', 'The tone is playful and fast, made to be watched and shared on a phone.'] },
    stika: { client: 'Stika Chewing Gum', scope: ['Video', 'Photoshoot'],
      lead: 'Film and photography for Stika chewing gum.',
      body: ['Scenes that range from a surgical-cap close-up to a hillside hand-out of the product in a bright yellow jacket.', 'The video and the stills were produced together, so the colour and humour carry across both.'] },
    icona: { client: 'Icona', scope: ['Photoshoot'],
      lead: 'Product and lifestyle photography across the Icona range.',
      body: ['Colour-blocked sets for Icona: tissue packs on a bright yellow set, toothpaste laid out on a bed of limes, and body lotion on an orange backdrop.', 'A soft family moment with a toddler sits alongside the product shots to bring the range home.'] },
    lewtma: { client: 'Walia', scope: ['Influencer campaign', 'TikTok'], stat: ['18M+', 'reach', 'dark'],
      lead: 'Announcing the Walia rebrand through seven creators.',
      body: ['The Lewtma Ale: Walia campaign became the highest-engaged user trend during its launch.', 'It reached more than 18M people and was even featured as the trend of the week on Seifu on EBS.'],
      facts: [['Influencers', '7'], ['Reach', '18M+']] },
    'bedele-regular': { client: 'Bedele', scope: ['Video', 'Photoshoot'],
      lead: 'Video and photography for Bedele Regular.',
      body: ['From a glowing draught tower at a lively night out to a hillside table of friends and food, the content shows Bedele wherever people gather.', 'The film and the stills were produced as one set.'] },
    'santim-pay': { client: 'Santim Pay', scope: ['Video'],
      lead: 'A warm, family-led film for Santim Pay.',
      body: ['Shot in soft yellows, the film pairs a calm presenter with a sleeping child in a stroller.', 'It keeps the payment product in the background and the people at the front.'] },
    jaja: { client: 'Harar Beer', scope: ['Content series', 'Social video'], stat: ['2.5M+', 'organic views', 'red'],
      lead: 'A comedic series with Jaja and Carter for Harar Beer.',
      body: ['The Jaja × Carter series earned more than 2.5M organic views for Harar Beer.', 'It is one of several Harar Beer pieces we have produced, including the Holiday Wish websites that have run for the past four years.'],
      facts: [['Organic views', '2.5M+']] },
    'doc-barley': { client: 'Heineken', scope: ['Documentary', 'Production', 'Post-production'],
      lead: 'Imported barley seeds that helped Ethiopian farmers.',
      body: ['Heineken provided farmers with imported barley seeds, which helped increase their productivity and maximise their profits.', 'We documented the overview of the project, including farmers, shareholders and other important figures.'],
      facts: [['Series', 'Heineken Corporate Affairs documentaries']] },
    'frank-remit': { client: 'Frank Remit', scope: ['Video'],
      lead: 'A film for Frank Remit.',
      body: ['A presenter in a navy blazer on a deep blue set, paired with a family scene around the table.', 'The two settings keep the message clear and the mood warm.'] },
    largo: { client: 'Largo', scope: ['Photoshoot'],
      lead: 'A bold blue photoshoot built around a giant silver ring.',
      body: ['A model steps through and pushes against a large ring on a deep blue backdrop, and a pack shot carries a headline in Amharic.', 'The ring becomes the one memorable shape across every frame.'] },
    bertat: { client: 'Bertat', scope: ['Video'],
      lead: 'Video for Bertat.',
      body: ['A party scene full of movement and a smiling toast with the bottle held out to the camera.', 'The warm, green-and-gold palette follows the Bertat label.'] },
    shik: { scope: ['Interactive TikTok effect'], stat: ['4.1M+', 'reach · 5.6K+ videos', 'dark'],
      lead: 'An interactive TikTok filter that people made their own.',
      body: ['The Shik Bilenal effect invited users to make their own videos, and they did.', 'It reached more than 4.1M people and generated over 5.6K videos.'],
      facts: [['Reach', '4.1M+'], ['Videos generated', '5.6K+']] },
    'doc-ambulance': { client: 'Heineken', scope: ['Documentary', 'Production'],
      lead: 'An ambulance for Digelu Health Center in Assela.',
      body: ['Heineken provided an ambulance for Digelu Health Center in Assela, and we documented the occasion.'],
      facts: [['Series', 'Heineken Corporate Affairs documentaries']] },
    ayat: { client: 'Ayat Real Estate', scope: ['Video'],
      lead: 'Everyday Ethiopian life for Ayat Real Estate.',
      body: ['A shopkeeper, a schoolboy at his desk and two friends at a café table, each scene grounded in the daily life of the people the brand serves.'] },
    
    worldbank: { client: 'World Bank', scope: ['Pre-production', 'Production', 'Post-production'],
      lead: 'Documenting the launch of the National Warehouse Receipt System.',
      body: ['The World Bank constructed warehouses to obtain produce from farmers, store it and distribute it to consumers.', 'We took part in the commencement of the warehouses and documented the event, which included shareholders and other important figures.'] }
  };
  window.RED_PROJECT_DATA = P;
  const GAL = { loli: 3, '7up': 3, sofi: 5, stika: 4, 'santim-pay': 2, 'frank-remit': 2, bestbet: 3, 'bedele-special': 4, 'heineken-afterwork': 4, icona: 4, largo: 4, bertat: 2, jano: 5, ayat: 3 };

  const proj = $('#proj'), pin = $('#proj-in'), pscroll = $('#proj-scroll'), pcount = $('#proj-count');
  const inertTargets = [$('#main'), $('.hdr'), $('.ftr'), $('.skip')];
  let curId = null, list = [], lastCard = null, savedY = 0, navCount = 0, deep = false, gio = null;

  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  allCards.forEach(c => {
    const t = $('h3', c).textContent;
    c.setAttribute('role', 'link'); c.tabIndex = 0;
    c.setAttribute('aria-label', 'View project: ' + t);
    $('.card__m', c).insertAdjacentHTML('beforeend', '<span class="card__go" aria-hidden="true">' + ARROW + '</span>');
    c.addEventListener('click', e => { if (e.target.closest('video')) return; lastCard = c; openFrom(c.dataset.id, { clientX: e.clientX || c._px, clientY: e.clientY || c._py }); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lastCard = c; openFrom(c.dataset.id, null, c); } });
  });

  function openFrom(id, e, el) {
    const r = el ? el.getBoundingClientRect() : null;
    const x = e && e.clientX ? e.clientX : (r ? r.left + r.width / 2 : innerWidth / 2);
    const y = e && e.clientY ? e.clientY : (r ? r.top + r.height / 2 : innerHeight / 2);
    proj.style.setProperty('--ox', x + 'px'); proj.style.setProperty('--oy', y + 'px');
    navCount++;
    location.hash = 'project-' + id;
  }

  function cardFor(id) { return cards.find(c => c.dataset.id === id); }
  

  function renderProject(id, fresh) {
    const card = cardFor(id), d = P[id]; if (!card || !d) return false;
    const title = $('h3', card).textContent;
    const tags = $$('.tags span', card).map(s => s.textContent);
    const isVid = card.hasAttribute('data-video'), img = $('.card__m img', card), tile = card.classList.contains('tile');
    let media;
    const srcVideo = isVid ? $('#' + card.dataset.video) : null;
    if (isVid && srcVideo) { media = `<div class="proj__media${card.hasAttribute('data-wide') ? ' proj__media--wide' : ''}"><video src="${esc(srcVideo.getAttribute('src'))}" poster="${esc(srcVideo.getAttribute('poster') || '')}" autoplay muted loop playsinline controls></video></div>`; }
    else if (d.stat) media = `<div class="proj__media proj__media--stat ${d.stat[2] === 'dark' ? 'dark' : ''}"><div><b>${esc(d.stat[0])}</b><span>${esc(d.stat[1])}</span></div></div>`;
    else if (img) media = `<div class="proj__media"><img src="${esc(img.getAttribute('src'))}" alt="${esc(img.alt)}" style="${esc(img.getAttribute('style') || '')}"></div>`;
    else media = '';
    const facts = [];
    if (d.client) facts.push(['Client', d.client]);
    facts.push(['Type', tags.join(' · ')]);
    (d.facts || []).forEach(f => facts.push(f));
    const n = GAL[id] || 0;
    let gal = '';
    for (let i = 1; i <= n; i++) gal += `<img src="assets/img/gallery/${id}-${i}.webp" alt="${esc(title)}, image ${i}" loading="lazy">`;
    const i = list.indexOf(card), nxt = list[(i + 1) % list.length];
    pin.innerHTML = `
      <header class="proj__head">${d.client ? `<p class="proj__client">${esc(d.client)}</p>` : ''}<h2 class="proj__title" id="proj-title">${esc(title)}</h2></header>
      ${media}
      <div class="proj__grid">
        <div class="proj__text"><p class="lead">${esc(d.lead)}</p>${d.body.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <dl class="proj__facts">${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}<div><dt>Scope</dt><dd class="chips2">${d.scope.map(s => `<span>${esc(s)}</span>`).join('')}</dd></div></dl>
      </div>
      ${gal ? `<div class="proj__gallery">${gal}</div>` : ''}
      <a class="proj__more" href="#project-${esc(nxt.dataset.id)}" data-next="1"><div class="proj__more-in"><div><small>Next project</small><b>${esc($('h3', nxt).textContent)}</b></div><i>${ARROW}</i></div></a>`;
    pcount.textContent = (i + 1) + ' / ' + list.length;
    $$('.proj__more', pin).forEach(bindFill);
    $$('.proj__more', pin).forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); navCount++; location.hash = 'project-' + a.hash.slice(9); }));
    /* gallery images reveal as they scroll into view */
    if (gio) gio.disconnect();
    if (!reduce) {
      const imgs = $$('.proj__gallery img', pin);
      imgs.forEach((im, k) => { im.style.setProperty('--d', (k % 3) * 0.08 + 's'); im.classList.add('rv'); });
      gio = revealObserver(pscroll);
      imgs.forEach(im => gio.observe(im));
    }
    pscroll.scrollTop = 0;
    if (fresh) { proj.classList.remove('swap'); void proj.offsetWidth; proj.classList.add('swap'); setTimeout(() => proj.classList.remove('swap'), 1400); }
    document.title = title + ' | Red Communications';
    return true;
  }

  function showProject(id) {
    const wasOpen = proj.classList.contains('is-open');
    if (!wasOpen) {
      list = cards.filter(c => !c.hidden);
      if (!list.some(c => c.dataset.id === id)) list = cards.slice();
      savedY = scrollY;
      lastCard = lastCard && lastCard.dataset.id === id ? lastCard : cardFor(id);
    }
    if (!renderProject(id, wasOpen)) return;
    curId = id;
    if (!wasOpen) {
      inertTargets.forEach(t => t && (t.inert = true));
      proj.inert = false;
      document.documentElement.classList.add('no-scroll');
      requestAnimationFrame(() => { proj.classList.add('is-open'); $('#proj-close').focus({ preventScroll: true }); });
    }
  }

  let baseTitleFor = () => document.title;
  function hideProject() {
    if (!proj.classList.contains('is-open')) return;
    proj.classList.remove('is-open');
    proj.inert = true;
    inertTargets.forEach(t => t && (t.inert = false));
    document.documentElement.classList.remove('no-scroll');
    document.title = curView ? views[curView].dataset.title : document.title;
    curId = null; navCount = 0;
    const v = $('video', pin); if (v) v.pause();
    jump(savedY);
    if (lastCard) lastCard.focus({ preventScroll: true });
    setTimeout(() => { if (!proj.classList.contains('is-open')) pin.innerHTML = ''; }, 900);
  }

  function closeProject() {
    if (deep || navCount === 0) { deep = false; navCount = 0; location.hash = 'work'; }
    else history.go(-navCount);
  }


  /* =====================================================
     PHOTO VIEWER: the photo grows out of its tile; click again to zoom closer
     ===================================================== */
  const zoom = $('#zoom'), zimg = $('#zoom-img'), zhint = $('#zoom-hint');
  let zsrc = null, zbusy = false, zlist = [], zi = 0;
  const zoomImgs = () => { const seen = new Set(), out = []; $$('img[data-zoom]').forEach(i => { if (i.closest('.is-clone')) return; const s = i.getAttribute('src'); if (!seen.has(s)) { seen.add(s); out.push(i); } }); return out; };
  const zoomMeta = () => { const n = zlist.length; $('#zoom-count').textContent = n > 1 ? (zi + 1) + ' / ' + n : ''; $('#zoom-cap').textContent = (zlist[zi] && zlist[zi].dataset.caption) || ''; zoom.classList.toggle('single', n < 2); };
  const fitRect = (nw, nh) => {
    const s = Math.min((innerWidth * 0.94) / nw, (innerHeight * 0.8) / nh);
    const w = nw * s, h = nh * s;
    return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2 + 8, width: w, height: h };
  };
  const setRect = (r, rad) => { zimg.style.left = r.left + 'px'; zimg.style.top = r.top + 'px'; zimg.style.width = r.width + 'px'; zimg.style.height = r.height + 'px'; zimg.style.borderRadius = rad; };
  const rectOf = el => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; };
  function zoomOpen(img) {
    if (zbusy || zoom.classList.contains('is-open')) return;
    zbusy = true; zsrc = img;
    zlist = zoomImgs(); zi = Math.max(0, zlist.findIndex(x => x.getAttribute('src') === img.getAttribute('src'))); zoomMeta();
    const strip = img.closest('.tstrip'); if (strip) strip.classList.add('is-paused');
    const start = rectOf(img), rad = getComputedStyle(img.parentElement).borderRadius || '0px';
    zimg.classList.remove('go', 'is-in'); zoom.classList.remove('is-closing', 'is-zoomed');
    zimg.src = img.currentSrc || img.src; zimg.alt = img.alt || '';
    setRect(start, rad); zimg.style.setProperty('--zx', '50%'); zimg.style.setProperty('--zy', '50%');
    zoom.inert = false; zoom.classList.add('is-open');
    inertTargets.forEach(t => t && (t.inert = true));
    img.style.visibility = 'hidden';
    void zimg.offsetWidth;
    zimg.classList.add('go');
    setRect(fitRect(img.naturalWidth || start.width, img.naturalHeight || start.height), '20px');
    setTimeout(() => { zbusy = false; $('#zoom-close').focus({ preventScroll: true }); }, 700);
  }
  function zoomClose() {
    if (!zoom.classList.contains('is-open') || zbusy) return;
    zbusy = true;
    zimg.classList.remove('is-in'); zoom.classList.remove('is-zoomed'); zoom.classList.add('is-closing');
    const r = rectOf(zsrc), vis = r.width > 0 && r.top < innerHeight && r.top + r.height > 0 && r.left < innerWidth && r.left + r.width > 0;
    zimg.classList.add('go');
    if (vis) setRect(r, getComputedStyle(zsrc.parentElement).borderRadius || '0px');
    else zimg.style.opacity = '0';
    setTimeout(() => {
      zoom.classList.remove('is-open', 'is-closing'); zoom.inert = true; zimg.classList.remove('go'); zimg.style.opacity = '';
      zsrc.style.visibility = '';
      const strip = zsrc.closest('.tstrip'); if (strip) strip.classList.remove('is-paused');
      inertTargets.forEach(t => t && (t.inert = false));
      zsrc.focus && zsrc.focus({ preventScroll: true });
      zbusy = false;
    }, vis ? 720 : 450);
  }
  document.addEventListener('click', e => {
    const im = e.target.closest('img[data-zoom]');
    if (im && !e.target.closest('.zoom')) zoomOpen(im);
  });
  zimg.addEventListener('click', e => {
    if (zbusy || swiped) { swiped = false; return; }
    const r = zimg.getBoundingClientRect();
    if (zimg.classList.contains('is-in')) { zimg.classList.remove('is-in'); zoom.classList.remove('is-zoomed'); return; }
    const tr = rectOf(zimg);
    zimg.style.setProperty('--zx', ((e.clientX - tr.left) / tr.width * 100) + '%');
    zimg.style.setProperty('--zy', ((e.clientY - tr.top) / tr.height * 100) + '%');
    zimg.classList.add('is-in'); zoom.classList.add('is-zoomed');
  });
  zimg.addEventListener('pointermove', e => {
    if (!zimg.classList.contains('is-in')) return;
    const w = zimg.offsetWidth, h = zimg.offsetHeight, b = zimg.getBoundingClientRect();
    /* pan: map pointer position over the visible frame to the image origin */
    const fx = Math.min(1, Math.max(0, (e.clientX - (innerWidth - w) / 2) / w)), fy = Math.min(1, Math.max(0, (e.clientY - (innerHeight - h) / 2) / h));
    zimg.style.setProperty('--zx', (fx * 100) + '%'); zimg.style.setProperty('--zy', (fy * 100) + '%');
  });
  function zoomGo(dir) {
    if (zbusy || zlist.length < 2 || !zoom.classList.contains('is-open')) return;
    zbusy = true;
    const next = zlist[(zi + dir + zlist.length) % zlist.length];
    zimg.classList.remove('is-in'); zoom.classList.remove('is-zoomed');
    zimg.style.setProperty('--sd', dir); zimg.classList.add('swap-out');
    setTimeout(() => {
      zsrc.style.visibility = ''; zsrc = next; zi = zlist.indexOf(next); next.style.visibility = 'hidden';
      zimg.classList.remove('go');
      const apply = () => {
        setRect(fitRect(next.naturalWidth, next.naturalHeight), '20px'); zoomMeta();
        zimg.classList.remove('swap-out'); void zimg.offsetWidth; zimg.classList.add('swap-in');
        setTimeout(() => { zimg.classList.remove('swap-in'); zimg.classList.add('go'); zbusy = false; }, 520);
      };
      zimg.onload = apply; zimg.src = next.currentSrc || next.src; zimg.alt = next.alt || '';
      if (zimg.complete) apply();
    }, 230);
  }
  $('#zoom-prev').addEventListener('click', () => zoomGo(-1));
  $('#zoom-next').addEventListener('click', () => zoomGo(1));
  addEventListener('keydown', e => {
    if (!zoom.classList.contains('is-open')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); zoomGo(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); zoomGo(-1); }
  }, true);
  let sx = null, swiped = false;
  zimg.addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; });
  zimg.addEventListener('pointerup', e => {
    if (sx === null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 55 && !zimg.classList.contains('is-in')) { swiped = true; zoomGo(dx < 0 ? 1 : -1); }
  });
  $('#zoom-bg').addEventListener('click', zoomClose);
  $('#zoom-close').addEventListener('click', zoomClose);
  addEventListener('resize', () => { if (zoom.classList.contains('is-open') && !zbusy && zsrc) { zimg.classList.remove('go'); setRect(fitRect(zsrc.naturalWidth, zsrc.naturalHeight), '20px'); } });

  /* =====================================================
     PAGE ROUTER  (#home #about #services #work #contact #project-id)
     ===================================================== */
  const VIEWS = ['home', 'about', 'services', 'work', 'contact'];
  const views = Object.fromEntries($$('.view').map(v => [v.dataset.view, v]));
  let curView = null;
  function showView(v) {
    if (v === curView) return;
    Object.entries(views).forEach(([k, el]) => { const on = k === v; el.hidden = !on; el.classList.toggle('is-active', on); });
    curView = v;
    document.documentElement.dataset.view = v;
    jump(0);
    document.title = views[v].dataset.title;
    $$('[data-nav]').forEach(a => a.dataset.nav === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    heroState(v === 'home');
    moveInd(activeLink());
    onScroll();
  }
  baseTitleFor = v => views[v].dataset.title;

  function route() {
    const h = location.hash.replace('#', '');
    const m = h.match(/^project-(.+)$/);
    if (m && P[m[1]]) {
      if (!curView) showView('work');
      showProject(m[1]);
      return;
    }
    if (proj.classList.contains('is-open')) hideProject();
    showView(VIEWS.includes(h) ? h : 'home');
  }
  addEventListener('hashchange', route);
  history.scrollRestoration = 'manual';
  $('#proj-close').addEventListener('click', closeProject);
  const step = dir => { const i = list.findIndex(c => c.dataset.id === curId); const t = list[(i + dir + list.length) % list.length]; navCount++; location.hash = 'project-' + t.dataset.id; };
  $('#proj-prev').addEventListener('click', () => step(-1));
  $('#proj-next').addEventListener('click', () => step(1));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && zoom.classList.contains('is-open')) { zoomClose(); return; }
    if (e.key === 'Escape') { if (proj.classList.contains('is-open')) closeProject(); else if (menu.classList.contains('is-open')) setMenu(false); }
    else if (proj.classList.contains('is-open') && e.key === 'ArrowRight') step(1);
    else if (proj.classList.contains('is-open') && e.key === 'ArrowLeft') step(-1);
  });
  if (/^#project-/.test(location.hash)) { deep = true; navCount = 0; }
  route();
})();
