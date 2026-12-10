/* Clicktator — interactions */
(() => {
  'use strict';
  // Where "Send request" goes. Set FORM_ENDPOINT (Formspree, Basin, your API) to post JSON; otherwise it opens an email.
  const CONTACT_EMAIL = 'hello@obeytheclick.com';
  const FORM_ENDPOINT = document.getElementById('contact-form')?.dataset.endpoint || '';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const COLORS = { cyan: css('--cyan'), amber: css('--amber'), pink: css('--pink'), ice: css('--ice') };
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Hero haze: fog that catches laser beams ---------- */
  (function haze() {
    const cv = $('#haze'); if (!cv) return;
    const ctx = cv.getContext('2d');
    const fog = document.createElement('canvas'), fx = fog.getContext('2d');
    const lit = document.createElement('canvas'), lx = lit.getContext('2d');
    const spr = document.createElement('canvas'); spr.width = spr.height = 128;
    { const g = spr.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
    const S = .5; let W, H, w, h, puffs = [], visible = true, running = true, last = performance.now(), T = 0;
    const mouse = { x: .5, tx: .5 };
    // origin x,y (fraction of hero), aim angle, sweep, speed, rgb
    const BEAMS = [
      { x: .06, y: -.08, a: 1.05, sw: .18, sp: .07, c: '235,242,255' },
      { x: .94, y: -.08, a: 2.05, sw: .2, sp: .055, c: '255,255,255' }
    ];
    function build() {
      W = cv.clientWidth; H = cv.clientHeight;
      const D = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = W * D; cv.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0);
      w = fog.width = lit.width = Math.ceil(W * S); h = fog.height = lit.height = Math.ceil(H * S);
      // clumpy haze: denser near the floor, with gaps so beams break up
      puffs = Array.from({ length: W < 860 ? 22 : 34 }, () => {
        const low = Math.random();
        return { x: Math.random() * w, y: h * (.15 + Math.pow(low, .6) * .95), r: (.12 + Math.random() * .3) * Math.max(w, h) * .5,
          v: (.2 + Math.random() * .6) * (Math.random() < .5 ? -1 : 1), a: .22 + Math.pow(Math.random(), 1.5) * .6, ph: Math.random() * 6.28 };
      });
    }
    function beam(b, t) {
      const ox = b.x * w, oy = b.y * h, len = Math.hypot(w, h) * 1.3;
      const ang = b.a + Math.sin(t * b.sp + b.x * 3) * b.sw + (mouse.x - .5) * .08, spread = .014;
      const g = lx.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
      g.addColorStop(0, `rgba(${b.c},.55)`); g.addColorStop(.6, `rgba(${b.c},.22)`); g.addColorStop(1, `rgba(${b.c},0)`);
      lx.fillStyle = g; lx.beginPath(); lx.moveTo(ox, oy);
      lx.lineTo(ox + Math.cos(ang - spread) * len, oy + Math.sin(ang - spread) * len);
      lx.lineTo(ox + Math.cos(ang + spread) * len, oy + Math.sin(ang + spread) * len); lx.fill();
    }
    function frame(now) {
      const dt = Math.min((now - last) / 1000, .05); last = now; T += reduced ? 0 : dt;
      mouse.x += (mouse.tx - mouse.x) * .04;
      fx.clearRect(0, 0, w, h);
      for (const p of puffs) {
        p.x += p.v * dt * 7; if (p.x < -p.r) p.x = w + p.r; if (p.x > w + p.r) p.x = -p.r;
        fx.globalAlpha = p.a * (.55 + .45 * Math.sin(T * .4 + p.ph));
        fx.drawImage(spr, p.x - p.r, p.y - p.r * .6, p.r * 2, p.r * 1.2);
      }
      fx.globalAlpha = 1;
      lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, w, h);
      lx.globalCompositeOperation = 'lighter'; BEAMS.forEach(b => beam(b, T));
      lx.globalCompositeOperation = 'destination-in'; lx.drawImage(fog, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = .1; ctx.drawImage(fog, 0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; ctx.globalAlpha = .7; ctx.drawImage(lit, 0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      if (running && visible && !reduced) requestAnimationFrame(frame);
    }
    build(); requestAnimationFrame(frame);
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) requestAnimationFrame(frame); }, 150); });
    addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth; }, { passive: true });
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduced) { last = performance.now(); requestAnimationFrame(frame); } }).observe(cv);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && visible && !reduced) { last = performance.now(); requestAnimationFrame(frame); } });
  })();
  $$('.sign__word span').forEach((s, i) => s.style.setProperty('--i', i));

  /* ---------- Nav: scroll spy, sliding glow, progress, mobile sheet ---------- */
  const nav = $('#nav'), glow = $('.nav__glow'), links = $$('.nav__links a');
  function moveGlow(a) {
    if (!a) { glow.style.opacity = 0; return; }
    glow.style.left = a.offsetLeft + 'px'; glow.style.width = a.offsetWidth + 'px'; glow.style.opacity = 1;
  }
  const sections = links.map(a => document.getElementById(a.dataset.spy));
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 20);
    nav.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    let current = null;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) current = links[i]; });
    if ($('#contact').getBoundingClientRect().top < innerHeight * .4) current = null;
    links.forEach(a => a.classList.toggle('is-active', a === current));
    moveGlow(current);
    beam();
  }
  links.forEach(a => {
    a.addEventListener('mouseenter', () => moveGlow(a));
    a.addEventListener('mouseleave', () => moveGlow($('.nav__links a.is-active')));
  });
  const burger = $('.nav__burger'), sheet = $('#sheet');
  function setSheet(open) {
    burger.setAttribute('aria-expanded', open); sheet.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => setSheet(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', sheet).forEach(a => a.addEventListener('click', () => setSheet(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) setSheet(false); });

  /* ---------- Process beam ---------- */
  const track = $('.track'), steps = $$('.track li');
  function beam() {
    if (!track) return;
    const r = track.getBoundingClientRect();
    const p = reduced ? 1 : Math.min(Math.max((innerHeight * .75 - r.top) / (r.height + innerHeight * .2), 0), 1);
    track.style.setProperty('--beam', p.toFixed(3));
    steps.forEach((li, i) => li.classList.toggle('lit', p >= i / steps.length + .02 || reduced));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- VU meters on the CRT ---------- */
  let vuOn = [];
  (function meters() {
    const chans = $$('.vu__ch'), crt = $('.crt'); let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(crt);
    const tick = () => chans.forEach(c => {
      const on = vuOn.includes(c.dataset.ch);
      c.querySelector('span').style.setProperty('--lvl', on ? (reduced ? .7 : .45 + Math.random() * .5).toFixed(2) : 0);
    });
    tick(); if (!reduced) setInterval(() => { if (seen && !document.hidden) tick(); }, 140);
  })();

  /* ---------- Stack builder ---------- */
  const STACKS = {
    'build,rank,grow': ['Build + Rank + Grow', 'One crew builds the site, ranks it and markets it from the same playbook.', '10–14 weeks to launch', 'Search map, analytics, plan'],
    'build,rank': ['Build + Rank', 'A new site built around how people search, with SEO running from day one.', '8–12 weeks to launch', 'Search map, site structure'],
    'build,grow': ['Build + Grow', 'A conversion-focused site with campaigns ready to send traffic at launch.', '8–12 weeks to launch', 'Analytics, landing pages'],
    'rank,grow': ['Rank + Grow', 'SEO and marketing on the site you already have, working one plan.', 'Audit in 2 weeks, then monthly', 'Search map, analytics'],
    'build': ['Build', 'A fast, search-ready website handed over with a CMS your team can run.', '6–10 weeks to launch', 'Design system, CMS'],
    'rank': ['Rank', 'SEO on the site you already have: search map, technical fixes and content.', 'Audit in 2 weeks, then monthly', 'Search map, schema'],
    'grow': ['Grow', 'Paid, social and email campaigns with testing and clear attribution.', 'Campaigns live in 3–4 weeks', 'Analytics, audiences'],
    '': ['Power is off', 'Flip on at least one department to start your regime.', '—', '—']
  };
  const bays = $$('.unit[data-module]');
  function selected() { return bays.filter(b => $('input', b).checked).map(b => b.dataset.module); }
  function stackFor(sel) {
    const base = sel.filter(m => m !== 'guard'), guard = sel.includes('guard');
    if (!guard) return STACKS[base.join(',')];
    if (!base.length) return ['Guard', 'A security team for the site you already have: audit, hardening, monitoring and backups.', 'Locked down in 1 week, then 24/7', 'Monitoring, backups'];
    if (base.length === 3) return ['Total control', 'One crew builds the site, ranks it, markets it and guards it from the same playbook.', '10–14 weeks to launch', 'Search map, analytics, plan, security'];
    const [n, d, t, s] = STACKS[base.join(',')];
    return [n + ' + Guard', d + ' Guard keeps it locked down.', t, s + ', security'];
  }
  function renderStack() {
    const sel = selected(), [name, desc, time, shared] = stackFor(sel);
    bays.forEach(b => b.classList.toggle('is-on', $('input', b).checked));
    $('#stack-name').textContent = name; $('#stack-desc').textContent = desc;
    $('#stack-time').textContent = time; $('#stack-shared').textContent = shared;
    vuOn = sel;
    const cta = $('#stack-cta'); cta.setAttribute('aria-disabled', !sel.length); cta.style.opacity = sel.length ? 1 : .45;
  }
  bays.forEach(b => $('input', b).addEventListener('change', renderStack));
  $('#stack-cta').addEventListener('click', e => {
    const sel = selected(); if (!sel.length) { e.preventDefault(); return; }
    $$('#contact-form input[name=modules]').forEach(i => i.checked = sel.includes(i.value));
  });
  renderStack();

  /* ---------- Module drawer ---------- */
  const DETAIL = {
    build: { c: COLORS.cyan, lede: 'The palace. Websites built for speed, search and the way your brand should feel.',
      cols: [['Deliverables', ['Brand-matched design system', 'Responsive templates for every page type', 'Motion, 3D and interactive moments where they help', 'Headless CMS or static build', 'Accessibility to WCAG 2.2 AA']],
             ['Built in from day one', ['Core Web Vitals passing at launch', 'Schema on every template', 'Clean URL and internal-link architecture', 'Analytics and conversion tracking']]] },
    rank: { c: COLORS.amber, lede: 'Page one, seized. SEO that gets Google and AI answers to name you first.',
      cols: [['Deliverables', ['Search and topic map of your market', 'Technical audit and fixes', 'Structured data across the site', 'Content briefs and on-page optimization', 'Monthly rankings and visibility report']],
             ['Answer-engine readiness', ['Question-led content for AI overviews and chat answers', 'Entity consistency across your web presence', 'Authority-building internal links']]] },
    grow: { c: COLORS.pink, lede: 'The masses, recruited. Marketing that sends the right people to the right pages, then doubles down on what sells.',
      cols: [['Deliverables', ['Paid search and paid social campaigns', 'Landing pages and A/B tests', 'Email and lifecycle automation', 'Audience and creative strategy']],
             ['Measurement', ['Attribution across channels', 'Monthly performance review', 'Budget recommendations tied to revenue']]] },
    guard: { c: COLORS.ice, lede: 'The palace, secured. A security team that keeps your site, data and customers safe around the clock.',
      cols: [['Deliverables', ['Security audit and hardening', 'Firewall, SSL and DDoS shield', 'Login protection and access control', 'Malware scanning and cleanup', 'Daily off-site backups with fast restore']],
             ['Always on', ['24/7 uptime and threat monitoring', 'Patch and update management', 'Incident response if anything gets through', 'Monthly security report']]] }
  };
  const drawer = $('#drawer'); let drawerMod = null;
  function openDrawer(m) {
    const d = DETAIL[m]; drawerMod = m;
    drawer.style.setProperty('--c', d.c);
    $('#drawer-h').textContent = m[0].toUpperCase() + m.slice(1);
    $('.drawer__lede', drawer).textContent = d.lede;
    const cols = $('.drawer__cols', drawer); cols.replaceChildren();
    d.cols.forEach(([h, items]) => {
      const div = document.createElement('div'), h3 = document.createElement('h3'), ul = document.createElement('ul');
      h3.textContent = h; items.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
      div.append(h3, ul); cols.append(div);
    });
    const inStack = $(`.unit[data-module=${m}] input`).checked;
    $('[data-add]', drawer).textContent = inStack ? 'In your regime' : 'Add to my regime';
    drawer.showModal();
  }
  $$('[data-detail]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.detail)));
  $('.drawer__close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
  $('[data-add]', drawer).addEventListener('click', e => {
    const inp = $(`.unit[data-module=${drawerMod}] input`); inp.checked = true; renderStack();
    e.target.textContent = 'In your regime'; setTimeout(() => drawer.close(), 350);
  });

  /* ---------- Command palette ---------- */
  const pal = $('#palette'), pin = $('.palette__input', pal), plist = $('.palette__list', pal);
  const ITEMS = [
    ['Departments', 'Section', () => go('#departments')], ['Build', 'Department', () => openDrawer('build')],
    ['Rank', 'Department', () => openDrawer('rank')], ['Grow', 'Department', () => openDrawer('grow')], ['Guard', 'Department', () => openDrawer('guard')],
    ['How it works', 'Section', () => go('#takeover')], ['Scout a market', 'Tool', () => { go('#scout'); setTimeout(() => $('#topic').focus(), 500); }],
    ['FAQ', 'Section', () => go('#faq')], ['Start a project', 'Contact', () => { go('#contact'); setTimeout(() => $('#f-name').focus(), 500); }]
  ];
  let pIdx = 0, pRes = ITEMS;
  function go(h) { document.querySelector(h).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
  function renderPal() {
    const q = pin.value.toLowerCase().trim();
    pRes = ITEMS.filter(([n, k]) => (n + ' ' + k).toLowerCase().includes(q));
    pIdx = Math.min(pIdx, Math.max(pRes.length - 1, 0));
    plist.replaceChildren(...pRes.map(([n, k], i) => {
      const li = document.createElement('li'), s = document.createElement('small');
      li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === pIdx);
      li.textContent = n; s.textContent = k; li.append(s);
      li.addEventListener('click', () => runPal(i)); li.addEventListener('mousemove', () => { if (pIdx !== i) { pIdx = i; renderPal(); } });
      return li;
    }));
  }
  function runPal(i) { const it = pRes[i]; if (!it) return; pal.close(); it[2](); }
  function openPal() { pin.value = ''; pIdx = 0; renderPal(); pal.showModal(); pin.focus(); }
  $$('[data-open-palette]').forEach(b => b.addEventListener('click', openPal));
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.open ? pal.close() : openPal(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName) && !pal.open) { e.preventDefault(); openPal(); }
  });
  pin.addEventListener('input', () => { pIdx = 0; renderPal(); });
  pin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); pIdx = (pIdx + 1) % Math.max(pRes.length, 1); renderPal(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); pIdx = (pIdx - 1 + pRes.length) % Math.max(pRes.length, 1); renderPal(); }
    if (e.key === 'Enter') { e.preventDefault(); runPal(pIdx); }
  });
  pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });

  /* ---------- Intent map ---------- */
  const svg = $('#intent-svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  function drawMap(raw) {
    let t = raw.trim().replace(/\s+/g, ' ').toLowerCase() || 'your business';
    if (t.length > 22) t = t.slice(0, 21) + '…';
    const groups = [
      { name: 'Learn', c: COLORS.cyan, a: -90, leaves: [`what is ${t}`, `how ${t} works`, `${t} benefits`, `${t} guide`] },
      { name: 'Compare', c: COLORS.amber, a: 30, leaves: [`best ${t}`, `${t} alternatives`, `${t} reviews`, `types of ${t}`] },
      { name: 'Buy', c: COLORS.pink, a: 150, leaves: [`${t} cost`, `${t} near me`, `buy ${t}`, `${t} quote`] }
    ];
    const map = svg.parentElement; svg.replaceChildren(); map.classList.add('is-drawing');
    const gl = el('g'), gn = el('g'); svg.append(gl, gn);
    const rad = d => d * Math.PI / 180; let delay = 0;
    const node = (x, y, r, c, label, cls = '') => {
      const g = el('g', { class: 'im-node ' + cls, style: `transform-origin:${x}px ${y}px;transition-delay:${delay}ms` });
      g.append(el('circle', { cx: x, cy: y, r: r + 6, fill: c, opacity: .14 }), el('circle', { cx: x, cy: y, r, fill: c, style: `filter:drop-shadow(0 0 6px ${c})` }));
      if (label) {
        const right = x >= -2 || svg.clientWidth < 560, txt = el('text', { x: x + (right ? r + 8 : -(r + 8)), y: y + 4, 'text-anchor': cls === 'pillar' ? 'middle' : right ? 'start' : 'end' });
        if (cls === 'pillar') { txt.setAttribute('x', x); txt.setAttribute('y', y + r + 24); }
        txt.textContent = label; g.append(txt);
      }
      gn.append(g); delay += 45;
    };
    const link = (x1, y1, x2, y2, c) => {
      const len = Math.hypot(x2 - x1, y2 - y1), l = el('line', { x1, y1, x2, y2, stroke: c, class: 'im-link', 'stroke-dasharray': len, 'stroke-dashoffset': reduced ? 0 : len });
      gl.append(l);
      if (!reduced) l.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 600, delay, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' });
    };
    if (svg.clientWidth >= 560) {
      svg.setAttribute('viewBox', '-370 -255 740 510'); map.style.aspectRatio = '740/510';
      node(0, 0, 12, '#F1EDF7', t, 'pillar');
      groups.forEach(g => {
        const hx = Math.cos(rad(g.a)) * 125, hy = Math.sin(rad(g.a)) * 105;
        link(0, 0, hx, hy, g.c); node(hx, hy, 8, g.c, g.name, 'hub');
        g.leaves.forEach((lf, i) => {
          const a = g.a + (i - 1.5) * 32, lx = hx + Math.cos(rad(a)) * 92, ly = hy + Math.sin(rad(a)) * 82;
          link(hx, hy, lx, ly, g.c); node(lx, ly, 4.5, g.c, lf);
        });
      });
    } else {
      const H = 52 + groups.length * 150;
      svg.setAttribute('viewBox', `0 0 320 ${H}`); map.style.aspectRatio = `320/${H}`;
      node(24, 30, 10, '#F1EDF7', null, 'pillar');
      const pt = el('text', { x: 44, y: 36, class: 'im-pillar-t' }); pt.textContent = t; gn.lastChild.append(pt);
      let y = 80;
      groups.forEach(g => {
        link(24, 30, 24, y, g.c); link(24, y, 44, y, g.c); node(48, y, 7, g.c, g.name, 'hub');
        g.leaves.forEach((lf, i) => {
          const ly = y + 26 * (i + 1);
          link(48, y, 48, ly, g.c); link(48, ly, 72, ly, g.c); node(76, ly, 4, g.c, lf);
        });
        y += 150;
      });
    }
    $('#intent-cap').textContent = `Market map for ${t}: ` + groups.map(g => `${g.name}: ${g.leaves.join(', ')}`).join('. ');
    requestAnimationFrame(() => requestAnimationFrame(() => map.classList.remove('is-drawing')));
  }
  $('#intent-form').addEventListener('submit', e => { e.preventDefault(); drawMap($('#topic').value); });
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { drawMap($('#topic').value); o.disconnect(); } }, { threshold: .3 }).observe(svg);

  /* ---------- Contact form ---------- */
  const form = $('#contact-form'), status = $('.form__status', form);
  form.addEventListener('submit', async e => {
    e.preventDefault(); status.className = 'form__status'; status.textContent = '';
    let bad = null;
    [['#f-name', v => v.trim().length > 1, 'Enter your name.'], ['#f-email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email address.']].forEach(([s, ok, msg]) => {
      const i = $(s, form), valid = ok(i.value); i.setAttribute('aria-invalid', !valid);
      if (!valid && !bad) bad = [i, msg];
    });
    if (bad) { status.classList.add('err'); status.textContent = bad[1]; bad[0].focus(); return; }
    const fd = new FormData(form), data = Object.fromEntries(fd); data.modules = fd.getAll('modules').join(', ') || 'Not sure yet';
    const btn = $('button[type=submit]', form);
    if (FORM_ENDPOINT) {
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw 0;
        form.reset(); status.textContent = 'Request sent. We will reply within one business day.';
      } catch { status.classList.add('err'); status.textContent = `Couldn't send. Email us at ${CONTACT_EMAIL}.`; }
      btn.disabled = false; btn.textContent = 'Send request';
    } else {
      const body = `Name: ${data.name}\nEmail: ${data.email}\nWebsite: ${data.website || '-'}\nModules: ${data.modules}\nNotify about new agencies: ${data.notify ? 'yes' : 'no'}\n\n${data.message || ''}`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Project request: ' + data.modules)}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app is opening with the request filled in.';
    }
  });
})();
