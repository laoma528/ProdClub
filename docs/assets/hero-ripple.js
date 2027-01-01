function setupRipple(hero) {
  const layer = hero?.querySelector('.hero-char-layer');
  if (!layer) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  layer.append(canvas);

  // Rasterize the alphabet once at display resolution. Each frame only copies tiles.
  const alphabet = 'abcdefghijklmnopqrstuvwxyz2345789R';
  const atlas = document.createElement('canvas');
  const ink = atlas.getContext('2d');
  if (!ink) return;
  let pixelRatio, pitch, columns, rows, reach, duration, cells, frame = 0;
  const waves = [];
  const clamp = x => Math.max(0, Math.min(1, x));
  function smooth(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }

  function prepare(rect, ratio) {
    pixelRatio = ratio;
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    pitch = Math.round(6.5 * ratio);
    columns = Math.ceil(canvas.width / pitch);
    rows = Math.ceil(canvas.height / (pitch * 2));
    reach = Math.max(.4, Math.min(1, Math.hypot(rect.width, rect.height) / 1400));
    duration = 1 + (1 - reach) * 4 / 3;

    atlas.width = pitch * alphabet.length;
    atlas.height = pitch * 2;
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    ink.font = '600 ' + Math.round(pitch * 1.45) + 'px "Microsoft YaHei UI", system-ui, sans-serif';
    ink.fillStyle = '#0d6637';
    for (let i = 0; i < alphabet.length; i++) {
      ink.fillText(alphabet[i], (i + .5) * pitch, pitch, pitch);
    }

    // Fade gently around actual lines of text, leaving surrounding whitespace active.
    const media = hero.querySelector('.hero-media')?.getBoundingClientRect();
    const blocks = [];
    const range = document.createRange();
    for (const element of hero.querySelectorAll('h1, .closing h2, .closing p, .lead, .section-kicker, .hero-checks li')) {
      range.selectNodeContents(element);
      for (const box of range.getClientRects()) {
        if (box.width) blocks.push(box);
      }
    }
    cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const left = c * pitch, top = r * pitch * 2;
        const x = (left + pitch / 2) / ratio, y = (top + pitch) / ratio;
        // The screenshot is opaque and sits above the canvas.
        if (media && x + rect.left > media.left + 16 && x + rect.left < media.right - 16 &&
            y + rect.top > media.top + 16 && y + rect.top < media.bottom - 16) continue;
        let weight = 1;
        for (const box of blocks) {
          const dx = Math.max(0, box.left - rect.left - x, x + rect.left - box.right);
          const dy = Math.max(0, box.top - rect.top - y, y + rect.top - box.bottom);
          weight = Math.min(weight, .3 + .7 * smooth(Math.sqrt(dx * dx + dy * dy) / 62));
        }
        cells.push({ x, y, left, top, weight, seed: Math.random(), jitter: Math.random() * 18 - 9 });
      }
    }
  }

  // Each tap gets its own tilt and proportions. Sample two smooth contours once,
  // then blend their distances as the wave travels. No per-frame random jitter.
  function createWave(x, y) {
    const angle = Math.random() * Math.PI;
    const stretch = .10 + Math.random() * .04;
    const phase = Math.random() * Math.PI * 2;
    const twist = Math.random() < .5 ? -1 : 1;
    const distance = new Float32Array(cells.length);
    const drift = new Float32Array(cells.length);
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const dx = cell.x - x, dy = cell.y - y;
      const r = Math.sqrt(dx * dx + dy * dy);
      const theta = Math.atan2(dy, dx);
      const axis = theta - angle;
      const ellipse = Math.hypot(Math.cos(axis) / (1 + stretch), Math.sin(axis) / (1 - stretch));
      const bend = 3 * theta + phase;
      const edge = 5 * theta - phase;
      const start = .035 * Math.sin(bend) + .018 * Math.cos(edge);
      const end = .035 * Math.sin(bend + twist * 1.8) + .018 * Math.cos(edge - twist * 2.4);
      distance[i] = r * (ellipse + start) + cell.jitter;
      drift[i] = r * (end - start);
    }
    return { start: performance.now(), distance, drift, blend: 0, light: new Float32Array(882) };
  }

  // A quick crest, then a trough and a weaker echo. Sample once per radial pixel.
  function profile(wave, age) {
    wave.blend = smooth(age / 1.6);
    const radius = 860 * reach * (1 - Math.exp(-age / 1.3));
    const width = (80 + 60 * age) * reach;
    const fade = Math.exp(-age / 1.6) * (1 - smooth(age - 3));
    const period = 65 * (1 + reach);
    for (let d = 0; d < radius + 21; d++) {
      const lag = radius - d;
      const front = smooth((lag + 20) / 32) * Math.exp(-((lag / width) ** 2));
      const echo = .5 + .5 * Math.cos(2 * Math.PI * lag / period);
      const trail = smooth(lag / (80 * reach)) * Math.exp(-Math.max(0, lag) / (280 * reach));
      wave.light[d] = fade * (front * (.42 + .72 * echo ** 3) + .24 * trail);
    }
  }

  function paint(now) {
    frame = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    while (waves.length && now - waves[0].start >= 4000 * duration) waves.shift();
    if (!waves.length) return;
    for (const wave of waves) profile(wave, Math.max(0, now - wave.start) / (1000 * duration));

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      let light = 0;
      for (const wave of waves) {
        const d = Math.round(wave.distance[i] + wave.drift[i] * wave.blend);
        if (d < wave.light.length) light += wave.light[Math.max(0, d)];
      }
      if (light < .012) continue;
      const alpha = cell.weight * (.58 + .42 * cell.seed) * Math.min(.75, light);
      ctx.globalAlpha = alpha;
      // Stagger letter changes so the passing wave stirs the field without flashing.
      const symbol = Math.floor(cell.seed * 997 + now / 750 + light * 1.8) % alphabet.length;
      ctx.drawImage(atlas, symbol * pitch, 0, pitch, pitch * 2, cell.left, cell.top, pitch, pitch * 2);
    }
    frame = requestAnimationFrame(paint);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    waves.length = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  function resize() {
    stop();
    cells = null;
  }
  const field = layer.querySelector('.closing-field');
  if (field) {
    // Draw once per size. Hover reveals a copy through the same mask as the hero.
    const highlight = layer.querySelector('.hero-char-canvas');
    let visible = false;
    function renderField() {
      if (!visible) return;
      const rect = layer.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stop();
      prepare(rect, Math.min(2, window.devicePixelRatio || 1));
      field.width = highlight.width = canvas.width;
      field.height = highlight.height = canvas.height;
      const base = field.getContext('2d');
      for (const cell of cells) {
        const symbol = Math.floor(cell.seed * alphabet.length);
        base.globalAlpha = cell.weight ** 2 * (.28 + cell.seed * .72);
        base.drawImage(atlas, symbol * pitch, 0, pitch, pitch * 2, cell.left, cell.top, pitch, pitch * 2);
      }
      highlight.getContext('2d').drawImage(field, 0, 0);
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !cells) renderField();
    }, {rootMargin:'200px'}).observe(layer);
    new ResizeObserver(() => { resize(); renderField(); }).observe(layer);
    const dim = () => hero.classList.remove('is-lit');
    hero.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType === 'touch') return;
      const rect = layer.getBoundingClientRect();
      layer.style.setProperty('--lx', (event.clientX - rect.left) / rect.width);
      layer.style.setProperty('--ly', (event.clientY - rect.top) / rect.height);
      hero.classList.add('is-lit');
    }, {passive:true});
    hero.addEventListener('pointerleave', dim);
    reduce.addEventListener('change', dim);
  } else if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(layer);
  else window.addEventListener('resize', resize);
  reduce.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  hero.addEventListener('pointerdown', event => {
    if (reduce.matches || event.button !== 0 || !event.isPrimary ||
        event.target.closest('a,button,input,select,textarea,summary,[role="button"],[contenteditable]')) return;
    const rect = layer.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (!cells || ratio !== pixelRatio || canvas.width !== Math.round(rect.width * ratio) ||
        canvas.height !== Math.round(rect.height * ratio)) {
      stop();
      prepare(rect, ratio);
    }
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (waves.length === 4) waves.shift();
    waves.push(createWave(x, y));
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
}

setupRipple(document.getElementById('hero'));
setupRipple(document.getElementById('closing'));
