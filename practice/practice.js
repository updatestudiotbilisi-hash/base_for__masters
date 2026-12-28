const menu = document.querySelector('.menu');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('enter');
      reveal.unobserve(target);
    });
  });
  document.querySelectorAll('section h2, .grid, .rhythm, .split img, .package, footer .wrap')
    .forEach(element => reveal.observe(element));
}

const preview = document.querySelector('.prep video');
if (!reducedMotion) {
  const startPreview = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      startPreview.disconnect();
      if (preview.currentTime === 0) preview.play().catch(() => {});
    }
  });
  startPreview.observe(preview);
}

const film = document.querySelector('.hero video');
const toggle = document.querySelector('.playback');
function playbackState() {
  toggle.textContent = film.paused ? '▶' : 'Ⅱ';
  toggle.title = film.paused ? 'Воспроизвести видео' : 'Пауза';
  toggle.setAttribute('aria-label', toggle.title);
}
film.addEventListener('playing', playbackState);
film.addEventListener('pause', playbackState);
film.muted = true;
if (reducedMotion) {
  film.autoplay = false;
  film.pause();
  playbackState();
} else film.play().catch(playbackState);
toggle.onclick = () => film.paused ? film.play().catch(playbackState) : film.pause();
