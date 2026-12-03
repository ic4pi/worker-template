/* SemantiQ — interactions */
(() => {
  'use strict';
  // Where "Send request" goes. Set FORM_ENDPOINT (Formspree, Basin, your API) to post JSON; otherwise it opens an email.
  const CONTACT_EMAIL = 'hello@semantiq.example';
  const FORM_ENDPOINT = document.getElementById('contact-form')?.dataset.endpoint || '';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const COLORS = { ion: css('--ion'), plasma: css('--plasma'), flux: css('--flux') };
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Hero lattice: a 3D topic graph ---------- */
  (function lattice() {
    const cv = $('#lattice'); if (!cv) return;
    const ctx = cv.getContext('2d');
    const terms = ['search intent','topical authority','schema','entities','AI answers','core web vitals','near me','pricing','vs','how it works','reviews','conversion','internal links','best for'];
    const palette = [COLORS.ion, COLORS.plasma, COLORS.flux];
    let mobileL = false, W, H, DPR, R, cx, cy, nodes = [], t0 = performance.now(), running = true, visible = true;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, active: false };

    function build() {
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const mobile = W < 860; mobileL = mobile;
      R = Math.min(W * (mobile ? .55 : .3), H * .42);
      cx = mobile ? W * .62 : W * .74; cy = mobile ? H * .22 : H * .5;
      const N = mobile ? 46 : 84; nodes = [];
      for (let i = 0; i < N; i++) {
        // fibonacci sphere with jitter so clusters feel organic
        const k = i + .5, phi = Math.acos(1 - 2 * k / N), th = Math.PI * (1 + Math.sqrt(5)) * k;
        const r = .7 + Math.random() * .35;
        nodes.push({
          x: Math.cos(th) * Math.sin(phi) * r, y: Math.sin(th) * Math.sin(phi) * r, z: Math.cos(phi) * r,
          c: palette[i % 3], s: 1 + Math.random() * 1.8,
          label: i % 6 === 0 ? terms[(i / 6) % terms.length | 0] : null, d: Math.random()
        });
      }
    }
    const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

    function frame(now) {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
      const ry = (reduced ? .6 : t * .12) + mouse.x * .6, rx = -.25 + mouse.y * .4;
      const cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx);
      const P = nodes.map(n => {
        const grow = reduced ? 1 : ease((t - n.d * .5) / 1.6);
        let x = n.x * cY - n.z * sY, z = n.x * sY + n.z * cY, y = n.y * cX - z * sX; z = n.y * sX + z * cX;
        const f = 2.6 / (2.6 - z);
        return { sx: cx + x * R * f * grow, sy: cy + y * R * f * grow, z, f, n, a: grow };
      });
      // links
      ctx.lineWidth = 1;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j], dx = a.n.x - b.n.x, dy = a.n.y - b.n.y, dz = a.n.z - b.n.z, d = dx*dx + dy*dy + dz*dz;
        if (d < .22) {
          const alpha = (1 - d / .22) * (mobileL ? .25 : .45) * ((a.z + b.z) / 4 + .6) * Math.min(a.a, b.a);
          const g = ctx.createLinearGradient(a.sx, a.sy, b.sx, b.sy);
          g.addColorStop(0, a.n.c); g.addColorStop(1, b.n.c);
          ctx.strokeStyle = g; ctx.globalAlpha = Math.max(alpha, 0);
          ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
        }
      }
      // nodes back-to-front
      P.sort((a, b) => a.z - b.z);
      ctx.font = '500 12px "Instrument Sans", sans-serif';
      for (const p of P) {
        const depth = (p.z + 1) / 2, r = p.n.s * p.f * (p.n.label ? 1.9 : 1);
        ctx.globalAlpha = (.25 + depth * .75) * p.a * (mobileL ? .6 : 1);
        ctx.shadowBlur = 14 * depth; ctx.shadowColor = p.n.c; ctx.fillStyle = p.n.c;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 6.283); ctx.fill();
        ctx.shadowBlur = 0;
        if (p.n.label && p.z > .1 && !mobileL && p.sx > W * .6) {
          ctx.globalAlpha = Math.min(1, (p.z - .1) * 2.5) * p.a * .9;
          ctx.fillStyle = '#E8ECFF'; ctx.fillText(p.n.label, p.sx + r + 6, p.sy + 4);
        }
      }
      ctx.globalAlpha = 1;
      if (running && visible && !reduced) requestAnimationFrame(frame);
    }
    build(); requestAnimationFrame(frame);
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) requestAnimationFrame(frame); }, 150); });
    addEventListener('pointermove', e => { mouse.tx = (e.clientX / innerWidth - .5); mouse.ty = (e.clientY / innerHeight - .5); }, { passive: true });
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduced) requestAnimationFrame(frame); }).observe(cv);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && visible && !reduced) requestAnimationFrame(frame); });
  })();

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

  /* ---------- Stack builder ---------- */
  const STACKS = {
    'build,rank,grow': ['Full stack', 'One team builds the site, ranks it and markets it, all from the same topic map.', '10–14 weeks to launch, then monthly growth', 'Topic map, analytics, roadmap'],
    'build,rank': ['Build + Rank', 'A new site architected around your topic map, with SEO running from day one.', '8–12 weeks to launch', 'Topic map, site architecture'],
    'build,grow': ['Build + Grow', 'A conversion-focused site with campaigns ready to send traffic at launch.', '8–12 weeks to launch', 'Analytics, landing pages'],
    'rank,grow': ['Rank + Grow', 'SEO and marketing on your current site, sharing one keyword and audience plan.', 'Audit in 2 weeks, then monthly', 'Keyword map, analytics'],
    'build': ['Build', 'A fast, search-ready website handed over with a CMS your team can run.', '6–10 weeks to launch', 'Design system, CMS'],
    'rank': ['Rank', 'Semantic SEO on your current site: topic map, technical fixes and content briefs.', 'Audit in 2 weeks, then monthly', 'Topic map, schema'],
    'grow': ['Grow', 'Paid, social and email campaigns with testing and clear attribution.', 'Campaigns live in 3–4 weeks', 'Analytics, audiences'],
    '': ['No modules selected', 'Switch on at least one module to build your stack.', '—', '—']
  };
  const bays = $$('.bay[data-module]');
  function selected() { return bays.filter(b => $('input', b).checked).map(b => b.dataset.module); }
  function renderStack() {
    const sel = selected(), [name, desc, time, shared] = STACKS[sel.join(',')];
    bays.forEach(b => b.classList.toggle('is-on', $('input', b).checked));
    $('#stack-name').textContent = name; $('#stack-desc').textContent = desc;
    $('#stack-time').textContent = time; $('#stack-shared').textContent = shared;
    ['build', 'rank', 'grow'].forEach(m => {
      const on = sel.includes(m);
      $(`.wire[data-w=${m}]`).classList.toggle('on', on); $(`circle[data-n=${m}]`).classList.toggle('on', on);
    });
    $('.console__bus .core').classList.toggle('off', !sel.length);
    const cta = $('#stack-cta'); cta.setAttribute('aria-disabled', !sel.length); cta.style.opacity = sel.length ? 1 : .45;
  }
  bays.forEach(b => {
    $('input', b).addEventListener('change', renderStack);
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });
  $('#stack-cta').addEventListener('click', e => {
    const sel = selected(); if (!sel.length) { e.preventDefault(); return; }
    $$('#contact-form input[name=modules]').forEach(i => i.checked = sel.includes(i.value));
  });
  renderStack();

  /* ---------- Module drawer ---------- */
  const DETAIL = {
    build: { c: COLORS.ion, lede: 'Websites engineered for speed, search and the way your brand should feel.',
      cols: [['Deliverables', ['Brand-matched design system', 'Responsive templates for every page type', 'Motion, 3D and interactive moments where they help', 'Headless CMS or static build', 'Accessibility to WCAG 2.2 AA']],
             ['Built in from day one', ['Core Web Vitals passing at launch', 'Schema on every template', 'Clean URL and internal-link architecture', 'Analytics and conversion tracking']]] },
    rank: { c: COLORS.plasma, lede: 'SEO that teaches search engines and AI answer engines what you are an authority on.',
      cols: [['Deliverables', ['Topic and entity map of your market', 'Technical audit and fixes', 'Structured data across the site', 'Content briefs and on-page optimization', 'Monthly rankings and visibility report']],
             ['Answer-engine readiness', ['Question-led content for AI overviews and chat answers', 'Entity consistency across your web presence', 'Authority-building internal links']]] },
    grow: { c: COLORS.flux, lede: 'Marketing that sends the right people to the right pages, then improves what converts.',
      cols: [['Deliverables', ['Paid search and paid social campaigns', 'Landing pages and A/B tests', 'Email and lifecycle automation', 'Audience and creative strategy']],
             ['Measurement', ['Attribution across channels', 'Monthly performance review', 'Budget recommendations tied to revenue']]] }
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
    const inStack = $(`.bay[data-module=${m}] input`).checked;
    $('[data-add]', drawer).textContent = inStack ? 'In your stack' : 'Add to my stack';
    drawer.showModal();
  }
  $$('[data-detail]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.detail)));
  $('.drawer__close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
  $('[data-add]', drawer).addEventListener('click', e => {
    const inp = $(`.bay[data-module=${drawerMod}] input`); inp.checked = true; renderStack();
    e.target.textContent = 'In your stack'; setTimeout(() => drawer.close(), 350);
  });

  /* ---------- Command palette ---------- */
  const pal = $('#palette'), pin = $('.palette__input', pal), plist = $('.palette__list', pal);
  const ITEMS = [
    ['Modules', 'Section', () => go('#modules')], ['Build module', 'Details', () => openDrawer('build')],
    ['Rank module', 'Details', () => openDrawer('rank')], ['Grow module', 'Details', () => openDrawer('grow')],
    ['Process', 'Section', () => go('#process')], ['Map a topic', 'Tool', () => { go('#intent'); setTimeout(() => $('#topic').focus(), 500); }],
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
    let t = raw.trim().replace(/\s+/g, ' ').toLowerCase() || 'your product';
    if (t.length > 22) t = t.slice(0, 21) + '…';
    const groups = [
      { name: 'Learn', c: COLORS.ion, a: -90, leaves: [`what is ${t}`, `how ${t} works`, `${t} benefits`, `${t} guide`] },
      { name: 'Compare', c: COLORS.plasma, a: 30, leaves: [`best ${t}`, `${t} alternatives`, `${t} reviews`, `types of ${t}`] },
      { name: 'Buy', c: COLORS.flux, a: 150, leaves: [`${t} cost`, `${t} near me`, `buy ${t}`, `${t} quote`] }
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
      node(0, 0, 12, '#E8ECFF', t, 'pillar');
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
      node(24, 30, 10, '#E8ECFF', null, 'pillar');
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
    $('#intent-cap').textContent = `Topic map for ${t}: ` + groups.map(g => `${g.name}: ${g.leaves.join(', ')}`).join('. ');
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
