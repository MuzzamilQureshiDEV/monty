/* Request-a-website form: steps, validation, live preview, submit */
(() => {
  const form = document.getElementById('request-form');
  if (!form) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = 'montywebdesigns@outlook.com';

  const steps = $$('.form-step', form);
  const dots = $$('.step-dots li', form);
  const bar = $('.progress', form);
  const backBtn = $('[data-back]', form);
  const nextBtn = $('[data-next]', form);
  const submitBtn = $('[data-submit]', form);
  const announce = $('[data-announce]', form);
  let current = 0;

  /* ---------- package pre-selected from ?package= ---------- */
  const pkg = new URLSearchParams(location.search).get('package');
  if (pkg) {
    const radio = form.querySelector(`input[name=package][value="${pkg.charAt(0).toUpperCase() + pkg.slice(1).toLowerCase()}"]`);
    if (radio) radio.checked = true;
  }

  /* ---------- validation ---------- */
  const validateField = (input) => {
    const field = input.closest('.field');
    const v = input.value.trim();
    let ok = true;
    if (input.required && !v) ok = false;
    else if (v && input.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    else if (v && input.type === 'url') ok = /^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(v);
    else if (v && input.dataset.pattern) ok = new RegExp(input.dataset.pattern).test(v);
    field.classList.toggle('has-error', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    const msg = field.querySelector('.field-error span');
    if (msg) msg.textContent = ok ? '' : input.dataset.error;
    return ok;
  };
  const validateStep = (i) => {
    const inputs = $$('input[data-error], select[data-error]', steps[i]);
    let firstBad = null;
    inputs.forEach((inp) => { if (!validateField(inp) && !firstBad) firstBad = inp; });
    if (firstBad) { firstBad.focus(); announce.textContent = firstBad.dataset.error; }
    return !firstBad;
  };
  $$('input[data-error]', form).forEach((inp) => {
    inp.addEventListener('blur', () => { if (inp.value.trim() || inp.dataset.touched) validateField(inp); inp.dataset.touched = '1'; });
    inp.addEventListener('input', () => { if (inp.closest('.field').classList.contains('has-error')) validateField(inp); });
  });

  /* ---------- step navigation ---------- */
  const show = (i, dir = 1) => {
    steps[current].classList.remove('is-active', 'is-back');
    current = i;
    const step = steps[current];
    step.classList.toggle('is-back', dir < 0);
    step.classList.add('is-active');
    dots.forEach((d, k) => { d.classList.toggle('is-current', k === i); d.classList.toggle('is-done', k < i); });
    $('[data-step-label]', form).textContent = `Step ${i + 1} of ${steps.length}`;
    $('[data-step-name]', form).textContent = step.dataset.name;
    $('i', bar).style.width = `${((i + 1) / steps.length) * 100}%`;
    bar.setAttribute('aria-valuenow', String(i + 1));
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    const top = form.closest('.form-card').getBoundingClientRect().top + window.scrollY - 96;
    if (window.scrollY > top) window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    $('h2', step).focus({ preventScroll: true });
  };
  nextBtn.addEventListener('click', () => { if (validateStep(current)) show(current + 1, 1); });
  backBtn.addEventListener('click', () => show(current - 1, -1));
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      if (current < steps.length - 1) nextBtn.click(); else submitBtn.click();
    }
  });

  /* ---------- live preview + % complete ---------- */
  const pv = {
    name: $('[data-pv-name]'), type: $('[data-pv-type]'), town: $('[data-pv-town]'), url: $('[data-pv-url]'),
    pages: $('[data-pv-pages]'), pkg: $('[data-pv-package]'), colour: $('[data-pv-colour]'),
    hero: $('.pv-hero'), ring: $('[data-ring]'), pct: $('[data-pct]'),
  };
  const tracked = ['name', 'email', 'phone', 'business_name', 'business_type', 'location', 'package', 'colour', 'pages', 'assets', 'launch_date', 'budget', 'notes', 'heard_from'];
  let lastPages = '';
  const updatePreview = () => {
    const fd = new FormData(form);
    const biz = (fd.get('business_name') || '').trim();
    const type = fd.get('business_type') || '';
    const town = (fd.get('location') || '').trim();
    pv.name.textContent = biz || 'Your business name';
    pv.type.textContent = type ? `${type}${town ? ' · ' + town : ''}` : (town || 'Your business type');
    pv.town.textContent = town ? `Proudly serving ${town} and nearby` : 'Clear headline for your customers';
    const slug = biz.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '').slice(0, 28);
    pv.url.textContent = `${slug || 'yourbusiness'}.co.uk`;
    pv.pkg.textContent = fd.get('package') || '—';
    const colourInput = form.querySelector('input[name=colour]:checked');
    pv.colour.textContent = colourInput ? colourInput.value : '—';
    if (colourInput) pv.hero.style.background = colourInput.dataset.hex;
    const pages = fd.getAll('pages');
    const key = pages.join('|');
    if (key !== lastPages) {
      pv.pages.innerHTML = pages.length ? pages.map((p) => `<span>${p}</span>`).join('') : '<span class="empty">Pick some pages</span>';
      lastPages = key;
    }
    const filled = tracked.filter((k) => { const vals = fd.getAll(k); return vals.length && vals.some((v) => String(v).trim()); }).length;
    const pct = Math.round((filled / tracked.length) * 100);
    pv.ring.style.background = `conic-gradient(var(--accent) ${pct}%, rgba(247,245,242,.1) 0)`;
    pv.pct.textContent = `${pct}%`;
    pv.ring.setAttribute('aria-label', `${pct}% complete`);
  };
  form.addEventListener('input', updatePreview);
  form.addEventListener('change', updatePreview);
  updatePreview();

  /* ---------- brief text ---------- */
  const buildBrief = () => {
    const fd = new FormData(form);
    const g = (k) => (fd.getAll(k).filter(Boolean).join(', ') || '—');
    return [
      'NEW WEBSITE REQUEST',
      '',
      `Name: ${g('name')}`, `Email: ${g('email')}`, `Phone: ${g('phone')}`,
      '',
      `Business: ${g('business_name')}`, `Type: ${g('business_type')}`, `Location: ${g('location')}`, `Current website: ${g('current_website')}`,
      '',
      `Package: ${g('package')}`, `Main colour: ${g('colour')}`, `Pages: ${g('pages')}`, `Logo/photos: ${g('assets')}`,
      '',
      `Ideal launch: ${g('launch_date')}`, `Budget: ${g('budget')}`, `Heard about us: ${g('heard_from')}`,
      `Notes: ${g('notes')}`,
    ].join('\n');
  };

  /* ---------- submit ---------- */
  const success = $('[data-success]');
  const successMsg = $('[data-success-msg]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    for (let i = 0; i < steps.length; i++) {
      if (!validateStep(i)) { if (i !== current) show(i, -1); validateStep(i); return; }
    }
    submitBtn.classList.add('is-loading'); submitBtn.disabled = true;
    $('[data-submit-label]', submitBtn).textContent = 'Sending…';

    let sent = false;
    // Works when hosted on Netlify (Netlify Forms). Elsewhere it falls back to the visitor's email app.
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      sent = res.ok && (/netlify/i.test(res.headers.get('server') || '') || res.headers.has('x-nf-request-id'));
    } catch (_) { sent = false; }
    await new Promise((r) => setTimeout(r, reduce ? 0 : 600));

    if (!sent) {
      const fd = new FormData(form);
      const subject = `Website request: ${fd.get('business_name') || fd.get('name')}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildBrief())}`;
      successMsg.innerHTML = `Your email app should have opened with your brief ready to go. Just press send. If nothing opened, tap <b>Copy brief</b> and email it to <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
    }

    form.hidden = true;
    success.classList.add('is-active');
    success.focus({ preventScroll: true });
    const top = success.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    pv.ring.style.background = 'conic-gradient(var(--accent) 100%, transparent 0)'; pv.pct.textContent = '100%';
    confetti();
  });

  $('[data-copy]').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(buildBrief()); btn.lastChild.textContent = ' Copied!'; }
    catch (_) { btn.lastChild.textContent = ' Copy failed: email us instead'; }
    setTimeout(() => { btn.lastChild.textContent = ' Copy brief'; }, 2500);
  });

  /* ---------- confetti ---------- */
  function confetti() {
    if (reduce) return;
    const wrap = $('.confetti');
    const colours = ['#265FDB', '#0E0E10', '#E9E4DC', '#93B4F5', '#FFFFFF'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colours[i % colours.length];
      p.style.setProperty('--x', `${(Math.random() - 0.5) * 240}px`);
      p.style.setProperty('--r', `${360 + Math.random() * 720}deg`);
      p.style.setProperty('--t', `${2 + Math.random() * 1.6}s`);
      p.style.setProperty('--dl', `${Math.random() * 0.4}s`);
      if (i % 3 === 0) p.style.borderRadius = '50%';
      frag.appendChild(p);
    }
    wrap.appendChild(frag);
    setTimeout(() => { wrap.innerHTML = ''; }, 4500);
  }
})();
