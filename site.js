(() => {
  const loading = document.querySelector('.loading');
  if (loading) {
    let seen = false;
    try { seen = sessionStorage.getItem('kit-loading') === '1'; sessionStorage.setItem('kit-loading', '1'); } catch (e) { /* 保存できない設定でも動く */ }
    if (window.__kitCheck || seen || matchMedia('(prefers-reduced-motion: reduce)').matches) loading.remove();
  }

  const header = document.querySelector('.header');
  const fv = document.querySelector('.fv');
  const onScroll = () => header.classList.toggle('is-scrolled', !fv || window.scrollY > fv.offsetHeight - header.offsetHeight);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const btn = document.querySelector('.menu-btn');
  const drawer = document.querySelector('.drawer');
  if (btn && drawer) {
    const headerBox = () => {
      const top = header.getBoundingClientRect().top;
      const h = Math.max(header.offsetHeight, ...[...header.querySelectorAll('.logo, .header__acts, .menu-btn')].map((e) => e.getBoundingClientRect().bottom - top));
      document.documentElement.style.setProperty('--header-box', `${Math.ceil(h)}px`);
    };
    headerBox();
    window.addEventListener('resize', headerBox);
    const set = (open) => {
      if (open) headerBox();
      drawer.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      document.documentElement.classList.toggle('is-locked', open);
    };
    const subs = [...drawer.querySelectorAll('.drawer__pm')];
    const setSub = (pm, open) => {
      pm.setAttribute('aria-expanded', String(open));
      pm.closest('.drawer__has-sub')?.classList.toggle('is-sub-open', open);
      const label = pm.getAttribute('aria-label') || '';
      pm.setAttribute('aria-label', open ? label.replace(/開く$/, '閉じる') : label.replace(/閉じる$/, '開く'));
    };
    subs.forEach((pm) => pm.addEventListener('click', () => setSub(pm, pm.getAttribute('aria-expanded') !== 'true')));
    btn.addEventListener('click', () => { const open = !drawer.classList.contains('is-open'); if (!open) subs.forEach((pm) => setSub(pm, false)); set(open); });
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) { subs.forEach((pm) => setSub(pm, false)); set(false); } });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { subs.forEach((pm) => setSub(pm, false)); set(false); } });
  }

  const enHeads = [...new Set([...document.querySelectorAll('.mask')].map((m) => m.parentElement))];
  enHeads.forEach((t) => [...t.children].filter((c) => c.classList.contains('mask')).forEach((m, i) => m.style.setProperty('--m', i)));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains('rv')) {
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('rv'));
        el.style.setProperty('--rv-delay', `${sibs.indexOf(el) * 0.12}s`);
      }
      el.classList.add('is-on');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.rv, .ttl__en').forEach((el) => io.observe(el));
  enHeads.forEach((el) => io.observe(el));

  document.querySelectorAll('form[data-todo]').forEach((f) => f.addEventListener('submit', (e) => e.preventDefault()));

  const fvImgs = [...document.querySelectorAll('.fv__photo img')];
  if (fvImgs.length > 1 && !window.__kitCheck && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let cur = 0;
    const wait = document.querySelector('.loading') ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--loading-dur')) * 1000 : 0;
    setTimeout(() => setInterval(() => { fvImgs[cur].classList.remove('is-on'); cur = (cur + 1) % fvImgs.length; fvImgs[cur].classList.add('is-on'); }, 4500), wait);
  }
  const fvCity = document.querySelector('.fv__city .city');
  const bandCity = document.querySelector('.band__city .city');
  if (fvCity && bandCity) {
    const syncCity = () => {
      const bw = bandCity.querySelector('.city__set').getBoundingClientRect().width;
      const fw = fvCity.querySelector('.city__set').getBoundingClientRect().width;
      const bd = 30;
      if (bw && fw && bd) fvCity.style.animationDuration = `${(bd * fw / bw).toFixed(2)}s`;
    };
    syncCity();
    window.addEventListener('resize', syncCity);
  }
  const calm = window.__kitCheck || matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...c.textContent].forEach((t) => { const sp = document.createElement('span'); sp.className = 'ch'; sp.textContent = t; sp.style.setProperty('--d', i++); frag.appendChild(sp); });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'WBR') walk(c);
    });
    if (!calm) walk(el);
  });
  const anims = document.querySelectorAll('[data-anim]');
  if (calm) anims.forEach((el) => el.classList.add('is-in'));
  else {
    const io2 = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io2.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px' });
    anims.forEach((el) => io2.observe(el));
  }
  if (!calm) {
    const pimgs = [...document.querySelectorAll('[data-anim="img"] img')];
    const cards = [...document.querySelectorAll('.card2')];
    let ticking = false;
    const onFrame = () => {
      ticking = false;
      const vh = window.innerHeight;
      pimgs.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty('--py', `${(p * -40).toFixed(1)}px`);
      });
      cards.forEach((c, k) => {
        const next = cards[k + 1];
        if (!next) return;
        const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
        const t = Math.min(Math.max(1 - gap / c.offsetHeight, 0), 1);
        c.style.setProperty('--stack', t.toFixed(3));
      });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
    onFrame();
  }
  if (calm) document.documentElement.classList.add('is-calm');
  document.querySelectorAll('[data-split2]').forEach((el) => {
    if (calm) return;
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...c.textContent].forEach((t) => { const sp = document.createElement('span'); sp.className = 'c2'; sp.textContent = t; sp.style.setProperty('--d', i++); frag.appendChild(sp); });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== 'WBR') walk(c);
    });
    walk(el);
  });
  const about = document.querySelector('.about');
  const aImgs = about ? [...about.querySelectorAll('.about__photo img')] : [];
  if (about) {
    if (calm) about.classList.add('is-in');
    else new IntersectionObserver((es, ob) => es.forEach((en) => { if (en.isIntersecting) { about.classList.add('is-in'); ob.disconnect(); } }), { rootMargin: '0px 0px -60% 0px' }).observe(about);
  }
  const setAbout = (k) => aImgs.forEach((im, j) => im.classList.toggle('is-active', j === k));
  const pcQ = matchMedia('(min-width: 960px)');
  if (!calm && aImgs.length > 1) {
    let n = 0;
    setInterval(() => { if (!pcQ.matches) { n = (n + 1) % aImgs.length; setAbout(n); } }, 3500);
  }
  const band = document.querySelector('.band');
  if (!calm) {
    const progress = (el) => {
      const r = el.getBoundingClientRect(); const vh = window.innerHeight; const len = el.offsetHeight - vh;
      const p = len > 0 ? -r.top / len : (vh - r.top) / (vh + el.offsetHeight);
      return Math.min(Math.max(p, 0), 1);
    };
    let tk = false;
    const onScroll2 = () => {
      tk = false;
      if (about && pcQ.matches) setAbout(Math.min(aImgs.length - 1, Math.floor(progress(about) * aImgs.length)));
      if (band) band.style.setProperty('--bp', progress(band).toFixed(4));
    };
    window.addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(onScroll2); } }, { passive: true });
    window.addEventListener('resize', onScroll2);
    onScroll2();
  }
})();
