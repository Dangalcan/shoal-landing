/**
 * The only script the site ships (finish-export.js removes the router's
 * bundle, because these pages are static). It is written into the HTML as
 * text, so it has to be plain JavaScript that a browser runs as it is.
 * The page reads well without it: it plays the recordings while they are on
 * screen, keeps them on their poster when motion is not wanted, holds the
 * fish of the sections nobody is looking at, copies commands, and lets the
 * links inside a page scroll to their section instead of jumping.
 */
export const SITE_SCRIPT = `
(function () {
  var still = document.getElementById('still');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var clips = document.querySelectorAll('video');
  var visible = new Set();
  function update() {
    clips.forEach(function (clip) {
      if (visible.has(clip) && !still.checked && !calm.matches) clip.play().catch(function () {});
      else clip.pause();
    });
  }
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.isIntersecting ? 'add' : 'delete'](e.target); });
    update();
  }, { threshold: 0.35 });
  clips.forEach(function (clip) { watch.observe(clip); });
  var depths = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.style.removeProperty('--play');
      else e.target.style.setProperty('--play', 'paused');
    });
  }, { rootMargin: '160px' });
  document.querySelectorAll('.depth').forEach(function (depth) { depths.observe(depth); });
  addEventListener('click', function () {
    document.documentElement.classList.add('clicked');
  }, { capture: true, once: true });
  still.addEventListener('change', update);
  calm.addEventListener('change', update);
  if (navigator.clipboard) document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.hidden = false;
    button.addEventListener('click', function () {
      navigator.clipboard.writeText(button.dataset.copy).then(function () {
        button.textContent = 'Copied';
        setTimeout(function () { button.textContent = 'Copy'; }, 1600);
      });
    });
  });
})();
`;
