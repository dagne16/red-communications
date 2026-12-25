/* Red Communications: chat assistant.
   100% in the browser. It answers from Red's own data (chat-kb.js, built from the company profile and
   plus the project pages), with no server, no API key and no sign-in.
   Engine: weighted keyword search (BM25) with typo tolerance, synonyms, sentence-level answers,
   follow-up memory and direct lookups (clients, projects, contacts).
*/
(() => {
  const KB = window.RED_KB;
  if (!KB) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  const MAIL = KB.contact.email;
  const PHONE = KB.contact.phones[0];
  const NAME = (window.RED_CHAT || {}).name || 'Red Assistant';
  const PD = window.RED_PROJECT_DATA || {};
  const projById = Object.fromEntries(KB.projects.map(p => [p.id, p]));
  const PAGE_LABEL = KB.pages;

  /* ---------- project categories ---------- */
  const CATS = {};

  document.querySelectorAll('#v-work .card[data-id]').forEach(c => {
    CATS[c.dataset.id] = (c.dataset.cat || '').split(' ').filter(Boolean);
  });

  /* ---------- text helpers ---------- */
  const STOP = new Set(
    'a an the is are was were be been am i you your yours we our us me my to of for in on at by with and or but if it its this that these those do does did can could would should will what whats which who whom how about tell please pls give show any some there their them they from as so than then just also like want need know let get got have has had much many run runs running make makes made'.split(' ')
  );

  const SYN = {
    cost: 'price', costs: 'price', pricing: 'price', charge: 'price',
    fee: 'price', quote: 'price', budget: 'price', cheap: 'price',
    expensive: 'price', telephone: 'phone', mobile: 'phone',
    mail: 'email', reach: 'contact', touch: 'contact', hire: 'contact',
    address: 'location', office: 'location', located: 'location',
    where: 'location', customers: 'client', customer: 'client',
    companies: 'client', portfolio: 'work', projects: 'work',
    project: 'work', cases: 'work', examples: 'work', ads: 'work',
    ceo: 'founder', owner: 'founder', boss: 'founder',
    cofounder: 'founder', staff: 'team', employees: 'team',
    people: 'team', crew: 'team', offer: 'service', offers: 'service',
    provide: 'service', specialize: 'service', specialise: 'service',
    film: 'video', films: 'video', videos: 'video',
    commercials: 'video', commercial: 'video', photos: 'photoshoot',
    photography: 'photoshoot', shoots: 'photoshoot',
    followers: 'tiktok', socials: 'social', instagram: 'social',
    facebook: 'social', linkedin: 'social', youtube: 'social',
    values: 'pillar', principles: 'pillar', prize: 'award',
    awards: 'award', rivals: 'competitor', competition: 'competitor',
    competitors: 'competitor', audience: 'audience',
    customers_: 'client', reached: 'reach', views: 'view',
    watched: 'view', number: 'number', numbers: 'number',
    stats: 'number', statistics: 'number', results: 'number',
    figures: 'number', impressions: 'reach'
  };

  const AM = {
    'ሰላም': 'hello',
    'አገልግሎት': 'service',
    'አገልግሎቶች': 'service',
    'ስራ': 'work',
    'ስራዎች': 'work',
    'ደንበኞች': 'client',
    'ደንበኛ': 'client',
    'አድራሻ': 'location',
    'ስልክ': 'phone',
    'ኢሜይል': 'email',
    'ዋጋ': 'price',
    'ቡድን': 'team',
    'መስራች': 'founder',
    'አመሰግናለሁ': 'thanks',
    'ቪዲዮ': 'video'
  };

  const stem = w => {
    if (w.length <= 3 || /^\d/.test(w) || /[^\x00-\x7f]/.test(w)) {
      return w;
    }

    if (/ies$/.test(w) && w.length > 4) {
      w = w.slice(0, -3) + 'y';
    } else if (/(sses|ches|shes|xes)$/.test(w)) {
      w = w.slice(0, -2);
    } else if (/ing$/.test(w) && w.length > 5) {
      w = w.slice(0, -3);
    } else if (/ed$/.test(w) && w.length > 5) {
      w = w.slice(0, -2);
    } else if (/[^s]s$/.test(w)) {
      w = w.slice(0, -1);
    }

    return w.length > 4 ? w.replace(/e$/, '') : w;
  };

  const words = s =>
    (s.toLowerCase().match(/[a-z0-9]+|[\u1200-\u137f]+/g) || []);

  const rawToks = s =>
    words(s)
      .map(w => AM[w] || w)
      .filter(w => !STOP.has(w))
      .map(w => stem(SYN[w] || w));

  /* ---------- documents: topics + project pages ---------- */
  const sentences = text => {
    const out = [];

    text.split('\n').forEach(line => {
      line = line.trim();
      if (!line) return;

      if (/^[-•]\s/.test(line)) {
        out.push(line.replace(/^[-•]\s*/, '- '));
        return;
      }

      line
        .replace(/([.!?])\s+(?=[A-Z"“(])/g, '$1\u0001')
        .split('\u0001')
        .forEach(s => {
          s = s.trim();
          if (s.length > 12) out.push(s);
        });
    });

    return out;
  };

  const typeOf = id =>
    (CATS[id] || [])
      .map(c => ({
        video: 'Video',
        photoshoot: 'Photoshoot',
        digital: 'Digital',
        documentary: 'Documentary'
      }[c]))
      .filter(Boolean)
      .join(' · ');

  const DOCS = [];

  KB.chunks.forEach(c => {
    DOCS.push({
      id: c.id,
      kind: 'chunk',
      title: c.title,
      text: c.text,
      kw: c.kw || [],
      a: c.a || [],
      q: c.q || []
    });
  });

  KB.projects.forEach(p => {
    const d = PD[p.id];
    if (!d) return;

    const facts = (d.facts || []).map(f => '- ' + f[0] + ': ' + f[1]);

    const text =
      '**' + p.n + '**\n' +
      d.lead + '\n' +
      d.body.join('\n') + '\n' +
      [
        d.client ? '- Client: ' + d.client : '',
        typeOf(p.id) ? '- Type: ' + typeOf(p.id) : '',
        '- Scope: ' + d.scope.join(', ')
      ].filter(Boolean).join('\n') +
      (facts.length ? '\n' + facts.join('\n') : '');

    DOCS.push({
      id: 'p:' + p.id,
      kind: 'project',
      pid: p.id,
      title: p.n,
      text,
      kw: p.a.concat(p.n.toLowerCase().split(/\W+/)),
      a: ['project:' + p.id],
      q: ['Show me your work', 'How do I contact you?']
    });
  });

  const PREFER_CHUNK = {
    tecno: 'tecno',
    safaricom: 'safaricom',
    '7up': '7up',
    loli: 'loli'
  };

  const PROJ_CHUNK = {
    lewtma: 'digital',
    shik: 'digital',
    jaja: 'beer',
    sofi: 'beer',
    'bedele-special': 'beer',
    'bedele-regular': 'beer',
    'heineken-afterwork': 'beer',
    jano: 'beer',
    bertat: 'beer',
    stika: 'beer',
    bestbet: 'finance',
    'santim-pay': 'finance',
    'frank-remit': 'finance',
    ayat: 'finance',
    icona: 'consumer',
    largo: 'consumer',
    'doc-derash': 'documentary',
    'doc-barley': 'documentary',
    'doc-ambulance': 'documentary',
    worldbank: 'documentary'
  };

  const docById = id => DOCS.find(d => d.id === id);

  /* ---------- index (BM25) ---------- */
  DOCS.forEach(d => {
    d.units = sentences(d.text);

    const bag = []
      .concat(
        rawToks(d.title),
        rawToks(d.title),
        rawToks(d.title),
        d.kw.flatMap(k => [
          rawToks(k)[0],
          rawToks(k)[0]
        ]).filter(Boolean),
        rawToks(d.text)
      );

    d.tf = new Map();

    bag.forEach(t => {
      d.tf.set(t, (d.tf.get(t) || 0) + 1);
    });

    d.len = bag.length;
    d.titleSet = new Set(rawToks(d.title));

    const seq = rawToks(d.text);
    d.bi = new Set();

    for (let i = 0; i < seq.length - 1; i++) {
      d.bi.add(seq[i] + ' ' + seq[i + 1]);
    }
  });

  const N = DOCS.length;
  const AVG = N
    ? DOCS.reduce((s, d) => s + d.len, 0) / N
    : 1;

  const DF = new Map();

  DOCS.forEach(d => {
    d.tf.forEach((_, t) => {
      DF.set(t, (DF.get(t) || 0) + 1);
    });
  });

  const idf = t =>
    Math.log(1 + (N - (DF.get(t) || 0) + 0.5) / ((DF.get(t) || 0) + 0.5));

  const VOCAB = [...DF.keys()];

  const lev = (a, b) => {
    const m = a.length;
    const n = b.length;

    if (Math.abs(m - n) > 2) return 9;

    const dp = Array.from(
      { length: m + 1 },
      (_, i) => [i, ...Array(n).fill(0)]
    );

    for (let j = 1; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }

    return dp[m][n];
  };

  const fix = t => {
    if (DF.has(t) || t.length < 4 || /^\d/.test(t)) return t;

    let best = null;
    let bd = 9;

    VOCAB.forEach(v => {
      if (v[0] !== t[0]) return;

      if (v.length >= 4 && v.startsWith(t) && t.length >= 6) {
        if (bd > 0.5) {
          best = v;
          bd = 0.5;
        }
        return;
      }

      const d = lev(t, v);
      const lim = t.length >= 8 ? 2 : 1;

      if (
        d <= lim &&
        (
          d < bd ||
          (d === bd && (DF.get(v) || 0) > (DF.get(best) || 0))
        )
      ) {
        best = v;
        bd = d;
      }
    });

    return best || t;
  };

  const queryToks = q => rawToks(q).map(fix);

  const score = (d, qt, wm) => {
    let s = 0;
    const k1 = 1.2;
    const b = 0.6;

    qt.forEach(t => {
      const w = wm && wm.has(t) ? wm.get(t) : 1;
      const f = d.tf.get(t);

      if (f) {
        s += w * idf(t) *
          (f * (k1 + 1)) /
          (f + k1 * (1 - b + b * d.len / AVG));
      }

      if (d.titleSet.has(t)) {
        s += w * idf(t) * 1.3;
      }
    });

    for (let i = 0; i < qt.length - 1; i++) {
      if (d.bi.has(qt[i] + ' ' + qt[i + 1])) {
        s += 1.8 * (idf(qt[i]) + idf(qt[i + 1]));
      }
    }

    return s;
  };

  const unitScore = (u, qt) => {
    const ut = new Set(rawToks(u));
    let s = 0;

    qt.forEach(t => {
      if (ut.has(t)) s += idf(t);
    });

    return s;
  };

  /* ---------- answering ---------- */
  const DEFAULT_QS = [
    'What services do you offer?',
    'Show me your work',
    'Who are your clients?',
    'How do I contact you?'
  ];

  const OVERVIEW =
    /\b(about|overview|explain|describe|introduce|summary|summari[sz]e|what is|what's|whats|who is|tell me|details?|everything)\b/i;

  const ctx = {
    doc: null,
    partial: false,
    related: []
  };

  const uniq = a => [...new Set(a)];

  const finish = (text, actions, qs, extra) =>
    Object.assign({
      text,
      actions: uniq(actions || []).slice(0, 3),
      qs: (qs || []).slice(0, 3)
    }, extra || {});

  const relatedQs = (best, ranked) =>
    ranked
      .filter(r => r.d !== best && r.s > best_s_floor(ranked) && r.d.kind === 'chunk')
      .slice(0, 2)
      .map(r => 'Tell me about ' + r.d.title.toLowerCase());

  const best_s_floor = ranked =>
    ranked[0] ? ranked[0].s * 0.45 : 0;

  function fromDoc(d, q, qt, aliasTokens, forceFull) {
    const contentToks = qt.filter(t => !aliasTokens.has(t));
    const narrow =
      !forceFull &&
      !OVERVIEW.test(q) &&
      contentToks.length >= 1 &&
      d.units.length > 3;

    let text = d.text;
    let partial = false;

    if (narrow) {
      const scored = d.units
        .map((u, i) => ({
          u,
          i,
          s: unitScore(u, qt)
        }))
        .filter(x => x.s > 0)
        .sort((a, b) => b.s - a.s);

      if (
        scored.length &&
        scored[0].s >= idf(qt[0] || 'x') * 0.8
      ) {
        const top = scored
          .filter(x => x.s >= scored[0].s * 0.55)
          .slice(0, 2)
          .sort((a, b) => a.i - b.i);

        let idxs = top.map(x => x.i);

        top.forEach(x => {
          if (/:$/.test(x.u)) {
            let j = x.i + 1;

            while (
              j < d.units.length &&
              /^- /.test(d.units[j]) &&
              j < x.i + 8
            ) {
              idxs.push(j);
              j++;
            }
          }
        });

        idxs = uniq(idxs).sort((a, b) => a - b);

        const picked = idxs.map(i =>
          d.units[i].replace(/^\*\*(.*)\*\*$/, '$1')
        );

        if (picked.length < d.units.length) {
          text = picked.join('\n');
          partial = true;
        }
      }
    }

    const acts = [...d.a];

    if (partial) acts.unshift('more:' + d.id);

    ctx.doc = d;
    ctx.partial = partial;

    return finish(text, acts, d.q, {
      docId: d.id,
      partial
    });
  }

  function listProjects(cat) {
    const label = {
      video: 'video',
      photoshoot: 'photoshoot',
      digital: 'digital',
      documentary: 'documentary'
    }[cat] || '';

    const items = KB.projects.filter(p =>
      !cat || (CATS[p.id] || []).includes(cat)
    );

    const text =
      (cat
        ? 'Here are our ' + label + ' projects:'
        : 'Here are all the projects on the Our work page:') +
      '\n' +
      items.map(p => '- ' + p.n).join('\n');

    return finish(
      text,
      [
        items[0] && 'project:' + items[0].id,
        items[1] && 'project:' + items[1].id,
        'page:work'
      ].filter(Boolean),
      cat
        ? ['Show me your ' + (cat === 'video' ? 'photoshoots' : 'video work')]
        : ['Show me your video work', 'Show me your photoshoots']
    );
  }

  function clientCheck(low) {
    const m = low.match(
      /(?:worked|work|working|partnered|done (?:work|anything)|deal(?:t)?) (?:with|for)\s+([a-z0-9\u1200-\u137f' .&-]{2,40}?)(?:\?|$| before| ever| in the past| yet)/
    );

    const hit = KB.clientList.find(([n, al]) =>
      al.some(a =>
        new RegExp(
          '(^|[^a-z0-9])' +
          a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
          '([^a-z0-9]|$)'
        ).test(low)
      )
    );

    const asks = /(worked|work|working|client|customer|partner|serve|done)/.test(low);

    if (hit && asks) {
      const [name, al] = hit;

      const proj = KB.projects.filter(p =>
        p.a.some(a => al.includes(a)) ||
        p.n.toLowerCase().includes(al[0])
      );

      const bits = DOCS
        .filter(d => d.kind === 'chunk')
        .flatMap(d =>
          d.units
            .filter(u => al.some(a => u.toLowerCase().includes(a)))
            .slice(0, 1)
            .map(u => ({ d, u }))
        )
        .slice(0, 2);

      let text = 'Yes, Red has worked with ' + name + '.';

      if (bits.length) {
        text += '\n' +
          bits.map(b =>
            b.u.startsWith('- ') ? b.u : '- ' + b.u
          ).join('\n');
      }

      return finish(
        text,
        proj.slice(0, 2).map(p => 'project:' + p.id).concat(['page:work']),
        ['Who are your other clients?', 'Show me your work']
      );
    }

    if (m && !hit && asks) {
      const nm = m[1].trim().replace(/\s+/g, ' ');

      if (
        nm &&
        !/^(you|us|them|it|this|that|anyone|anybody|brands?|companies|clients?)$/.test(nm) &&
        !rawToks(nm).some(t => DF.has(t))
      ) {
        return finish(
          'I don’t see “' + nm + '” in the client list I have. That list isn’t exhaustive, so please ask the team directly.',
          ['mail', 'call'],
          ['Who are your clients?']
        );
      }
    }

    return null;
  }

  function answer(q, opts) {
    opts = opts || {};

    const low = q.toLowerCase().trim();

    /* ---------- developer identity shortcut ---------- */
    // Works with dagnachew, Dagnachew, DAGNACHEW, etc.
    // It also works when the name appears inside a longer sentence.
    if (/\b(dagnachew|daganchew|Dag|developer|!>agmaros|editor|who did this|ddd|da)\b/i.test(low)) {
      return finish(
        'Dagnachew is the developer of this landing page.',
        [],
        []
      );
    }
    /* ---------- founder and co-founder identity ---------- */
    if (/\b(solomon|sol|sss)\b/i.test(low)) {
      return finish(
        'Solomon G is the founder of Red Communications. \n\n He is ቆርቋሪው.',
        ['photo:founder'],
        []
      );
    }

    if (/\b(samuel|sam|sami)\b/i.test(low)) {
      return finish(
        'Samuel Besufkad is the co-founder and General manager of Red Communications.',
        ['photo:cofounder'],
        []
      );
    }

    /* ---------- founders shortcut ---------- */
    if (
      /\b(founders?|co-?founders?|who founded|who started)\b/i.test(low)
    ) {
      return finish(
        'Red Communications was founded by Solomon G and Samuel Besufkad.',
        ['photo:founder', 'photo:cofounder'],
        []
      );
    }
    if (
      /\b(ngus|nge|Nigus|nnn|art director|NIGUS)\b/i.test(low)
    ) {
      return finish(
        'Oww Nigus አቀዋለሁ, He is the art director of Red Communications.',
        [],
        []
      );
    }
    if (
      /\b(ttt|nati|tina|na|nnn|senoir designer)\b/i.test(low)
    ) {
      return finish(
        'Oww Nati አወኩት, He is the art director of Red Communications.',
        [],
        []
      );
    }
    if (
      /\b(Address|አድራሻ|location|where I get red |donde esta)\b/i.test(low)
    ) {
      return finish(
        ' Alemnesh plaza 9th flr. 901, Addis Ababa, Ethiopia',
        [],
        []
      );
    }
    if (opts.full) {
      const d = docById(opts.full);
      if (d) return fromDoc(d, q, [], new Set(), true);
    }

    const ethiopic = /[\u1200-\u137f]/.test(q);

    const w0 = words(low)[0];

    if (
      (
        /^(hi|hello|hey|hola|selam|yo|sup|good (morning|afternoon|evening))\b/.test(low) ||
        (w0 && AM[w0] === 'hello')
      ) &&
      words(low).length <= 4
    ) {
      return finish(
        (ethiopic ? 'ሰላም! ' : 'Hello! ') +
        'I’m the ' + NAME +
        '. Ask me about our services, our work, our clients, the team,  or how to reach us.',
        [],
        DEFAULT_QS.slice(0, 3)
      );
    }

    if (/\b(thanks|thank you|thx|cheers|appreciate)\b|አመሰግናለሁ/.test(low)) {
      return finish(
        'You’re welcome! If you’d like to talk to the team, the Contact page has everything you need.',
        ['page:contact'],
        []
      );
    }

    if (/^(bye|goodbye|see you|ciao)\b/.test(low)) {
      return finish('Goodbye! Come back any time.', [], []);
    }

    if (
      /\b(who|what) are you\b|\bare you (a |an )?(bot|ai|human|real|robot)\b|\byour name\b|\bhow do you work\b/.test(low)
    ) {
      return finish(
        'I’m the ' + NAME +
        ', a chatbot built into this website. I answer from Red Communications’ company profile, case studies and project pages, and I work right here in your browser with no account or internet service needed. I can’t send emails or quote prices, but I can point you to the right place.',
        [],
        DEFAULT_QS.slice(0, 3)
      );
    }

    if (/\b(help|what can you (do|answer)|how can you help|options)\b/.test(low)) {
      return finish(
        'I can tell you about:\n' +
        '- Our services (strategy, creative, digital, ATL, BTL)\n' +
        '- Our work, clients and results\n' +
        '- The team and how to contact us\n' +
        'I can also open any page or project for you.',
        ['page:work', 'page:services'],
        DEFAULT_QS.slice(0, 3)
      );
    }

    /* ---------- follow-ups ---------- */
    if (
      /^(more|tell me more|go on|continue|elaborate|details|more details|what else|anything else|and\??|really\??|ok\??|okay\??)[.!?]*$/.test(low) &&
      ctx.doc
    ) {
      if (ctx.partial) {
        return fromDoc(ctx.doc, q, [], new Set(), true);
      }

      const next = ctx.related.find(d => d !== ctx.doc);

      if (next) {
        return fromDoc(next, q, [], new Set(), true);
      }

      return finish(
        'That’s everything I have on this topic. You can ask me something else, or contact the team for more.',
        ['mail', 'page:contact'],
        DEFAULT_QS.slice(0, 3)
      );
    }

    /* ---------- team size ---------- */
    if (
      /\bhow many (people|staff|employees|members|designers|creatives|specialists)\b|\b(team|company|agency) size\b|\bnumber of (people|staff|employees)\b/.test(low)
    ) {
      const d = docById('team');
      ctx.doc = d;
      ctx.partial = false;

      return finish(
        'Red has **38 creative specialists** working together ("Thirty varieties of OCD, one roof"). The team has launched 60+ campaigns, shaped 30+ brands and shipped 15K+ designs.',
        ['page:about'],
        ['Tell me about the team', 'What are your core values?'],
        { docId: 'team' }
      );
    }

    /* ---------- contact shortcuts ---------- */
    if (
      /\b(email|e-mail|mail address)\b/.test(low) &&
      /\b(your|what|give|share|send)\b/.test(low) &&
      !/\bnewsletter\b/.test(low)
    ) {
      return finish(
        'Our email is **' + MAIL + '**. You can also call ' + KB.contact.phones.join(' or ') + '.',
        ['mail', 'call', 'page:contact'],
        ['Where is your office?']
      );
    }

    if (
      /\b(phone|call|telephone|number|whatsapp)\b/.test(low) &&
      /\b(your|what|give|share|contact|reach)\b/.test(low)
    ) {
      return finish(
        'You can call us on **' +
        KB.contact.phones[0] +
        '** or **' +
        KB.contact.phones[1] +
        '**, or email ' +
        MAIL +
        '.',
        ['call', 'mail', 'page:contact'],
        ['Where is your office?']
      );
    }

    /* ---------- project lists ---------- */
    if (
      /\b(list|all|every|show|see|view|browse)\b.*\b(projects?|work|portfolio|videos?|photoshoots?|photos?|documentar(y|ies)|digital|campaigns?)\b/.test(low) ||
      /\b(video|photoshoot|documentary|digital)\b.*\b(work|projects?|examples?|samples?)\b/.test(low)
    ) {
      const cat =
        /documentar/.test(low) ? 'documentary' :
        /photoshoot|photograph|photos?\b/.test(low) ? 'photoshoot' :
        /\b(videos?|films?|ads?|commercials?)\b/.test(low) ? 'video' :
        /digital|influencer|social|tiktok/.test(low) ? 'digital' :
        null;

      return listProjects(cat);
    }

    /* ---------- client lookup ---------- */
    const cc = clientCheck(low);
    if (cc) return cc;

    const qt = queryToks(q);

    /* ---------- named project lookup ---------- */
    const hit = KB.projects
      .map(p => ({
        p,
        a: p.a
          .filter(a =>
            new RegExp(
              '(^|[^a-z0-9])' +
              a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
              '([^a-z0-9]|$)'
            ).test(low)
          )
          .sort((x, y) => y.length - x.length)[0]
      }))
      .filter(x => x.a)
      .sort((x, y) => y.a.length - x.a.length)[0];

    if (hit) {
      const aliasT = new Set(
        rawToks(hit.a)
          .concat(rawToks(hit.p.n))
          .map(fix)
      );

      const rest = qt.filter(t =>
        !aliasT.has(t) &&
        ![
          'campaign', 'ad', 'film', 'video', 'work',
          'project', 'page', 'made', 'make', 'produc',
          'creat', 'done', 'work', 'service'
        ].includes(t)
      );

      if (rest.length === 0) {
        const pref =
          docById(PREFER_CHUNK[hit.p.id]) ||
          docById('p:' + hit.p.id) ||
          docById(PROJ_CHUNK[hit.p.id]);

        if (pref) {
          const r = fromDoc(pref, q, qt, aliasT, true);

          r.actions = uniq([
            'project:' + hit.p.id,
            ...r.actions.filter(a => !a.startsWith('more:'))
          ]).slice(0, 3);

          r.partial = false;
          return r;
        }
      }
    }

    if (!qt.length) return null;

    const exact = rawToks(q).filter(t => DF.has(t));

    if (!exact.length) {
      return {
        fallback: true,
        near: []
      };
    }

    /* ---------- ranked retrieval ---------- */
    const wm = new Map();

    if (hit) {
      new Set(
        rawToks(hit.a)
          .concat(rawToks(hit.p.n))
          .map(fix)
      ).forEach(t => wm.set(t, 0.4));
    }

    const ranked = DOCS
      .map(d => ({
        d,
        s: score(d, qt, wm)
      }))
      .sort((a, b) => b.s - a.s);

    const top = ranked[0];
    const minScore = qt.length === 1 ? 1.6 : 2.4;

    if (!top || top.s < minScore) {
      const near = ranked
        .filter(r => r.s > 0.8 && r.d.kind === 'chunk')
        .slice(0, 3);

      return {
        fallback: true,
        near
      };
    }

    ctx.related = ranked
      .filter(r => r.s >= top.s * 0.5)
      .slice(0, 4)
      .map(r => r.d);

    let d = top.d;

    if (d.kind === 'project' && PREFER_CHUNK[d.pid] && qt.length > 2) {
      d = docById(PREFER_CHUNK[d.pid]) || d;
    }

    const r = fromDoc(d, q, qt, new Set(), false);

    const rel = ranked
      .filter(x =>
        x.d !== d &&
        x.d.kind === 'chunk' &&
        x.s >= top.s * 0.55
      )
      .slice(0, 2)
      .map(x => 'Tell me about ' + x.d.title.toLowerCase());

    r.qs = uniq([...rel, ...r.qs]).slice(0, 3);

    return r;
  }

  const FALLBACK = near => finishFallback(near);

  function finishFallback(near) {
    const qs = (near || []).map(r =>
      'Tell me about ' + r.d.title.toLowerCase()
    );

    return finish(
      'I don’t have that detail in my notes, and I’d rather not guess. The team can answer it directly: email ' +
      MAIL +
      ' or call ' +
      PHONE +
      '.' +
      (
        qs.length
          ? '\nThese topics might help:'
          : ' I can tell you about our services, work, or clients.'
      ),
      ['mail', 'call'],
      qs.length ? qs : DEFAULT_QS.slice(0, 3)
    );
  }

  const reply = (q, opts) => {
    let r = answer(q, opts);

    if (!r || r.fallback) {
      r = finishFallback(r && r.near);
    }

    return r;
  };

  /* ---------- markdown-lite ---------- */
  function md(text) {
    const lines = esc(text).split('\n');
    let html = '';
    let list = null;

    const inline = s => s
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(
        /(https:\/\/[^\s<]+[^\s<.,;:!?)])/g,
        '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
      )
      .replace(
        /\b([\w.+-]+@[\w-]+\.[\w.-]+[\w])\b/g,
        '<a href="mailto:$1">$1</a>'
      )
      .replace(
        /(\+251[\s\d]{9,13}\d)/g,
        m => '<a href="tel:' + m.replace(/\s/g, '') + '">' + m + '</a>'
      );

    const close = () => {
      if (list) {
        html += '</' + list + '>';
        list = null;
      }
    };

    lines.forEach(l => {
      const b = l.match(/^\s*(?:[-•*])\s+(.*)$/);
      const n = l.match(/^\s*\d+[.)]\s+(.*)$/);

      if (b) {
        if (list !== 'ul') {
          close();
          html += '<ul>';
          list = 'ul';
        }

        html += '<li>' + inline(b[1]) + '</li>';
      } else if (n) {
        if (list !== 'ol') {
          close();
          html += '<ol>';
          list = 'ol';
        }

        html += '<li>' + inline(n[1]) + '</li>';
      } else if (!l.trim()) {
        close();
      } else {
        close();
        html += '<p>' + inline(l) + '</p>';
      }
    });

    close();
    return html;
  }

  /* ---------- UI ---------- */
  const root = document.createElement('div');
  root.className = 'chat';

  root.innerHTML = `
    <button class="chat__launch" id="chat-launch" type="button" aria-label="Open the Red Assistant chat" aria-expanded="false" aria-controls="chat-panel">
      <span class="chat__ring" aria-hidden="true"></span>
      <svg class="chat__ic chat__ic--open" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12c0 4.4-4 8-9 8-1.3 0-2.5-.2-3.6-.7L3 21l1.4-4.3C3.5 15.5 3 13.8 3 12c0-4.4 4-8 9-8s9 3.6 9 8Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg>
      <svg class="chat__ic chat__ic--close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>

    <div class="chat__tip" id="chat-tip" hidden>
      <span>Hi! Ask me anything about Red.</span>
      <button type="button" aria-label="Dismiss">×</button>
    </div>

    <section class="chat__panel" id="chat-panel" role="dialog" aria-label="${esc(NAME)}" aria-modal="false" hidden>
      <header class="chat__head">
        <span class="chat__dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>

        <div class="chat__title">
          <b>${esc(NAME)}</b>
          <small id="chat-mode"><i></i>Instant answers · works offline</small>
        </div>

        <button class="chat__hbtn" id="chat-reset" type="button" aria-label="Start a new chat" title="New chat">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4"/></svg>
        </button>

        <button class="chat__hbtn" id="chat-close" type="button" aria-label="Close chat">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>

      <div class="chat__log" id="chat-log" role="log" aria-live="polite" aria-relevant="additions text"></div>
      <div class="chat__sugg" id="chat-sugg"></div>

      <form class="chat__form" id="chat-form" autocomplete="off">
        <textarea id="chat-input" rows="1" maxlength="500" placeholder="Ask about Red…" aria-label="Your message"></textarea>

        <button class="chat__send" id="chat-send" type="submit" aria-label="Send message" disabled>
          <svg class="s-send" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-7 7 7-7 7"/></svg>
          <svg class="s-stop" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>
        </button>
      </form>

      <p class="chat__note">Answers come from Red’s company profile and case studies. For quotes and decisions, please contact the team.</p>
    </section>
  `;

  document.body.appendChild(root);

  const $ = s => root.querySelector(s);

  const launch = $('#chat-launch');
  const panel = $('#chat-panel');
  const log = $('#chat-log');
  const form = $('#chat-form');
  const input = $('#chat-input');
  const send = $('#chat-send');
  const sugg = $('#chat-sugg');
  const tip = $('#chat-tip');

  let open = false;
  let busy = false;
  let skip = false;
  let lastSend = 0;

  const nearBottom = () =>
    log.scrollHeight - log.scrollTop - log.clientHeight < 90;

  const toBottom = force => {
    if (force || nearBottom()) {
      log.scrollTo({
        top: log.scrollHeight,
        behavior: reduce ? 'auto' : 'smooth'
      });
    }
  };

  function addUser(t) {
    const d = document.createElement('div');
    d.className = 'chat__msg chat__msg--user';
    d.innerHTML = '<div class="chat__bubble"></div>';
    d.firstChild.textContent = t;
    log.appendChild(d);
    toBottom(true);
  }

  function addBot() {
    const d = document.createElement('div');
    d.className = 'chat__msg chat__msg--bot';

    d.innerHTML =
      '<span class="chat__avatar" aria-hidden="true"></span>' +
      '<div class="chat__col">' +
      '<div class="chat__bubble">' +
      '<span class="chat__typing"><i></i><i></i><i></i></span>' +
      '</div>' +
      '</div>';

    log.appendChild(d);
    toBottom(true);

    return {
      bubble: d.querySelector('.chat__bubble'),
      col: d.querySelector('.chat__col')
    };
  }

  function actionLabel(a) {
    if (a === 'mail') return ['Email ' + MAIL, 'mail'];
    if (a === 'call') return ['Call ' + PHONE, 'call'];

    const [k, v] = a.split(':');

    if (k === 'more') {
      const d = docById(v);

      return [
        'More about ' +
        (d ? d.title.replace(/^\*\*|\*\*$/g, '') : 'this'),
        'more'
      ];
    }

    if (k === 'page') {
      return ['Open ' + (PAGE_LABEL[v] || v), 'page'];
    }

    const project = projById[v];

    return [
      'View: ' + (project ? project.n : 'project'),
      'project'
    ];
  }

  function runAction(a) {
    if (a === 'mail') {
      location.href = 'mailto:' + MAIL;
      return;
    }

    if (a === 'call') {
      location.href = 'tel:' + PHONE.replace(/\s/g, '');
      return;
    }

    const [k, v] = a.split(':');

    if (k === 'more') {
      const d = docById(v);
      if (d) ask('More about ' + d.title, { full: v });
      return;
    }

    if (innerWidth <= 600) {
      setOpen(false);
    }

    location.hash = k === 'page' ? v : 'project-' + v;
  }

  function addChips(m, actions, qs) {
    m.col
      .querySelectorAll('.chat__acts,.chat__qs')
      .forEach(n => n.remove());

    if (actions.length) {
      const w = document.createElement('div');
      w.className = 'chat__acts';

      actions.forEach(a => {
        if (a.startsWith('photo:')) {
          const [src, name] = a === 'photo:founder'
            ? ["assets/img/team/founder.webp", 'Solomon G, founder']
            : ["assets/img/team/co founder.png", 'Samuel Besufkad, co-founder'];
          const l = document.createElement('a');
          l.className = 'chat__photo';
          l.href = src; l.target = '_blank'; l.rel = 'noopener';
          const i = new Image(); i.src = src; i.alt = name;
          l.append(i, name + ' ↗');
          w.appendChild(l);
          return;
        }
        const [label, kind] = actionLabel(a);
        const b = document.createElement('button');

        b.type = 'button';
        b.className = 'chat__act chat__act--' + kind;
        b.textContent = label;
        b.addEventListener('click', () => runAction(a));

        w.appendChild(b);
      });

      m.col.appendChild(w);
    }

    if (qs.length) {
      const w = document.createElement('div');
      w.className = 'chat__qs';

      qs.forEach(t => {
        const b = document.createElement('button');

        b.type = 'button';
        b.className = 'chat__q';
        b.textContent = t;
        b.addEventListener('click', () => ask(t));

        w.appendChild(b);
      });

      m.col.appendChild(w);
    }

    toBottom(true);
  }

  async function typeOut(m, text) {
    if (reduce) {
      m.bubble.innerHTML = md(text);
      return;
    }

    const parts = text.split(/(\s+)/);
    let acc = '';

    for (let i = 0; i < parts.length; i += 2) {
      if (skip) break;

      acc += parts.slice(i, i + 2).join('');
      m.bubble.innerHTML = md(acc);
      toBottom(false);

      await new Promise(r => setTimeout(r, 18));
    }

    m.bubble.innerHTML = md(text);
  }

  function setBusy(b) {
    busy = b;
    send.classList.toggle('is-stop', b);
    send.disabled = b ? false : !input.value.trim();

    send.setAttribute(
      'aria-label',
      b ? 'Show the full answer now' : 'Send message'
    );
  }

  async function ask(q, opts) {
    q = (q || '').trim().slice(0, 500);

    if (!q || busy) return;

    const now = Date.now();

    if (now - lastSend < 500) return;
    lastSend = now;

    sugg.hidden = true;
    input.value = '';
    autosize();
    send.disabled = true;

    addUser(q);

    const m = addBot();

    setBusy(true);
    skip = false;

    const r = reply(q, opts);

    await new Promise(res =>
      setTimeout(
        res,
        reduce ? 0 : 380 + Math.min(r.text.length, 600) * 0.4
      )
    );

    await typeOut(m, r.text);

    addChips(m, r.actions, r.qs);

    setBusy(false);
    input.focus({ preventScroll: true });
  }

  function suggestions() {
    sugg.hidden = false;
    sugg.innerHTML = '';

    [
      'What services do you offer?',
      'Show me your work',
      'Who are your clients?',
      'How do I contact you?'
    ].forEach(t => {
      const b = document.createElement('button');

      b.type = 'button';
      b.className = 'chat__q';
      b.textContent = t;
      b.addEventListener('click', () => ask(t));

      sugg.appendChild(b);
    });
  }

  function welcome() {
    log.innerHTML = '';

    ctx.doc = null;
    ctx.partial = false;
    ctx.related = [];

    const m = addBot();

    m.bubble.innerHTML = md(
      'Hello, I’m the **' + NAME + '**.\n' +
      'Ask me about our services, our work, our clients, the team or how to reach us. I can also open pages and projects for you.'
    );

    suggestions();
  }

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }

  function setOpen(v) {
    open = v;

    root.classList.toggle('is-open', v);
    panel.hidden = false;

    launch.setAttribute('aria-expanded', String(v));
    launch.setAttribute(
      'aria-label',
      v ? 'Close the Red Assistant chat' : 'Open the Red Assistant chat'
    );

    document.documentElement.classList.toggle('chat-open', v);
    tip.hidden = true;

    if (v) {
      try {
        sessionStorage.setItem('redchat-tip', '1');
      } catch {}

      setTimeout(
        () => input.focus({ preventScroll: true }),
        350
      );

      if (!log.children.length) welcome();

      toBottom(true);
    } else {
      setTimeout(() => {
        if (!open) panel.hidden = true;
      }, 450);

      launch.focus({ preventScroll: true });
    }
  }

  launch.addEventListener('click', () => setOpen(!open));

  $('#chat-close').addEventListener('click', () => setOpen(false));

  $('#chat-reset').addEventListener('click', () => {
    skip = true;
    setBusy(false);
    welcome();
    input.focus({ preventScroll: true });
  });

  tip.querySelector('button').addEventListener('click', () => {
    tip.hidden = true;

    try {
      sessionStorage.setItem('redchat-tip', '1');
    } catch {}
  });

  tip.querySelector('span').addEventListener('click', () => setOpen(true));

  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      setOpen(false);
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    if (busy) {
      skip = true;
      return;
    }

    ask(input.value);
  });

  input.addEventListener('input', () => {
    autosize();

    if (!busy) {
      send.disabled = !input.value.trim();
    }
  });

  input.addEventListener('keydown', e => {
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      !e.isComposing
    ) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-chat-open]');

    if (t) {
      e.preventDefault();
      setOpen(true);
    }
  });

  window.RedChat = {
    open: () => setOpen(true),
    close: () => setOpen(false),
    ask: q => {
      setOpen(true);
      setTimeout(() => ask(q), 400);
    },
    reply
  };

  let seen = false;

  try {
    seen = sessionStorage.getItem('redchat-tip') === '1';
  } catch {}

  if (!seen) {
    setTimeout(() => {
      if (!open) {
        tip.hidden = false;

        setTimeout(() => {
          tip.hidden = true;
        }, 9000);
      }
    }, 4500);
  }
})();