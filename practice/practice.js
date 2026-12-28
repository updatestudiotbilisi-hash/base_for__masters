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

const rail = document.querySelector('.staff');
const cards = [...rail.querySelectorAll('article')];
const [prev, next] = document.querySelectorAll('.controls button');
const count = document.querySelector('.controls output');
const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
function updateRail() {
  const start = Math.round(rail.scrollLeft / step());
  const end = Math.min(cards.length, start + Math.round(rail.clientWidth / step()));
  count.value = (end === start + 1 ? end : (start + 1) + '–' + end) + ' / ' + cards.length;
  prev.disabled = rail.scrollLeft < 1;
  next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
}
prev.onclick = () => rail.scrollBy({left:-step(),behavior:reducedMotion ? 'instant' : 'smooth'});
next.onclick = () => rail.scrollBy({left:step(),behavior:reducedMotion ? 'instant' : 'smooth'});
rail.addEventListener('scroll', updateRail);
new ResizeObserver(updateRail).observe(rail);
updateRail();
const profile = document.querySelector('dialog');
cards.forEach(card => {
  card.querySelector('button').onclick = () => {
    profile.querySelector('.bio').replaceChildren(card.querySelector('template').content.cloneNode(true));
    profile.showModal();
    profile.scrollTop = 0;
  };
});
profile.querySelector('.close').onclick = () => profile.close();
profile.onclick = event => {
  if (event.target === profile) profile.close();
};
