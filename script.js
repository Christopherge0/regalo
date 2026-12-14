// Start even if this script is loaded after the load event.
function startScene() { document.body.classList.remove('container'); }
if (document.readyState === 'complete') startScene();
else { window.addEventListener('load', startScene, { once: true }); setTimeout(startScene, 3000); }

const flowers = document.querySelectorAll('.flower');
const flowerMessage = document.querySelector('.flower-message');
let messageTimer;
flowers.forEach((flower, index) => {
  function showMessage() {
    const box = flower.getBoundingClientRect();
    flowerMessage.textContent = index === 1 ? 'Miau 🐾' : 'Te quiero mucho, Pitufa ☺️';
    flowerMessage.style.left = `${Math.max(12, Math.min(innerWidth - 12, box.left + box.width / 2))}px`;
    flowerMessage.style.top = `${Math.max(12, Math.min(innerHeight - 80, box.top - 45))}px`;
    flowerMessage.classList.remove('show');
    void flowerMessage.offsetWidth;
    flowerMessage.classList.add('show');
    document.body.classList.add('show-final');
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => flowerMessage.classList.remove('show'), 3000);
  }
  flower.addEventListener('click', showMessage);
  flower.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showMessage(); } });
});

const miga = document.querySelector('.miga');
if (miga && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    let current = '', lastFrame = '', started, pausedAt, request;
    function draw(name, elapsed) {
      const animation = animations[name];
      const index = Math.floor(elapsed * animation.fps / 1000) % animation.frames.length;
      const key = name + index;
      if (key === lastFrame) return;
      const data = animation.frames[index];
      const [x, y, w, h] = data.rect, [left, top] = data.offset;
      const scale = matchMedia('(orientation: portrait)').matches ? 1.05 : 1.3;
      ctx.clearRect(0, 0, 160, 160);
      ctx.drawImage(atlases[data.file], x, y, w, h, left + w * (1 - scale) / 2, top + h * (1 - scale), w * scale, h * scale);
      lastFrame = key;
    }
    miga.style.transform = 'translate3d(' + (-Math.min(innerWidth * .35, 160)) + 'px, 0, 0)';
    draw('walk', 0);
    miga.appendChild(canvas);
    fallback.hidden = true;
    function animate(now) {
      if (started === undefined) started = now;
      const elapsed = now - started;
      const name = elapsed < 4000 ? 'walk' : elapsed < 5000 ? 'swat' : 'sleep';
      if (name !== current) { current = name; if (name === 'swat') flowers[1].classList.add('flower--tapped'); }
      draw(name, name === 'swat' ? elapsed - 4000 : name === 'sleep' ? 0 : elapsed);
      miga.style.transform = elapsed < 4000 ? `translate3d(${(elapsed / 4000 - 1) * Math.min(innerWidth * .35, 160)}px, 0, 0)` : 'translate3d(0, 0, 0)';
      if (elapsed < 5000) request = requestAnimationFrame(animate);
    }
    function visibility() {
      if (document.hidden) { cancelAnimationFrame(request); pausedAt = performance.now(); }
      else if (pausedAt !== undefined) { if (started !== undefined) started += performance.now() - pausedAt; pausedAt = undefined; if (current !== 'sleep') request = requestAnimationFrame(animate); }
    }
    document.addEventListener('visibilitychange', visibility);
    if (document.hidden) pausedAt = performance.now();
    else request = requestAnimationFrame(animate);
  }).catch(() => {});
}
