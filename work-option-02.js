(() => {
  const work = document.querySelector('#work.pw');
  const dialog = work.querySelector('.pw-dialog');
  const media = dialog.querySelector('.pw-media');
  const status = dialog.querySelector('.pw-empty');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let syncTeasers;
  if (work.closest(".projects-page")) {
    const teasers = work.querySelectorAll('.pw-teaser');
    const visibleReels = new Set();
    const connection = navigator.connection;
    const limited = connection?.saveData || /2g|3g/.test(connection?.effectiveType || '');
    syncTeasers = function () {
      for (const video of teasers) {
        const card = video.closest('button');
        const active = card.matches(':focus-visible') ||
          (matchMedia('(hover:hover)').matches && card.matches(':hover')) ||
          (!limited && visibleReels.has(video));
        if (!active || document.hidden || dialog.open || reduced.matches || !card.offsetWidth) {
          video.pause();
          video.classList.remove('running');
          continue;
        }
        if (!video.src) video.src = video.dataset.src;
        video.muted = true;
        video.play().then(() => {
          if (!video.paused) video.classList.add('running');
        }).catch(() => {});
      }
    };
    for (const video of teasers) {
      for (const event of ['pointerenter','pointerleave','focus','blur']) {
        video.closest('button').addEventListener(event, () => requestAnimationFrame(syncTeasers));
      }
    }
    if ('IntersectionObserver' in window && !limited) {
      const reelObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= .35) visibleReels.add(entry.target);
          else visibleReels.delete(entry.target);
        }
        syncTeasers();
      }, {threshold:[0,.35]});
      work.querySelectorAll('.pw-reelgrid .pw-teaser').forEach(video => reelObserver.observe(video));
    }
    document.addEventListener('visibilitychange', syncTeasers);
    reduced.addEventListener('change',syncTeasers);
  } else {
    const teasers = work.querySelectorAll('.pw-teaser');
    const visible = new Set();
    const connection = navigator.connection;
    const limited = connection?.saveData || /2g|3g/.test(connection?.effectiveType || '');
    let ready = false;
    const enablePreviews = () => {
      ready = true;
      syncTeasers();
    };
    if (!limited) {
      window.addEventListener('load', () => {
        if ('requestIdleCallback' in window) requestIdleCallback(enablePreviews, {timeout:1500});
        else setTimeout(enablePreviews, 300);
      }, {once:true});
    }
    syncTeasers = function () {
      teasers.forEach(teaser => {
        if (!ready || reduced.matches || !visible.has(teaser) || !teaser.closest('button').offsetWidth || document.hidden || dialog.open) {
          teaser.pause();
          return;
        }
        if (!teaser.hasAttribute('src')) teaser.src = teaser.dataset.src;
        teaser.muted = true;
        if (teaser.paused) teaser.play().catch(() => {});
      });
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
        if (isIntersecting && intersectionRatio >= .35) visible.add(target);
        else visible.delete(target);
      });
      syncTeasers();
    }, {threshold: [0,.35]});
    teasers.forEach(teaser => observer.observe(teaser));
    document.addEventListener('visibilitychange', syncTeasers);
    reduced.addEventListener('change', syncTeasers);

  }
  const categories = work.querySelector('.work-category-controls');
  if (categories) {
    const mainButtons = categories.querySelectorAll('[data-work-main]');
    const videoButtons = categories.querySelectorAll('[data-work-video]');
    const videoControls = categories.querySelector('.work-video-controls:not(.work-graphic-controls)');
    const graphicControls = categories.querySelector('.work-graphic-controls');
    const graphicButtons = categories.querySelectorAll('[data-work-graphic]');
    const galleryMap = {films:work.querySelector('[data-gallery=video]'),reels:work.querySelector('[data-gallery=reels]'),graphic:work.querySelector('[data-gallery=graphic]'),posters:work.querySelector('[data-gallery=posters]')};
    const more = work.querySelector('.film-more a');
    let lastVideo = 'films';
    let lastGraphic = 'graphic';
    function selectCategory(category, animate = true) {
      if (!galleryMap[category]) category = 'films';
      const isVideo = category === 'films' || category === 'reels';
      if (isVideo) lastVideo = category;
      else lastGraphic = category;
      work.dataset.activeFilter = category;
      mainButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workMain === (isVideo?'video':'graphic'))));
      videoButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workVideo === lastVideo)));
      videoControls.hidden = !isVideo;
      if (graphicControls) graphicControls.hidden = isVideo;
      graphicButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.workGraphic === lastGraphic)));
      if (work.closest('.projects-page')) {
        categories.hidden = false;
        work.querySelector('#pw-video-title').textContent = isVideo ? 'Video Work.' : 'Graphic Work.';
      }
      for (const [key,grid] of Object.entries(galleryMap)) if (grid) grid.hidden = key !== category;
      if (more) more.href = 'projects.html?category=' + category;
      if (animate && work.closest('.projects-page')) {
        const url = new URL(location.href);
        url.searchParams.set('category',category);
        url.hash = '';
        history.replaceState(null,'',url);
      }
      syncTeasers();
      if (animate && !reduced.matches) galleryMap[category].animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240});
    }
    categories.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.workMain) selectCategory(button.dataset.workMain === 'graphic' ? lastGraphic : lastVideo);
      else if (button.dataset.workVideo) selectCategory(button.dataset.workVideo);
      else if (button.dataset.workGraphic) selectCategory(button.dataset.workGraphic);
    });
    let initial = new URLSearchParams(location.search).get('category');
    if (location.hash === '#social-reels') initial = 'reels';
    selectCategory(initial || 'films', false);
  }
  const controls = dialog.querySelector('.post-controls');
  let slides = [];
  let current = 0;
  function move(step) {
    if (!slides.length) return;
    current = (current + step + slides.length) % slides.length;
    const image = media.querySelector('img');
    image.src = slides[current].src;
    image.alt = slides[current].alt;
    controls.querySelector('span').textContent = (current + 1) + ' / ' + slides.length;
  }
  controls.firstElementChild.onclick = () => move(-1);
  controls.lastElementChild.onclick = () => move(1);
  dialog.addEventListener('keydown', event => {
    if (!slides.length || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  let start;
  media.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  media.addEventListener('touchend', event => {
    if (!start || !slides.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(35, Math.abs(end.clientY - start.clientY))) move(dx < 0 ? 1 : -1);
    start = null;
  });

  work.querySelectorAll('.pw-card, .film-tile').forEach(card => {
    card.addEventListener('click', () => {
      const pending = card.hasAttribute('data-pending');
      const showVideo = card.dataset.kind === 'video' && !pending;
      const cover = card.querySelector('img');
      const preview = document.createElement(showVideo ? 'video' : 'img');

      status.hidden = !pending;
      status.textContent = pending ? (card.dataset.kind === 'video' ? 'Sample cover. Video coming soon.' : 'Sample design. Actual project coming soon.') : '';
      if (showVideo) {
        preview.controls = true;
        preview.playsInline = true;
        preview.poster = cover.src;
        preview.setAttribute('aria-label', card.querySelector('strong').textContent);
      } else {
        preview.alt = cover.alt;
      }
      preview.addEventListener('error', () => {
        status.hidden = false;
        status.textContent = 'This preview is currently unavailable.';
      }, { once: true });
      preview.src = pending ? cover.src : card.dataset.src;
      media.replaceChildren(preview);
      slides = card.dataset.next ? [
        {src: cover.src, alt: cover.alt},
        {src: card.dataset.next, alt: card.dataset.nextAlt}
      ] : [];
      controls.hidden = !slides.length;
      current = 0;
      if (slides.length) move(0);
      dialog.toggleAttribute('data-portrait', showVideo && card.dataset.category === 'reels');
      dialog.showModal();
      syncTeasers();
      if (showVideo) {
        // Native controls remain available if playback requires another tap.
        preview.play().catch(() => {});
      }
    });
  });

  dialog.querySelector('.pw-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    const video = media.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    media.replaceChildren();
    dialog.removeAttribute('data-portrait');
    syncTeasers();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();

// Limit casual image saving, including previews created inside the gallery dialog.
for (const eventType of ['dragstart', 'contextmenu']) {
  document.addEventListener(eventType, event => {
    if (event.target.closest('#work .pw-card, #work .film-tile, #work .pw-media img')) {
      event.preventDefault();
    }
  });
}

const skyline = document.querySelector('.dubai-frame');
if (skyline && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  skyline.classList.add('waiting');
  const drawOnce = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      skyline.classList.replace('waiting', 'drawing');
      drawOnce.disconnect();
    }
  }, {threshold: 0.25});
  drawOnce.observe(skyline);
}
