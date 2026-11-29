(() => {
  // Відео: якщо автозапуск заблоковано або вимкнено анімації — лишається poster
  const v = document.querySelector('.hero-video');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (navigator.connection && navigator.connection.saveData);
  if (v) {
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    else { const p = v.play(); if (p) p.catch(() => {}); }
  }

  // Карусель: повільне обертання по колу, пауза при наведенні, перетягування
  const stage = document.querySelector('.car-stage');
  if (stage) {
    const items = [...stage.querySelectorAll('.car-item')], N = items.length;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let off = 0, speed = 0, hover = false, drag = false, lastX = 0, step = 200, raf = 0, last = 0;
    const measure = () => { step = items[0].offsetWidth * .72; };
    const render = () => {
      items.forEach((el, i) => {
        let p = (((i - off) % N) + N) % N;
        if (p > N / 2) p -= N;
        const a = Math.abs(p), o = Math.max(0, 1 - Math.pow(a / (N / 2), 1.2));
        el.style.transform = `translate(${p * step}px,-50%) scale(${1 - .13 * a})`;
        el.style.opacity = o;
        el.style.zIndex = 100 - Math.round(a * 10);
        el.style.pointerEvents = o < .05 ? 'none' : '';
      });
    };
    const tick = t => {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      const target = (hover || drag || reduce) ? 0 : .25; // елементів за секунду
      speed += (target - speed) * Math.min(1, dt * 6);
      off += speed * dt;
      render();
      raf = requestAnimationFrame(tick);
    };
    items.forEach(el => {
      el.addEventListener('pointerenter', () => { hover = true; });
      el.addEventListener('pointerleave', () => { hover = false; });
    });
    stage.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; stage.style.cursor = 'grabbing'; });
    addEventListener('pointermove', e => { if (drag) { off -= (e.clientX - lastX) / step; lastX = e.clientX; } });
    addEventListener('pointerup', () => { drag = false; stage.style.cursor = ''; });
    addEventListener('pointercancel', () => { drag = false; stage.style.cursor = ''; });
    addEventListener('resize', () => { measure(); render(); });
    measure(); render();
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
      else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(stage);
  }

  // Плавна поява блоків
  const targets = document.querySelectorAll('.sec h2, .lead, .car-stage, .gallery figure, .pets li, .steps-title, .step figure, .step-body, .turn-photo, .turn-text');
  targets.forEach(el => el.classList.add('rv'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  targets.forEach(el => io.observe(el));

  // Лінія прогресу між кроками (ПК)
  const st = document.querySelector('.steps');
  if (st) {
    const upd = () => {
      const r = st.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
      st.style.setProperty('--p', (p * 100) + '%');
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  // Збільшення фото галереї
  const imgs = [...document.querySelectorAll('.gallery img')];
  if (imgs.length) {
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = '<img alt=""><button type="button" aria-label="Закрити">✕</button>';
    document.body.appendChild(lb);
    const big = lb.querySelector('img');
    const close = () => { lb.classList.remove('open'); document.documentElement.style.overflow = ''; };
    const open = im => {
      big.src = im.dataset.full || im.src; big.alt = im.alt;
      lb.classList.add('open'); document.documentElement.style.overflow = 'hidden';
    };
    imgs.forEach(im => {
      im.addEventListener('click', () => open(im));
      im.addEventListener('keydown', e => { if (e.key === 'Enter') open(im); });
    });
    lb.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
})();
