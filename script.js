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
if (miga) {
  fetch('assets/miga/frames.json').then(response => { if (!response.ok) throw new Error('Miga'); return response.json(); }).then(async animations => {
    const files = new Set(Object.values(animations).flatMap(animation => animation.frames.map(frame => frame.file)));
    await Promise.all([...files].map(file => {
      const image = new Image();
      image.src = `assets/miga/${file}`;
      return image.decode();
    }));
    const frame = miga.querySelector('.miga-frame');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = '', started;
    function draw(name, elapsed) {
      const animation = animations[name];
      const data = animation.frames[Math.floor(elapsed * animation.fps / 1000) % animation.frames.length];
      const [x,y,w,h] = data.rect, [left,top] = data.offset;
      Object.assign(frame.style, { width: `${w}px`, height: `${h}px`, left: `${left}px`, top: `${top}px`, backgroundImage: `url("assets/miga/${data.file}")`, backgroundPosition: `-${x}px -${y}px` });
    }
    if (reduced) { draw('sleep', 0); return; }
    function animate(now) {
      if (started === undefined) started = now;
      const elapsed = now - started;
      const name = elapsed < 4000 ? 'walk' : elapsed < 5000 ? 'swat' : 'sleep';
      if (name !== current) { current = name; if (name === 'swat') flowers[1].classList.add('flower--tapped'); }
      draw(name, name === 'swat' ? elapsed - 4000 : name === 'sleep' ? elapsed - 5000 : elapsed);
      if (elapsed < 4000) miga.style.transform = `translateX(${(elapsed / 4000 - 1) * Math.min(innerWidth * .35, 160)}px)`;
      else miga.style.transform = 'translateX(0)';
      if (elapsed < 5000) requestAnimationFrame(animate);
      else draw('sleep', 0);
    }
    requestAnimationFrame(animate);
  }).catch(() => {});
}
