(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header, back-to-top
  const header = $('#nav'), topBtn = $('#top');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    topBtn.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  // Mobile menu
  const burger = $('#burger'), links = $('#links');
  const setMenu = open => {
    links.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  // Scroll reveal with stagger
  $$('.grid, .hl, .stats').forEach(g => $$('.reveal, .card', g).forEach((el, i) => {
    el.classList.add('reveal'); el.style.setProperty('--d', i * 0.09 + 's');
  }));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.dataset.count !== undefined) count(e.target); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  $$('.reveal, .timeline').forEach(el => io.observe(el));

  // Animated counters (values come from the resume only)
  function count(el) { /* placeholder for non-counter elements */ }
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count;
    if (reduce) { el.textContent = end; } else {
      const t0 = performance.now();
      const step = t => { const p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    cio.unobserve(el);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // Active nav indicator
  const secs = $$('main section[id]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => spy.observe(s));

  // Typing animation
  const roles = ['IT Support', 'Junior Web Developer', 'Computer & Network Troubleshooting', 'React + Firebase + Supabase'];
  const out = $('#typed');
  if (reduce) out.textContent = roles[0] + ' | ' + roles[1];
  else {
    let r = 0, c = 0, del = false;
    (function tick() {
      const w = roles[r];
      out.textContent = w.slice(0, c);
      if (!del && c === w.length) { del = true; return setTimeout(tick, 1600); }
      if (del && c === 0) { del = false; r = (r + 1) % roles.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 70);
    })();
  }

  // Parallax orbs
  if (!reduce) {
    const o1 = $('.o1'), o2 = $('.o2');
    addEventListener('scroll', () => {
      o1.style.transform = `translateY(${scrollY * 0.15}px)`;
      o2.style.transform = `translateY(${-scrollY * 0.1}px)`;
    }, { passive: true });
  }

  // Particle network background
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let W, H, pts = [];
  const size = () => {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    pts = Array.from({ length: Math.min(60, Math.floor(W / 22)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      ctx.fillStyle = 'rgba(34,211,238,.55)'; ctx.fillRect(p.x, p.y, 1.6, 1.6);
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) { ctx.strokeStyle = `rgba(47,123,255,${.16 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
    });
    if (!reduce && !document.hidden) requestAnimationFrame(draw);
  };
  size(); draw();
  addEventListener('resize', () => { size(); if (reduce) draw(); });
  document.addEventListener('visibilitychange', () => !document.hidden && !reduce && draw());

  $('#year').textContent = new Date().getFullYear();
})();
