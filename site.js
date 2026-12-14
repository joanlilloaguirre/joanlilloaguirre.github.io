'use strict';
const filters = document.querySelector('.filters');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('[data-cat]')];
  const key = location.pathname + ':discipline';
  function show(filter) {
    if (!buttons.some(b => b.dataset.filter === filter)) filter = 'all';
    const countEl = document.querySelector('.count');
    const workPage = document.body.classList.contains('work-page');
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
    let visible = 0;
    for (const card of cards) {
      card.hidden = filter !== 'all' && !card.dataset.cat.split(' ').includes(filter);
      if (!card.hidden) visible++;
    }
    if (countEl) countEl.textContent = visible + ' of ' + cards.length + ' case studies';
    // Homepage labels follow their actual visible contents, never leave an empty group heading.
    const featured = document.querySelector('#work .featured');
    const more = document.querySelector('#work .grid');
    if (featured) {
      const anyFeatured = [...featured.querySelectorAll('[data-cat]')].some(card => !card.hidden);
      featured.hidden = !anyFeatured;
      const label = document.querySelector('#work .featured-label');
      if (label) label.hidden = !anyFeatured;
    }
    if (more) {
      const anyOther = [...more.querySelectorAll('[data-cat]')].some(card => !card.hidden);
      const label = document.querySelector('#work .more-label');
      if (label) label.hidden = !anyOther;
    }
    if (workPage) {
      const labels = [countEl, document.querySelector('.library-heading')].filter(Boolean);
      // Reset all animations in one pass so rapid filter changes cannot leave stale styles.
      for (const el of [...cards,...labels]) el.classList.remove('filter-enter');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        void filters.offsetWidth;
        cards.filter(card => !card.hidden).forEach((card, index) => {
          card.style.setProperty('--work-delay', (Math.min(index,5) * 80 + (filter === 'all' && !document.body.classList.contains('work-started') ? 440 : 0)) + 'ms');
          card.classList.add('filter-enter');
        });
        labels.forEach(el=>el.classList.add('filter-enter'));
      }
      document.body.classList.add('work-started');
    }
  }
  filters.hidden = false;
  filters.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    show(button.dataset.filter);
    try { history.replaceState({...history.state,[key]:button.dataset.filter},''); } catch {}
  });
  show(history.state?.[key]);
  addEventListener('pageshow', event => { if (event.persisted) show(history.state?.[key]); });
}
const dialog = document.querySelector('dialog');
if (dialog && dialog.showModal) {
  const canvas = dialog.querySelector('.canvas'), image = canvas.querySelector('img');
  const zoom = dialog.querySelector('.zoom'), close = dialog.querySelector('.close');
  let origin;
  function size(full) {
    canvas.classList.toggle('full',full);
    zoom.textContent = full ? 'Fit figure' : 'Actual size';
    canvas.scrollTo(0,0);
  }
  document.querySelectorAll('.enlarge').forEach(a => {
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click',e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      origin = a;
      image.src = a.href;
      image.alt = a.querySelector('img').alt;
      dialog.querySelector('strong').textContent = a.closest('figure').querySelector('h3').textContent;
      dialog.showModal(); size(false); close.focus();
    });
  });
  zoom.onclick = () => { size(!canvas.classList.contains('full')); if(canvas.classList.contains('full')) canvas.focus(); };
  close.onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
  dialog.onclose = () => origin?.focus({preventScroll:true});
}

