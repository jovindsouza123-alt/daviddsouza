(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const track = document.createElement('div');
  track.className = 'scroll-track';
  track.setAttribute('aria-hidden','true');
  document.body.append(track);
  let pending = false;
  function paint() {
    pending = false;
    const range = document.documentElement.scrollHeight - innerHeight;
    const amount = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    track.style.transform = 'scaleX(' + amount + ')';
  }
  function progress() {
    if (!pending && !reduce.matches) {
      pending = true;
      requestAnimationFrame(paint);
    }
  }
  window.addEventListener('scroll',progress,{passive:true});
  window.addEventListener('resize',progress);
  if ('ResizeObserver' in window) new ResizeObserver(progress).observe(document.body);
  progress();
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    const counts = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (reduce.matches || el.contains(document.activeElement)) continue;
      const n = counts.get(el.parentElement) || 0;
      counts.set(el.parentElement,n+1);
      const picture = el.classList.contains('pw-card');
      const animation = el.animate([
        {opacity:.52,translate:'0 18px',...(picture ? {clipPath:'inset(0 0 14% 0 round 11px)'} : {})},
        {opacity:1,translate:'0 0',...(picture ? {clipPath:'inset(0 0 0% 0 round 11px)'} : {})}
      ],{duration:480,delay:Math.min(3,n)*75,fill:'backwards',easing:'cubic-bezier(.18,.78,.22,1)'});
      active.add(animation);
      animation.onfinish = animation.oncancel = () => active.delete(animation);
    }
  },{rootMargin:'0px 0px -14px 0px'});
  const elements = document.querySelectorAll(
    '#work .pw-head, #work .pw-card, .bio-heading, .bio-copy, .bio-detail, .sv-head, .discipline, .exp-header h2, .exp-card, .blueprint-heading, .discipline-block, .tools-strip, .contact-panel h2, .contact-links a'
  );
  function stop() {
    for (const animation of active) animation.cancel();
    active.clear();
  }
  const start = () => {
    if (reduce.matches) {observer.disconnect();stop();return}
    progress();
    // Do not animate content that is already visible at first paint.
    for (const el of elements) {
      const box = el.getBoundingClientRect();
      if (!box.height || box.top >= innerHeight || box.bottom <= 0) observer.observe(el);
    }
  };
  document.addEventListener('focusin',stop);
  reduce.addEventListener('change',start);
  start();
})();
