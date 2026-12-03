/* Monty Web Designs — shared interactions (no dependencies) */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- sticky header: shrink + blur on scroll ---------- */
  const header = $('.site-header');
  const mobileCta = $('.mobile-cta');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 24);
    mobileCta && mobileCta.classList.toggle('is-visible', y > 480);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------- full-screen mobile menu ---------- */
  const toggle = $('.menu-toggle');
  const menu = $('#mobile-menu');
  if (toggle && menu) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      menu.inert = !open;
      document.body.classList.toggle('menu-open', open);
      if (open) setTimeout(() => $('a', menu)?.focus(), 250);
    };
    menu.inert = true;
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* ---------- hero headline: split into words ---------- */
  $$('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => {
      const red = el.dataset.red && el.dataset.red.split(',').includes(String(i));
      return `<span class="word" aria-hidden="true"><span style="--i:${i}"${red ? ' class="text-red"' : ''}>${w}</span></span>`;
    }).join(' ');
  });

  /* ---------- scroll reveals ---------- */
  const revealEls = $$('[data-reveal], .timeline');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }
  // auto-stagger children with [data-stagger]
  $$('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', '');
      child.style.setProperty('--d', `${i * 80}ms`);
    });
  });
  // re-observe stagger children added above
  if (!reduce && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io2.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    $$('[data-stagger] > *').forEach((el) => io2.observe(el));
  } else {
    $$('[data-stagger] > *').forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- magnetic buttons ---------- */
  if (finePointer && !reduce) {
    $$('.btn--magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.32;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- animated counters ---------- */
  const counters = $$('[data-count]');
  const runCounter = (el) => {
    const end = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = end; return; }
    const dur = 1400; const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  } else counters.forEach(runCounter);

  /* ---------- before / after slider ---------- */
  $$('.ba').forEach((ba) => {
    const range = $('input[type=range]', ba);
    const set = (v) => { ba.style.setProperty('--pos', `${v}%`); range.setAttribute('aria-valuetext', `${Math.round(v)}% showing the new website`); };
    range.addEventListener('input', () => set(range.value));
    set(range.value);
    // gentle "hint" sweep the first time it scrolls into view
    if (!reduce && 'IntersectionObserver' in window) {
      const bio = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        bio.disconnect();
        const frames = [50, 30, 70, 50]; let i = 0;
        const step = () => {
          if (i >= frames.length - 1) return;
          const from = frames[i], to = frames[i + 1], t0 = performance.now();
          const anim = (t) => {
            const p = Math.min(1, (t - t0) / 650); const e = 0.5 - Math.cos(Math.PI * p) / 2;
            const v = from + (to - from) * e; range.value = v; set(v);
            if (p < 1) requestAnimationFrame(anim); else { i++; step(); }
          };
          requestAnimationFrame(anim);
        };
        setTimeout(step, 300);
      }, { threshold: 0.6 });
      bio.observe(ba);
    }
  });

  /* ---------- carousel (testimonials) ---------- */
  $$('[data-carousel]').forEach((root) => {
    const track = $('.carousel-track', root);
    const slides = [...track.children];
    const prev = $('[data-prev]', root);
    const next = $('[data-next]', root);
    const dotsWrap = $('.dots', root);
    const go = (i) => slides[Math.max(0, Math.min(slides.length - 1, i))].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
    const current = () => {
      const left = track.scrollLeft; let best = 0, d = Infinity;
      slides.forEach((s, i) => { const dd = Math.abs(s.offsetLeft - track.offsetLeft - left); if (dd < d) { d = dd; best = i; } });
      return best;
    };
    if (dotsWrap) {
      slides.forEach((_, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', `Go to review ${i + 1}`);
        b.addEventListener('click', () => go(i));
        dotsWrap.appendChild(b);
      });
    }
    const update = () => {
      const c = current();
      const maxScroll = track.scrollWidth - track.clientWidth - 4;
      if (prev) prev.disabled = track.scrollLeft <= 4;
      if (next) next.disabled = track.scrollLeft >= maxScroll;
      dotsWrap && [...dotsWrap.children].forEach((d, i) => d.setAttribute('aria-current', String(i === c)));
    };
    prev && prev.addEventListener('click', () => go(current() - 1));
    next && next.addEventListener('click', () => go(current() + 1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- "Your website in 30 seconds" reel ---------- */
  $$('[data-reel]').forEach((frame) => {
    const imgs = $$('.reel img', frame);
    const bar = $('.reel-progress i', frame);
    const label = $('[data-reel-label]', frame);
    const playBtn = $('.play-btn', frame);
    const pauseBtn = $('.reel-pause', frame);
    const total = 30000; const per = total / imgs.length;
    let start = 0, elapsed = 0, raf = 0, playing = false;
    const show = (i) => {
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
      if (label) label.textContent = imgs[i].dataset.caption || '';
    };
    const loop = (t) => {
      elapsed = t - start;
      const p = Math.min(1, elapsed / total);
      bar.style.width = `${p * 100}%`;
      show(Math.min(imgs.length - 1, Math.floor(elapsed / per)));
      if (p < 1) raf = requestAnimationFrame(loop); else stop(true);
    };
    const play = () => {
      imgs.forEach((im) => { if (im.dataset.src) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
      playing = true; frame.classList.add('is-playing');
      start = performance.now() - elapsed; raf = requestAnimationFrame(loop);
      pauseBtn && pauseBtn.focus({ preventScroll: true });
    };
    const stop = (ended) => {
      playing = false; cancelAnimationFrame(raf); frame.classList.remove('is-playing');
      if (ended) { elapsed = 0; bar.style.width = '0'; }
      playBtn.focus({ preventScroll: true });
    };
    playBtn.addEventListener('click', play);
    pauseBtn && pauseBtn.addEventListener('click', () => stop(false));
  });

  /* ---------- tilt on work cards ---------- */
  if (finePointer && !reduce) {
    $$('.work-card').forEach((card) => {
      const inner = $('.work-card-inner', card);
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        inner.style.transform = `rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { inner.style.transform = ''; });
    });
  }

  /* ---------- project preview dialog ---------- */
  const dialog = $('#project-dialog');
  if (dialog) {
    const img = $('img', dialog); const title = $('h3', dialog); const meta = $('p', dialog);
    $$('[data-preview]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        if (trigger.getAttribute('href') && trigger.getAttribute('href') !== '#') return; // real live URL: follow it
        e.preventDefault();
        img.src = trigger.dataset.preview; img.alt = `Screenshot of the ${trigger.dataset.name} website`;
        title.textContent = trigger.dataset.name; meta.textContent = trigger.dataset.meta || '';
        dialog.showModal();
      });
    });
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- portfolio filters ---------- */
  const filterBar = $('[data-filters]');
  if (filterBar) {
    const cards = $$('[data-cat]');
    const chips = $$('.chip', filterBar);
    chips.forEach((chip) => {
      const f = chip.dataset.filter;
      const n = f === 'all' ? cards.length : cards.filter((c) => c.dataset.cat.split(' ').includes(f)).length;
      const count = $('.count', chip); if (count) count.textContent = n;
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        cards.forEach((card) => {
          const match = f === 'all' || card.dataset.cat.split(' ').includes(f);
          if (match) {
            card.hidden = false;
            requestAnimationFrame(() => card.classList.remove('is-hiding'));
          } else if (!card.hidden) {
            card.classList.add('is-hiding');
            setTimeout(() => { if (card.classList.contains('is-hiding')) card.hidden = true; }, reduce ? 0 : 380);
          }
        });
        const status = $('[data-filter-status]');
        if (status) status.textContent = `Showing ${n} project${n === 1 ? '' : 's'}`;
      });
    });
  }

  /* ---------- page-transition fallback (no View Transitions API) ---------- */
  if (!reduce && !('onpagereveal' in window)) {
    const curtain = document.createElement('div');
    curtain.className = 'page-curtain'; curtain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(curtain);
    $$('a[href$=".html"], a[href^="index.html"], a[href^="portfolio.html"], a[href^="request.html"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        const url = new URL(a.href, location.href);
        if (url.pathname === location.pathname) return;
        e.preventDefault();
        curtain.classList.add('is-leaving');
        setTimeout(() => { location.href = a.href; }, 340);
      });
    });
    window.addEventListener('pageshow', () => curtain.classList.remove('is-leaving'));
  }

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = '2026'; });
})();
