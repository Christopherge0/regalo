const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svgUse = id => `<svg viewBox="0 0 ${id === 'heart' ? 32 : 24} ${id === 'heart' ? 32 : 24}"><use href="#${id}"/></svg>`;

// Las animaciones esperan a que la página cargue, sin cambiar su tamaño.
function startScene() { document.body.classList.remove('not-loaded'); }
if (document.readyState === 'complete') startScene();
else { window.addEventListener('load', startScene, { once: true }); setTimeout(startScene, 2500); }

// Estrellitas
const sky = document.querySelector('.sky');
if (sky) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 46; i++) {
    const star = document.createElement('span');
    star.className = 'star';
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 62}%`;
    star.style.setProperty('--t', `${3 + Math.random() * 4}s`);
    star.style.setProperty('--d', `${-Math.random() * 6}s`);
    if (Math.random() < .2) { star.style.width = star.style.height = '3px'; }
    frag.appendChild(star);
  }
  sky.appendChild(frag);
}

// Corazones y huellitas que suben despacito
const floaties = document.querySelector('.floaties');
if (floaties && !reduceMotion) {
  const colors = ['#ffb6cb', '#ff8fb1', '#cdb8ff', '#ffe08a', '#ffc9d9'];
  const count = innerWidth < 600 ? 11 : 16;
  for (let i = 0; i < count; i++) {
    const item = document.createElement('span');
    const isPaw = i % 3 === 0;
    item.className = 'floaty';
    item.innerHTML = svgUse(isPaw ? 'paw' : 'heart');
    item.style.setProperty('--x', `${(i / count) * 100 + Math.random() * (100 / count)}%`);
    item.style.setProperty('--s', `${14 + Math.random() * 16}px`);
    item.style.setProperty('--c', colors[i % colors.length]);
    item.style.setProperty('--t', `${14 + Math.random() * 10}s`);
    item.style.setProperty('--d', `${-Math.random() * 20}s`);
    item.style.setProperty('--o', `${.35 + Math.random() * .35}`);
    floaties.appendChild(item);
  }
}

// Huellita (o corazoncito) donde ella toque
function stamp(x, y, kind) {
  if (reduceMotion) return;
  const el = document.createElement('span');
  el.className = kind === 'heart' ? 'paw-print heart-pop' : 'paw-print';
  el.innerHTML = svgUse(kind === 'heart' ? 'heart' : 'paw');
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty('--r', `${Math.round(Math.random() * 50 - 25)}deg`);
  el.style.setProperty('--hx', `${Math.round(Math.random() * 40 - 20)}px`);
  document.body.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}
document.addEventListener('pointerdown', event => {
  if (event.target.closest('a, button, .letter')) return;
  stamp(event.clientX, event.clientY, 'paw');
});

// Mensajes de la sorpresa, uno tras otro
const card = document.querySelector('.message-card');
if (card) {
  const messages = [...card.querySelectorAll('.msg')];
  const dots = [...card.querySelectorAll('.msg-dots span')];
  const letterButton = document.querySelector('.letter-btn');
  let current = -1, timer;
  function show(index) {
    current = Math.min(index, messages.length - 1);
    messages.forEach((m, i) => m.classList.toggle('is-on', i === current));
    dots.forEach((d, i) => d.classList.toggle('is-on', i === current));
    clearTimeout(timer);
    if (current < messages.length - 1) timer = setTimeout(() => show(current + 1), 6500);
    else setTimeout(() => letterButton.classList.add('is-visible'), 1200);
  }
  function begin() { card.classList.add('is-visible'); show(0); }
  if (reduceMotion) begin();
  else setTimeout(begin, 4200);
  function next() { if (current >= 0 && current < messages.length - 1) show(current + 1); }
  card.addEventListener('click', next);
  card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); next(); } });

  // La cartita
  const letter = document.querySelector('.letter');
  const closeButton = letter.querySelector('.letter__close');
  function openLetter() { letter.classList.add('is-open'); letter.setAttribute('aria-hidden', 'false'); closeButton.focus({ preventScroll: true }); }
  function closeLetter() { letter.classList.remove('is-open'); letter.setAttribute('aria-hidden', 'true'); letterButton.focus({ preventScroll: true }); }
  letterButton.addEventListener('click', openLetter);
  closeButton.addEventListener('click', closeLetter);
  letter.addEventListener('click', event => { if (event.target === letter) closeLetter(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && letter.classList.contains('is-open')) closeLetter(); });
}

// Mensajitos al tocar una flor
const flowers = document.querySelectorAll('.flower');
const flowerMessage = document.querySelector('.flower-message');
const flowerLines = [
  'Te quiero mucho, Pitufa 🌼',
  'Miau. En gatuno eso significa: descansa 🐱',
  'Una flor por cada vez que me haces sonreír',
  'Con todo mi corazón 💛',
  'Toma agüita, ¿sí? 🐱',
  'Aquí siempre hay calma para ti',
  'Eres muy linda, por dentro y por fuera 🌸',
  'Ronroneo de parte de la gatita 💤'
];
let lineIndex = 0, messageTimer;
flowers.forEach(flower => {
  function showMessage(event) {
    if (event) event.stopPropagation();
    const box = flower.querySelector('.flower__leafs').getBoundingClientRect();
    flowerMessage.textContent = flowerLines[lineIndex++ % flowerLines.length];
    const half = Math.min(innerWidth * .4, 140);
    flowerMessage.style.left = `${Math.max(half + 8, Math.min(innerWidth - half - 8, box.left + box.width / 2))}px`;
    flowerMessage.style.top = `${Math.max(12, Math.min(innerHeight - 90, box.top - 56))}px`;
    flowerMessage.classList.remove('show');
    void flowerMessage.offsetWidth;
    flowerMessage.classList.add('show');
    for (let i = 0; i < 3; i++) setTimeout(() => stamp(box.left + box.width / 2 + (i - 1) * 16, box.top + box.height / 2, 'heart'), i * 120);
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => flowerMessage.classList.remove('show'), 3200);
  }
  flower.addEventListener('pointerdown', event => event.stopPropagation());
  flower.addEventListener('click', showMessage);
  flower.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showMessage(); } });
});

// Camino de huellitas por donde llega la gatita
const trail = document.querySelector('.paw-trail');
if (trail && !reduceMotion) {
  const portrait = matchMedia('(orientation: portrait)').matches;
  const travel = Math.min(innerWidth * .35, 160);
  const groundY = innerHeight - innerHeight * (portrait ? .06 : .04) - 22;
  for (let i = 0; i < 7; i++) {
    const paw = document.createElement('span');
    paw.className = 'trail-paw';
    paw.innerHTML = svgUse('paw');
    const x = innerWidth / 2 - travel - 40 + (i / 6) * (travel - 10);
    paw.style.left = `${x}px`;
    paw.style.top = `${groundY + (i % 2 ? -7 : 5)}px`;
    paw.style.setProperty('--d', `${2.5 + i * .5}s`);
    trail.appendChild(paw);
  }
}

// Miga (su arte nuevo todavía se está haciendo; aquí solo se anima)
const miga = document.querySelector('.miga');
if (miga && !reduceMotion) {
  fetch('assets/miga/frames.json').then(response => { if (!response.ok) throw new Error('Miga'); return response.json(); }).then(async animations => {
    const files = new Set(Object.values(animations).flatMap(animation => animation.frames.map(frame => frame.file)));
    const atlases = Object.fromEntries(await Promise.all([...files].map(async file => {
      const image = new Image();
      image.src = `assets/miga/${file}`;
      await image.decode();
      return [file, typeof createImageBitmap === 'function' ? await createImageBitmap(image) : image];
    })));
    const fallback = miga.querySelector('.miga-frame');
    const canvas = document.createElement('canvas');
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(160 * ratio);
    canvas.height = Math.round(160 * ratio);
    canvas.className = 'miga-canvas';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const scale = matchMedia('(orientation: portrait)').matches ? 1.05 : 1.3;
    const travel = Math.min(innerWidth * .35, 160);
    let current = '', lastFrame = '', started, pausedAt, request;
    function draw(name, elapsed) {
      const animation = animations[name];
      const index = Math.floor(elapsed * animation.fps / 1000) % animation.frames.length;
      const key = name + index;
      if (key === lastFrame) return;
      const data = animation.frames[index];
      const [x, y, w, h] = data.rect, [left, top] = data.offset;
      ctx.clearRect(0, 0, 160, 160);
      ctx.drawImage(atlases[data.file], x, y, w, h, left + w * (1 - scale) / 2, top + h * (1 - scale), w * scale, h * scale);
      lastFrame = key;
    }
    miga.style.transform = `translate3d(${-travel}px, 0, 0)`;
    draw('walk', 0);
    miga.appendChild(canvas);
    fallback.hidden = true;
    // Camina, juega con una flor y se queda dormidita respirando (antes se congelaba aquí).
    function animate(now) {
      if (started === undefined) started = now;
      const elapsed = now - started;
      const name = elapsed < 4000 ? 'walk' : elapsed < 5000 ? 'swat' : 'sleep';
      if (name !== current) { current = name; if (name === 'swat' && flowers[1]) flowers[1].classList.add('flower--tapped'); }
      draw(name, name === 'swat' ? elapsed - 4000 : name === 'sleep' ? elapsed - 5000 : elapsed);
      if (elapsed < 4000) miga.style.transform = `translate3d(${(elapsed / 4000 - 1) * travel}px, 0, 0)`;
      else if (current !== 'sleep' || miga.style.transform !== 'translate3d(0px, 0px, 0px)') miga.style.transform = 'translate3d(0px, 0px, 0px)';
      request = requestAnimationFrame(animate);
    }
    function visibility() {
      if (document.hidden) { cancelAnimationFrame(request); pausedAt = performance.now(); }
      else if (pausedAt !== undefined) { if (started !== undefined) started += performance.now() - pausedAt; pausedAt = undefined; request = requestAnimationFrame(animate); }
    }
    document.addEventListener('visibilitychange', visibility);
    if (document.hidden) pausedAt = performance.now();
    else request = requestAnimationFrame(animate);
  }).catch(() => {});
}
