/* Homepage "Describe your website" brief builder: accordion, live preview, send/copy */
(() => {
  const form = document.getElementById('brief-form');
  if (!form) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = 'montywebdesigns@outlook.com';
  const bp = $('[data-bp]');
  const touched = new Set();

  /* ---------- accordion: one open at a time ---------- */
  const accs = $$('.acc', form);
  const setOpen = (acc, open) => {
    acc.classList.toggle('is-open', open);
    $('.acc-head', acc).setAttribute('aria-expanded', String(open));
    $('.acc-body', acc).inert = !open;
  };
  accs.forEach((acc) => {
    setOpen(acc, acc.classList.contains('is-open'));
    $('.acc-head', acc).addEventListener('click', () => {
      const willOpen = !acc.classList.contains('is-open');
      accs.forEach((a) => setOpen(a, a === acc && willOpen));
    });
  });
  // after picking a single-choice option, glide to the next row
  const advance = (acc) => {
    const i = accs.indexOf(acc);
    setTimeout(() => {
      // the visitor already opened another row themselves: leave it alone
      if (accs.some((a) => a !== acc && a.classList.contains('is-open'))) return;
      setOpen(acc, false);
      const next = accs[i + 1];
      if (next && !next.classList.contains('is-set')) setOpen(next, true);
    }, reduce ? 0 : 380);
  };

  /* ---------- helpers ---------- */
  const textOn = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return L > 0.36 ? '#0E0E10' : '#FFFFFF';
  };
  const setValue = (key, text, set = true) => {
    const el = form.querySelector(`[data-value="${key}"]`);
    if (!el || el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    el.closest('.acc').classList.toggle('is-set', set);
  };
  const flash = () => { if (reduce) return; bp.classList.remove('flash'); void bp.offsetWidth; bp.classList.add('flash'); };
  const listText = (arr) => (arr.length ? (arr.length > 2 ? `${arr.slice(0, 2).join(', ')} +${arr.length - 2}` : arr.join(', ')) : 'None yet');

  /* ---------- live preview ---------- */
  let colourName = 'Monty blue';
  let colourHex = '#3B82F6';
  const render = () => {
    const fd = new FormData(form);
    const biz = (fd.get('business') || '').trim();
    const type = fd.get('type') || '';
    const goal = form.querySelector('input[name=goal]:checked');
    const pages = fd.getAll('pages');
    const extras = fd.getAll('extras');
    const pkg = fd.get('package') || '';
    const mode = fd.get('mode') || 'Light';
    const lettering = form.querySelector('input[name=lettering]:checked');

    $('[data-bp-name]').textContent = biz || 'Your business name';
    $('[data-bp-name-small]').textContent = biz || 'Your business name';
    $('[data-bp-type]').textContent = type || 'Your business type';
    const slug = biz.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 30);
    $('[data-bp-url]').textContent = `${slug || 'yourbusiness'}.co.uk`;

    const cta = $('[data-bp-cta]');
    const ctaText = goal ? goal.dataset.cta : 'Get in touch';
    if (cta.textContent !== ctaText) { cta.textContent = ctaText; cta.classList.remove('swap'); void cta.offsetWidth; cta.classList.add('swap'); }

    bp.style.setProperty('--bp', colourHex);
    bp.style.setProperty('--bp-ink', textOn(colourHex));
    bp.classList.toggle('is-dark', mode === 'Dark');
    $('.seg', form).classList.toggle('is-dark', mode === 'Dark');
    bp.classList.remove('font-sans', 'font-serif', 'font-bold', 'font-friendly');
    bp.classList.add(`font-${lettering ? lettering.dataset.font : 'sans'}`);
    $('[data-bp-font]').textContent = lettering ? lettering.value : 'Modern sans';
    $('[data-bp-package]').textContent = pkg ? `Package: ${pkg}` : 'Package: not chosen';

    const links = $('[data-bp-links]');
    const shown = pages.filter((p) => p !== 'Home').slice(0, 3);
    const key = shown.join('|');
    if (links.dataset.key !== key) {
      links.dataset.key = key;
      links.innerHTML = shown.length ? shown.map((p) => `<span>${p}</span>`).join('') : '<em></em><em></em><em></em>';
    }
    const badges = $('[data-bp-badges]');
    const bkey = extras.join('|');
    if (badges.dataset.key !== bkey) {
      badges.dataset.key = bkey;
      badges.innerHTML = extras.slice(0, 4).map((e) => `<span>${e.replace(/&/g, '&amp;')}</span>`).join('');
    }

    setValue('type', type || 'Not chosen', !!type);
    setValue('goal', goal ? goal.value : 'Not chosen', !!goal);
    setValue('colour', colourName, touched.has('colour'));
    setValue('mode', mode, touched.has('mode'));
    setValue('lettering', lettering ? lettering.value : 'Modern sans', touched.has('lettering'));
    setValue('pages', listText(pages), pages.length > 0);
    setValue('extras', listText(extras), extras.length > 0);
    setValue('package', pkg || 'Not chosen', !!pkg);

    // % complete: things the visitor has actually filled in or picked
    const done = [
      !!(fd.get('name') || '').trim(), !!(fd.get('phone') || '').trim(), !!biz, !!type, !!goal,
      touched.has('colour'), touched.has('mode'), touched.has('lettering'), pages.length > 0, extras.length > 0, !!pkg,
      !!(fd.get('notes') || '').trim(),
    ];
    const pct = Math.round((done.filter(Boolean).length / done.length) * 100);
    $('[data-brief-bar]').style.width = `${pct}%`;
    $('[data-brief-pct]').textContent = pct;
  };

  form.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'custom_colour') {
      colourHex = t.value.toUpperCase(); colourName = `Custom ${colourHex}`; touched.add('colour');
      $$('input[name=colour]', form).forEach((r) => { r.checked = false; });
      t.closest('.sw').classList.add('is-active');
      flash();
    }
    render();
  });
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'colour') {
      colourHex = t.dataset.hex; colourName = t.value; touched.add('colour');
      $('.sw--custom', form).classList.remove('is-active');
      flash();
    }
    if (t.name === 'mode' || t.name === 'lettering') { touched.add(t.name); flash(); }
    render();
    if (t.type === 'radio' && ['type', 'goal', 'package'].includes(t.name)) advance(t.closest('.acc'));
  });
  render();

  /* ---------- brief text, send, copy ---------- */
  const brief = () => {
    const fd = new FormData(form);
    const g = (k) => (fd.getAll(k).map((v) => String(v).trim()).filter(Boolean).join(', ') || '—');
    return [
      'WEBSITE BRIEF',
      '',
      `Name: ${g('name')}`,
      `Phone: ${g('phone')}`,
      `Business: ${g('business')}`,
      `Type: ${g('type')}`,
      `Main goal: ${g('goal')}`,
      `Main colour: ${colourName} (${colourHex})`,
      `Light or dark: ${g('mode')}`,
      `Lettering: ${g('lettering')}`,
      `Pages: ${g('pages')}`,
      `Extras: ${g('extras')}`,
      `Package: ${g('package')}`,
      `Notes: ${g('notes')}`,
    ].join('\n');
  };
  const status = $('[data-brief-status]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const subject = `Website brief: ${(fd.get('business') || fd.get('name') || 'new enquiry').toString().trim()}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief())}`;
    status.textContent = 'Your email app should open with the brief ready to send.';
  });
  const copyBtn = $('[data-brief-copy]', form);
  copyBtn.addEventListener('click', async () => {
    const label = $('span', copyBtn);
    try { await navigator.clipboard.writeText(brief()); label.textContent = 'Copied!'; status.textContent = 'Brief copied.'; }
    catch (_) { label.textContent = 'Copy failed'; }
    setTimeout(() => { label.textContent = 'Copy brief'; }, 2200);
  });
})();