// V4.27: scoped, replayable homepage entrance. Never leave content hidden.
(() => {
  const hero = document.querySelector('.home-page .hero-heading');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (hero && motion.matches) {
    const body = document.body;
    body.classList.add('home-intro');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.target.isConnected) { observer.unobserve(entry.target); continue; }
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('home-revealed');
          observer.unobserve(entry.target);
        }
      }, {threshold:0, rootMargin:'0px 0px -14% 0px'});
      body.querySelectorAll('.hero-bio,.hero-aside').forEach(el => observer.observe(el));
      const statsObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('home-revealed');
          statsObserver.unobserve(entry.target);
        }
      }, {threshold:0, rootMargin:'0px 0px 4% 0px'});
      body.querySelectorAll('.ticker-item').forEach(el=>statsObserver.observe(el));
      // A portable-preview route change removes the old body; release its observer.
      const cleanup = new MutationObserver(() => {
        if (!body.isConnected) { observer.disconnect(); statsObserver.disconnect(); cleanup.disconnect(); }
      });
      cleanup.observe(document.documentElement,{childList:true});
    }
  } else if (document.body.classList.contains('approach-page') && motion.matches && 'IntersectionObserver' in window) {
    const body = document.body;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('approach-revealed');
        observer.unobserve(entry.target);
      }
    }, {threshold:0, rootMargin:'0px 0px 4% 0px'});
    body.querySelectorAll('.essay').forEach(el=>observer.observe(el));
    const cleanup = new MutationObserver(()=>{if(!body.isConnected){observer.disconnect();cleanup.disconnect();}});
    cleanup.observe(document.documentElement,{childList:true});
  } else if (!hero && motion.matches && 'IntersectionObserver' in window) {
    // Preserve the existing arrival effect on non-home pages.
    const observer = new IntersectionObserver(entries => {
      let step=0;
      for (const item of entries) {
        if (!item.isIntersecting) continue;
        item.target.style.setProperty('--delay',Math.min(step++,2)*55+'ms');
        item.target.classList.add('arrive');observer.unobserve(item.target);
      }
    });
    document.querySelectorAll('.feature-card,.card,figure,.essay,.study,.music').forEach(el => {
      if (el.hidden || el.getBoundingClientRect().top >= innerHeight) observer.observe(el);
    });
  }
})();

// Acxiom case study: accessible conceptual data comparison. Other pages are unaffected.

(()=>{
  const tabs=[...document.querySelectorAll('[data-ax-tab]')];
  const panels={observed:document.getElementById('ax-panel-observed'),inferred:document.getElementById('ax-panel-inferred')};
  function activate(selected,focus=false){tabs.forEach(t=>{const active=t.dataset.axTab===selected;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;if(active&&focus)t.focus();});for(const [key,panel] of Object.entries(panels))panel.hidden=key!==selected;}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>activate(tab.dataset.axTab));tab.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;activate(tabs[n].dataset.axTab,true);});});
})();



/* V4.10: repeatable, header-aware in-page navigation, including links already in the URL.
   Uses real target positions rather than relying on hashchange or CSS scroll margins. */
(() => {
  if (window.__jlaAnchorNavigationReady) return;
  window.__jlaAnchorNavigationReady = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width:52rem)');
  const targetOffset = () => {
    const header = document.querySelector('body > header');
    if (!header) return 22;
    const position = getComputedStyle(header).position;
    return (position === 'sticky' || position === 'fixed') ? Math.ceil(header.getBoundingClientRect().height) + 24 : 22;
  };
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    // Portable preview routes use #page/section and are handled by its own router.
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const menu = link.closest('.study-nav');
    if (menu && narrow.matches) menu.open = false;
    if (location.hash !== hash) history.pushState(history.state, '', hash);
    // Closing a mobile menu changes layout; measure after that change.
    requestAnimationFrame(() => {
      const top = id === 'top' ? 0 : Math.max(0, window.scrollY + target.getBoundingClientRect().top - targetOffset());
      window.scrollTo({top, behavior:reduced.matches ? 'auto' : 'smooth'});
    });
  }, true);
})();

/* The Acxiom index follows the same mobile disclosure pattern as the bidding study. */
(() => {
  const details = document.querySelector('.ax-case:not(.fd-case) .study-nav');
  if (!details) return;
  const mq = window.matchMedia('(max-width:52rem)');
  const update = () => { details.open = !mq.matches; };
  update();
  mq.addEventListener?.('change', update);
})();


