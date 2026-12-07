/* ==========================================================================
   Ficram Manifur Farissa — Scrapbook Presentation (GSAP + ScrollTrigger)
   Semua slide, variasi posisi, dan tumpukan foto dibuat otomatis dari data/projects.json
   ========================================================================== */

(function () {
  'use strict';

  const LAYOUTS = ['photo-left', 'photo-right', 'stacked'];
  const TAPE_COLORS = ['yellow', 'mint', 'pink'];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     Lightbox Perbesar Foto
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxClose = document.getElementById('lightbox-close');

  let activeGallery = [];
  let activeCaption = '';
  let activeIndex = 0;

  function renderLightbox() {
    if (!lightbox || !activeGallery.length) return;
    lightboxImg.src = activeGallery[activeIndex];
    lightboxImg.alt = activeCaption;
    lightboxCaption.textContent = activeCaption;

    const multi = activeGallery.length > 1;
    lightboxCounter.textContent = multi ? `${activeIndex + 1} / ${activeGallery.length}` : '';
    lightboxPrev.style.visibility = multi ? 'visible' : 'hidden';
    lightboxNext.style.visibility = multi ? 'visible' : 'hidden';
  }

  function openLightbox(images, caption, startIndex = 0) {
    if (!lightbox || !images || !images.length) return;
    activeGallery = images;
    activeCaption = caption || '';
    activeIndex = startIndex;
    renderLightbox();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      if (!activeGallery.length) return;
      activeIndex = (activeIndex - 1 + activeGallery.length) % activeGallery.length;
      renderLightbox();
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      if (!activeGallery.length) return;
      activeIndex = (activeIndex + 1) % activeGallery.length;
      renderLightbox();
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft' && activeGallery.length > 1) lightboxPrev.click();
      if (e.key === 'ArrowRight' && activeGallery.length > 1) lightboxNext.click();
    });
  }

  /* ------------------------------------------------------------------------
     Helper: Buat Polaroid Tunggal atau Tumpukan Polaroid
     ------------------------------------------------------------------------ */
  function attachSafeImageHandlers(scope) {
    scope.querySelectorAll('img.js-safe-img').forEach((img) => {
      img.addEventListener('error', () => {
        const mediaBox = img.parentElement;
        if (!mediaBox) return;
        mediaBox.innerHTML = '<div class="polaroid-empty" aria-hidden="true"></div>';
        const btn = mediaBox.closest('.polaroid-btn');
        if (btn) btn.disabled = true;
      });
    });
  }

  function buildMediaHtml(src, alt, isHero = false) {
    if (!src) {
      return '<div class="polaroid-empty" aria-hidden="true"></div>';
    }
    const cls = isHero ? 'polaroid-media hero-thumb' : 'polaroid-media';
    const loadingAttr = isHero ? 'eager' : 'lazy';
    return `<div class="${cls}"><img class="js-safe-img" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="${loadingAttr}" /></div>`;
  }

  function renderOpeningCollage(projects) {
    const collageEl = document.getElementById('opening-collage');
    if (!collageEl) return;

    const withPhotos = projects.filter((p) => Array.isArray(p.images) && p.images.length > 0);
    const picked = (withPhotos.length >= 3 ? withPhotos : projects).slice(0, 3);
    const restRots = [-6, 5, -2.5];
    const tapePositions = ['top-center', 'top-right', 'top-left'];

    collageEl.innerHTML = '';

    picked.forEach((project, idx) => {
      const imgSrc = Array.isArray(project.images) && project.images.length ? project.images[0] : '';
      const note = project.caption || project.title;
      const tapeColor = TAPE_COLORS[idx % TAPE_COLORS.length];

      const item = document.createElement('div');
      item.className = `collage-item collage-item--${idx + 1} js-open-item`;
      item.dataset.restRot = String(restRots[idx]);

      item.innerHTML = `
        <div class="polaroid-wrap js-open-polaroid">
          <div class="polaroid-shadow js-open-shadow" aria-hidden="true"></div>
          <span class="tape tape--${tapeColor} tape--${tapePositions[idx]} js-open-tape" aria-hidden="true"></span>
          <div class="polaroid">
            ${imgSrc
              ? `<button type="button" class="polaroid-btn js-zoom-trigger" aria-label="Perbesar foto ${escapeHtml(project.title)}">
                   ${buildMediaHtml(imgSrc, project.title, true)}
                 </button>`
              : `<div class="polaroid-media hero-thumb"><div class="polaroid-empty" aria-hidden="true"></div></div>`}
            <p class="polaroid-note">${escapeHtml(note)}</p>
          </div>
        </div>
      `;

      const zoomBtn = item.querySelector('.js-zoom-trigger');
      if (zoomBtn && imgSrc) {
        zoomBtn.addEventListener('click', () => openLightbox(project.images, note, 0));
      }

      collageEl.appendChild(item);
    });

    attachSafeImageHandlers(collageEl);
  }

  function buildSlideMarkup(project, index) {
    const layout = LAYOUTS[index % LAYOUTS.length];
    const tapeColor = TAPE_COLORS[index % TAPE_COLORS.length];
    const images = Array.isArray(project.images) ? project.images.filter(Boolean) : [];
    const tags = Array.isArray(project.tags) ? project.tags : [];
    const note = project.caption || project.title;
    const stepNum = String(index + 1).padStart(2, '0');

    const enterX = layout === 'photo-right' ? 180 : layout === 'stacked' ? 0 : -180;
    const enterRot = layout === 'photo-right' ? 11 : layout === 'stacked' ? 7 : -11;
    const restRot = layout === 'photo-right' ? 2.2 : layout === 'stacked' ? -1.4 : -2.2;
    const layoutClass = layout === 'photo-right'
      ? 'project-slide--photo-right'
      : layout === 'stacked'
        ? 'project-slide--stacked'
        : '';

    const backCardsHtml = images.slice(1, 3).map((src, bIdx) => {
      const rot = bIdx === 0 ? 5.5 : -5;
      const offsetX = bIdx === 0 ? 14 : -10;
      const offsetY = bIdx === 0 ? 12 : 16;
      return `
        <div class="stack-card stack-card--back" style="--stack-rot:${rot}deg; --stack-x:${offsetX}px; --stack-y:${offsetY}px;" aria-hidden="true">
          <div class="polaroid">
            ${buildMediaHtml(src, `${project.title} ${bIdx + 2}`)}
            <p class="polaroid-note">&nbsp;</p>
          </div>
        </div>
      `;
    }).join('');

    const frontMedia = images.length
      ? `<button type="button" class="polaroid-btn js-zoom-trigger" aria-label="Perbesar foto ${escapeHtml(project.title)}">
           ${buildMediaHtml(images[0], project.title)}
         </button>`
      : `<div class="polaroid-media"><div class="polaroid-empty" aria-hidden="true"></div></div>`;

    const slide = document.createElement('section');
    slide.className = `project-slide ${layoutClass}`;
    slide.dataset.enterX = String(enterX);
    slide.dataset.enterRot = String(enterRot);
    slide.dataset.restRot = String(restRot);

    slide.innerHTML = `
      <div class="container slide-grid">
        <div class="slide-visual">
          <div class="polaroid-wrap js-slide-polaroid">
            <div class="polaroid-shadow js-slide-shadow" aria-hidden="true"></div>
            <span class="tape tape--${tapeColor} tape--top-left js-slide-tape" aria-hidden="true"></span>
            <span class="tape tape--${tapeColor} tape--bottom-right js-slide-tape" aria-hidden="true"></span>
            <div class="polaroid-stack ${images.length > 1 ? 'polaroid-stack--multi' : ''}">
              ${backCardsHtml}
              <div class="stack-card stack-card--front">
                <div class="polaroid">
                  ${frontMedia}
                  <p class="polaroid-note">${escapeHtml(note)}</p>
                </div>
              </div>
            </div>
          </div>
          ${images.length > 0 ? `<p class="stack-hint js-slide-text">${images.length > 1 ? `${images.length} foto bertumpuk · klik untuk perbesar` : 'Klik foto untuk perbesar'}</p>` : ''}
        </div>

        <div class="slide-copy">
          <span class="slide-step js-slide-text">Project ${stepNum}</span>
          <h2 class="slide-title js-slide-text">${escapeHtml(project.title)}</h2>
          <p class="slide-desc js-slide-text">${escapeHtml(project.desc)}</p>
          <div class="tag-list js-slide-text">
            ${tags.map((tag) => `<span class="tag-chip">${escapeHtml(tag)}</span>`).join('')}
          </div>
          <div class="slide-actions js-slide-text">
            <a class="btn-primary" href="${escapeHtml(project.link)}" target="_blank" rel="noopener noreferrer">
              Lihat di GitHub ↗
            </a>
            ${project.demo ? `<a class="btn-outline" href="${escapeHtml(project.demo)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : ''}
          </div>
        </div>
      </div>
    `;

    const zoomBtn = slide.querySelector('.js-zoom-trigger');
    if (zoomBtn && images.length) {
      zoomBtn.addEventListener('click', () => openLightbox(images, note, 0));
    }

    attachSafeImageHandlers(slide);
    return slide;
  }

  /* ------------------------------------------------------------------------
     Animasi GSAP + ScrollTrigger
     ------------------------------------------------------------------------ */
  function initAnimations() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    /* Hormati prefers-reduced-motion */
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('.js-open-polaroid, .js-open-tape, .js-open-shadow, .js-slide-polaroid, .js-slide-tape, .js-slide-shadow, .js-slide-text', {
        clearProps: 'all',
        opacity: 1
      });
    });

    /* Pembuka: 3 foto jatuh lalu menempel saat halaman dibuka */
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const openItems = gsap.utils.toArray('.js-open-item');
      if (!openItems.length) return;

      const isMobile = window.innerWidth < 768;
      const dropY = isMobile ? -34 : -125;
      const openTl = gsap.timeline({ delay: 0.05 });
      openItems.forEach((item, idx) => {
        const polaroid = item.querySelector('.js-open-polaroid');
        const shadow = item.querySelector('.js-open-shadow');
        const tapes = item.querySelectorAll('.js-open-tape');
        const startDelay = idx * 0.11;
        const restRot = Number(item.dataset.restRot || 0);

        openTl.fromTo(
          polaroid,
          { y: dropY, scale: isMobile ? 1.07 : 1.14, rotation: restRot * 2.2 - 7, opacity: 0 },
          { y: 0, scale: 1, rotation: restRot, opacity: 1, duration: 0.58, ease: 'back.out(1.45)' },
          startDelay
        );

        if (shadow) {
          openTl.fromTo(
            shadow,
            { scale: 1.24, y: 22, opacity: 0.44 },
            { scale: 1, y: 0, opacity: 0.18, duration: 0.58, ease: 'power2.out' },
            startDelay
          );
        }

        if (tapes.length) {
          openTl.fromTo(
            tapes,
            { scale: 1.25, y: -8, opacity: 0 },
            { scale: 1, y: 0, opacity: 0.92, duration: 0.24, ease: 'back.out(1.8)', stagger: 0.05 },
            startDelay + 0.44
          );
        }
      });
    });

    /* Desktop (>= 768px): Slide di-pin, scrub dua arah */
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.project-slide').forEach((slide) => {
        const polaroid = slide.querySelector('.js-slide-polaroid');
        const shadow = slide.querySelector('.js-slide-shadow');
        const tapes = slide.querySelectorAll('.js-slide-tape');
        const texts = slide.querySelectorAll('.js-slide-text');

        const enterX = Number(slide.dataset.enterX || -180);
        const enterRot = Number(slide.dataset.enterRot || -11);
        const restRot = Number(slide.dataset.restRot || -2);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: slide,
            start: 'top top',
            end: '+=130%',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1
          }
        });

        tl.fromTo(
          polaroid,
          { x: enterX, y: -36, rotation: enterRot, scale: 1.15, opacity: 0 },
          { x: 0, y: 0, rotation: restRot, scale: 1, opacity: 1, duration: 1.05, ease: 'back.out(1.4)' }
        );

        if (shadow) {
          tl.fromTo(
            shadow,
            { scale: 1.25, y: 24, opacity: 0.44 },
            { scale: 1, y: 0, opacity: 0.18, duration: 1.05, ease: 'power2.out' },
            '<'
          );
        }

        if (tapes.length) {
          tl.fromTo(
            tapes,
            { scale: 1.28, y: -8, opacity: 0 },
            { scale: 1, y: 0, opacity: 0.92, duration: 0.42, stagger: 0.1, ease: 'back.out(1.7)' }
          );
        }

        tl.fromTo(
          texts,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.12, ease: 'power2.out' }
        );
      });
    });

    /* Mobile (< 768px): Tanpa pin, foto menempel saat masuk layar */
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.project-slide').forEach((slide) => {
        const polaroid = slide.querySelector('.js-slide-polaroid');
        const shadow = slide.querySelector('.js-slide-shadow');
        const tapes = slide.querySelectorAll('.js-slide-tape');
        const texts = slide.querySelectorAll('.js-slide-text');
        const restRot = Number(slide.dataset.restRot || -2);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: slide,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        });

        tl.fromTo(
          polaroid,
          { y: -28, rotation: restRot * 2.4, scale: 1.08, opacity: 0 },
          { y: 0, rotation: restRot, scale: 1, opacity: 1, duration: 0.62, ease: 'back.out(1.4)' }
        );

        if (shadow) {
          tl.fromTo(
            shadow,
            { scale: 1.18, opacity: 0.36 },
            { scale: 1, opacity: 0.18, duration: 0.62, ease: 'power2.out' },
            '<'
          );
        }

        if (tapes.length) {
          tl.fromTo(
            tapes,
            { scale: 1.2, opacity: 0 },
            { scale: 1, opacity: 0.92, duration: 0.25, stagger: 0.08 },
            '-=0.2'
          );
        }

        tl.fromTo(
          texts,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.48, stagger: 0.08, ease: 'power2.out' },
          '-=0.15'
        );
      });
    });
  }

  /* ------------------------------------------------------------------------
     Inisialisasi dari data/projects.json
     ------------------------------------------------------------------------ */
  async function initPortfolio() {
    const slidesRoot = document.getElementById('slides-root');
    if (!slidesRoot) return;

    try {
      const res = await fetch('data/projects.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const projects = await res.json();

      if (!Array.isArray(projects)) throw new Error('Format projects.json harus berupa array');

      renderOpeningCollage(projects);

      slidesRoot.innerHTML = '';
      projects.forEach((project, idx) => {
        slidesRoot.appendChild(buildSlideMarkup(project, idx));
      });
    } catch (err) {
      slidesRoot.innerHTML = `
        <section class="project-slide">
          <div class="container">
            <p class="slide-desc">Gagal memuat <code>data/projects.json</code>. Pastikan halaman dibuka melalui server lokal atau GitHub Pages.</p>
          </div>
        </section>
      `;
      console.error('Gagal memuat projects.json:', err);
    }

    initAnimations();
  }

  initPortfolio();
})();
