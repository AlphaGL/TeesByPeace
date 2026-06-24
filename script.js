/* ============================================================
   TeesByPeace — cinematic interactions
   - intro curtain
   - nav background on scroll
   - scroll reveals + count-up stats
   - hero background video (lazy, graceful fallback to poster)
   - film/showcase carousel (autoplay, crossfade, lazy video)
   - instagram embed hydration
   ============================================================ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- footer year ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- intro curtain ---------- */
const curtain = document.getElementById('curtain');
window.addEventListener('load', () => {
  setTimeout(() => curtain && curtain.classList.add('done'), reduceMotion ? 0 : 650);
});
// safety: never let the curtain trap the page
setTimeout(() => curtain && curtain.classList.add('done'), 2500);

/* ---------- nav background on scroll ---------- */
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- helper: lazy-load a video into a <video> element ----------
   Loads src only when asked. If the file is missing/unsupported, the
   poster/background stays — so nothing ever looks broken.            */
function loadVideo(videoEl, src, onReady) {
  if (!videoEl || videoEl.dataset.loaded) return;
  videoEl.dataset.loaded = '1';
  videoEl.src = src;
  videoEl.addEventListener('loadeddata', () => {
    videoEl.classList.add('ready');
    videoEl.play().catch(() => {});
    onReady && onReady();
  }, { once: true });
  videoEl.addEventListener('error', () => { videoEl.classList.remove('ready'); }, { once: true });
  videoEl.load();
}

/* ---------- hero video ---------- */
const heroVideo = document.querySelector('.hero__video');
if (heroVideo && heroVideo.dataset.src && !reduceMotion) {
  loadVideo(heroVideo, heroVideo.dataset.src);
}

/* ---------- scroll reveal ---------- */
const revealEls = document.querySelectorAll(
  '.reveal, .tier, .why-card, .section-head, .reel-grid, .order__inner'
);
revealEls.forEach(el => el.classList.add('reveal'));

if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const sibs = Array.from(e.target.parentNode.children);
        const stagger = (e.target.classList.contains('tier') || e.target.classList.contains('why-card'))
          ? (sibs.indexOf(e.target) % 4) * 90 : 0;
        e.target.style.transitionDelay = `${stagger}ms`;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.14 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

/* ---------- count-up stats ---------- */
const counters = document.querySelectorAll('.stat__num[data-count]');
const runCount = (el) => {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target; return; }
  const dur = 1400, t0 = performance.now();
  const step = (now) => {
    const p = Math.min((now - t0) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if ('IntersectionObserver' in window) {
  const co = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => co.observe(c));
} else {
  counters.forEach(c => c.textContent = c.dataset.count);
}

/* ============================================================
   FILM / SHOWCASE CAROUSEL
   ============================================================ */
(function film() {
  const root = document.getElementById('film');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.film__slide'));
  const prevBtn = root.querySelector('.film__nav--prev');
  const nextBtn = root.querySelector('.film__nav--next');
  const dotsWrap = document.getElementById('filmDots');
  const idxEl = document.getElementById('filmIndex');
  const totalEl = document.getElementById('filmTotal');
  const bar = document.getElementById('filmBar');
  const DURATION = 6500; // ms per slide

  let current = 0;
  let timer = null;
  let progressStart = 0;
  let rafId = null;

  // paint posters as backgrounds + build a video element per slide + dots
  slides.forEach((slide, i) => {
    const poster = slide.dataset.poster;
    if (poster) slide.style.backgroundImage = `url('${poster}')`;

    if (slide.dataset.video) {
      const v = document.createElement('video');
      v.className = 'film__video';
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      slide.insertBefore(v, slide.firstChild);
      slide._video = v;
    }

    const dot = document.createElement('button');
    dot.className = 'film__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => go(i, true));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);
  totalEl.textContent = String(slides.length).padStart(2, '0');

  function setProgress() {
    if (reduceMotion) return;
    progressStart = performance.now();
    cancelAnimationFrame(rafId);
    const tick = (now) => {
      const p = Math.min((now - progressStart) / DURATION, 1);
      bar.style.width = (p * 100) + '%';
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function go(n, fromUser) {
    const prev = current;
    current = (n + slides.length) % slides.length;
    if (current === prev && fromUser) { /* allow re-trigger */ }

    slides.forEach((s, i) => {
      const active = i === current;
      s.classList.toggle('is-active', active);
      dots[i].classList.toggle('active', active);
      // pause non-active videos
      if (s._video && !active) { try { s._video.pause(); } catch (e) {} }
    });

    // lazy-load + play active slide's video (graceful: poster stays if it fails)
    const active = slides[current];
    if (active._video && !reduceMotion) {
      loadVideo(active._video, active.dataset.video);
      if (active._video.dataset.loaded) { active._video.play().catch(() => {}); }
    }

    idxEl.textContent = String(current + 1).padStart(2, '0');
    setProgress();
    if (fromUser) restart();
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function start() { if (!reduceMotion) timer = setInterval(next, DURATION); }
  function stop() { clearInterval(timer); timer = null; }
  function restart() { stop(); start(); }

  nextBtn.addEventListener('click', () => go(current + 1, true));
  prevBtn.addEventListener('click', () => go(current - 1, true));

  // pause on hover (desktop) so people can read
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);

  // pause when off-screen to save battery
  if ('IntersectionObserver' in window) {
    const vo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { go(current); start(); }
        else { stop(); slides.forEach(s => s._video && s._video.pause()); }
      });
    }, { threshold: 0.25 });
    vo.observe(root);
  } else {
    go(0); start();
  }

  // keyboard
  root.tabIndex = 0;
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); restart(); }
    if (e.key === 'ArrowLeft') { prev(); restart(); }
  });

  // basic touch swipe
  let touchX = null;
  root.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); restart(); }
    touchX = null;
  }, { passive: true });

  // kick off (initial active slide video)
  go(0);
})();

/* ---------- instagram embeds hydrate ---------- */
window.addEventListener('load', () => {
  if (window.instgrm && window.instgrm.Embeds) window.instgrm.Embeds.process();
});