/* V4.40: native horizontal scrolling, with optional mouse drag and accessible controls.
   No wheel interception, autoplay, external library or global listeners. */
(() => {
  const gallery = document.querySelector('.about-travel-gallery');
  if (!gallery || gallery.classList.contains('is-ready')) return;
  const viewport = gallery.querySelector('.travel-viewport');
  const nav = gallery.querySelector('.travel-navigation');
  const prev = gallery.querySelector('.travel-prev');
  const next = gallery.querySelector('.travel-next');
  const progress = gallery.querySelector('.travel-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const maxScroll = () => Math.max(0, viewport.scrollWidth - viewport.clientWidth);
  function update() {
    const max = maxScroll();
    const position = Math.max(0, Math.min(max, viewport.scrollLeft));
    prev.disabled = position < 2;
    next.disabled = position >= max - 2;
    const ratio = Math.min(1, viewport.clientWidth / Math.max(1, viewport.scrollWidth));
    progress.style.setProperty('--progress-width', `${ratio * 100}%`);
    progress.style.setProperty('--progress-offset', `${max ? (position / max) * progress.clientWidth * (1-ratio) : 0}px`);
  }
  function scrollTo(x) { viewport.scrollTo({left:Math.max(0,Math.min(maxScroll(),x)),behavior:reduced.matches?'auto':'smooth'}); }
  function step(direction) { scrollTo(viewport.scrollLeft + direction * viewport.clientWidth * .72); }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewport.addEventListener('scroll', update, {passive:true});
  viewport.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    if(e.key==='Home') scrollTo(0); else if(e.key==='End') scrollTo(maxScroll()); else step(e.key==='ArrowRight'?1:-1);
  });
  let drag = null;
  viewport.addEventListener('pointerdown', e => {
    if(e.pointerType!=='mouse' || e.button!==0) return;
    drag={id:e.pointerId,x:e.clientX,left:viewport.scrollLeft,moved:false};
  });
  viewport.addEventListener('pointermove', e => {
    if(!drag || drag.id!==e.pointerId) return;
    if(!(e.buttons&1)){finish();return;}
    const dx=e.clientX-drag.x;
    if(!drag.moved && Math.abs(dx)<5)return;
    if(!drag.moved){drag.moved=true;viewport.setPointerCapture(e.pointerId);gallery.classList.add('is-dragging');}
    viewport.scrollLeft=drag.left-dx;
  });
  function finish(){if(!drag)return;const id=drag.id;drag=null;gallery.classList.remove('is-dragging');if(viewport.hasPointerCapture(id))viewport.releasePointerCapture(id);}
  for(const name of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(name,finish);
  viewport.addEventListener('pointerleave',()=>{if(drag&&!drag.moved)finish();});
  viewport.addEventListener('dragstart',e=>e.preventDefault());
  gallery.classList.add('is-ready');nav.hidden=false;
  if('ResizeObserver' in window){const ro=new ResizeObserver(update);ro.observe(viewport);const mo=new MutationObserver(()=>{if(!gallery.isConnected){ro.disconnect();mo.disconnect();}});mo.observe(document.documentElement,{childList:true});}
  update();
})();

/* V5.05 — load YouTube only when the visitor activates the poster. */
(() => {
  const player = document.querySelector('.piano-embed[data-youtube-id]');
  if (!player) return;
  const trigger = player.querySelector('.piano-youtube-link');
  if (!trigger) return;
  trigger.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const iframe = document.createElement('iframe');
    iframe.title = 'Joan Lillo Aguirre performing Scriabin’s Étude, Op. 8, No. 12';
    iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    iframe.setAttribute('allowfullscreen', '');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(player.dataset.youtubeId) + '?autoplay=1&playsinline=1';
    player.replaceChildren(iframe);
    iframe.focus({preventScroll:true});
  });
})();
