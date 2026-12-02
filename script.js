(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = .18; // карток за секунду

  // Відео: якщо автозапуск заблоковано або вимкнено анімації — лишається poster
  const v = document.querySelector('.hero-video');
  const still = reduce || (navigator.connection && navigator.connection.saveData);
  if (v) {
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    else { const p = v.play(); if (p) p.catch(() => {}); }
  }

  // Каруселі: рух веде композитор браузера (Web Animations), тому він плавний навіть на дуже малій швидкості
  document.querySelectorAll('.car-stage').forEach(stage => {
    const items = [...stage.querySelectorAll('.car-item')], N = items.length;
    const reverse = stage.dataset.dir === '-1';
    const sgn = reverse ? -1 : 1;
    const D = N / SPEED * 1000;          // мс на повний оберт
    const M = N * 40;                    // кадрів-ключів на оберт
    let anims = [], rate = 0, hover = false, drag = false, vis = false, lastX = 0, step = 200, loop = 0;
    const phase = () => anims.length ? (((anims[0].currentTime % D) + D) % D) / D : 0;
    const setTime = ms => anims.forEach(a => { a.currentTime = ms; });
    const build = ph => {
      anims.forEach(a => a.cancel());
      anims = [];
      items.forEach((el, i) => {
        const tf = [], op = [], zi = [];
        for (let k = 0; k <= M; k++) {
          const off = N * k / M;
          let p = (((i - off) % N) + N) % N;
          if (p > N / 2) p -= N;
          const a = Math.abs(p), o = Math.max(0, 1 - Math.pow(a / (N / 2), 1.2));
          tf.push({ transform: `translate3d(${(p * step).toFixed(2)}px,-50%,0) scale(${(1 - .13 * a).toFixed(4)})`, opacity: +o.toFixed(4) });
          zi.push({ zIndex: 100 - Math.round(a * 10) });
        }
        const timing = { duration: D, iterations: Infinity, easing: 'linear', fill: 'both', direction: reverse ? 'reverse' : 'normal' };
        anims.push(el.animate(tf, timing), el.animate(zi, timing));
      });
      setTime(D + ph * D);
      anims.forEach(a => { a.playbackRate = rate; });
    };
    const measure = () => { step = items[0].offsetWidth * .72; };
    const ease = () => {
      loop = 0;
      const target = (hover || drag || !vis || reduce) ? 0 : 1;
      rate += (target - rate) * .12;
      if (Math.abs(target - rate) < .003) rate = target;
      anims.forEach(a => { a.playbackRate = rate; });
      if (rate !== target) loop = requestAnimationFrame(ease);
    };
    const kick = () => { if (!loop) loop = requestAnimationFrame(ease); };
    const shown = el => parseFloat(getComputedStyle(el).opacity) > .3;
    items.forEach(el => {
      el.addEventListener('pointerenter', () => { if (shown(el)) { hover = true; kick(); } });
      el.addEventListener('pointerleave', () => { hover = false; kick(); });
    });
    stage.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; stage.style.cursor = 'grabbing'; kick(); });
    addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - lastX; lastX = e.clientX;
      const t = anims[0].currentTime + (-dx / step) * (D / N) * sgn;
      setTime((((t % D) + D) % D) + D);
    });
    const end = () => { if (drag) { drag = false; stage.style.cursor = ''; kick(); } };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const ph = phase(); measure(); build(ph); }, 150); });
    measure(); build(0);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; kick(); }).observe(stage);
  });

  // Плавна поява блоків
  const targets = document.querySelectorAll('.sec h2, .lead, .car-stage, .pets li, .steps-title, .step figure, .step-body, .turn-photo, .turn-text');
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
})();