/* ---------- phones/tablets: pinned preview, auto-scroll to the active row ---------- */
(() => {
  const wrap = document.querySelector('.brief-preview-wrap');
  const section = document.getElementById('brief');
  if (!wrap || !section) return;
  const mq = window.matchMedia('(max-width: 999px)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // keep a CSS variable with "header + pinned preview" height so rows land just below it
  const measure = () => {
    if (!mq.matches) { root.style.removeProperty('--brief-offset'); return; }
    root.style.setProperty('--brief-offset', `${64 + wrap.offsetHeight}px`);
  };
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(wrap);
  window.addEventListener('resize', measure);
  measure();

  // only while the brief is on screen: hide the bottom CTA bar and pad scrolling
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => root.classList.toggle('in-brief', e.isIntersecting && mq.matches), { threshold: 0.05 }).observe(section);
  }

  // Full view / compact toggle
  const toggle = wrap.querySelector('[data-bp-toggle]');
  toggle.addEventListener('click', () => {
    const open = !wrap.classList.contains('is-expanded');
    wrap.classList.toggle('is-expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Compact' : 'Full view';
  });

  // when a row opens, bring it just under the pinned preview
  const form = document.getElementById('brief-form');
  const bring = (acc) => {
    if (!mq.matches) return;
    const r = acc.getBoundingClientRect();
    const offset = 64 + wrap.offsetHeight + 12;
    if (r.top < offset || r.top > window.innerHeight * 0.55) {
      window.scrollTo({ top: window.scrollY + r.top - offset, behavior: reduce ? 'auto' : 'smooth' });
    }
  };
  new MutationObserver((muts) => {
    muts.forEach((m) => {
      const acc = m.target;
      if (m.attributeName === 'class' && acc.classList.contains('is-open') && !(m.oldValue || '').includes('is-open')) {
        setTimeout(() => bring(acc), reduce ? 0 : 60);
      }
    });
  }).observe(form, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
})();
