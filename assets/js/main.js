(() => {
  const root = document.documentElement;
  const theme = document.getElementById('theme-toggle');
  const prefersDark = matchMedia('(prefers-color-scheme: dark)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 1280px)');
  function setTheme(value) {
    root.dataset.theme = value;
    const dark = value === 'dark';
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  let savedTheme;
  try { savedTheme = localStorage.getItem('dp-theme'); } catch {}
  setTheme(savedTheme || (prefersDark.matches ? 'dark' : 'light'));
  theme.addEventListener('click', () => {
    const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(value);
    try { localStorage.setItem('dp-theme', value); } catch {}
  });

  const header = document.querySelector('header');
  const brand = header.querySelector('.brand');
  const menu = document.getElementById('site-nav');
  const menuButton = document.getElementById('menu-toggle');
  const top = document.getElementById('to-top');
  const background = [document.getElementById('main'), document.querySelector('footer'), document.querySelector('.skip'), top];
  const links = [...menu.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('#main section[id]')];
  let scrollPosition = 0;
  let menuOpen = false;
  let frame = 0;
  function lockPage() {
    scrollPosition = window.scrollY;
    document.body.style.top = `${-scrollPosition}px`;
    root.classList.add('page-locked');
  }
  function unlockPage() {
    document.body.style.removeProperty('top');
    root.classList.remove('page-locked');
    window.scrollTo({ top: scrollPosition, behavior: 'instant' });
    updateScrollControls();
  }
  function setMenu(open, restoreFocus = true) {
    if (open === menuOpen) return;
    const currentLink = open ? updateScrollControls() || links[0] : null;
    menuOpen = open;
    if (open) lockPage();
    header.classList.toggle('menu-open', open);
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuButton.textContent = open ? '×' : '☰';
    background.forEach(element => { element.inert = open; });
    if (open) {
      currentLink.focus({ preventScroll: true });
      menu.scrollTop = Math.max(0, currentLink.offsetTop - (menu.clientHeight - currentLink.offsetHeight) / 2);
    } else {
      unlockPage();
      if (restoreFocus) menuButton.focus({ preventScroll: true });
    }
  }
  menuButton.addEventListener('click', () => setMenu(!menuOpen));
  compact.addEventListener('change', () => { if (!compact.matches) setMenu(false, false); });
  header.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!menuOpen || !link) return;
    setMenu(false, false);
    const section = document.getElementById(link.hash.slice(1));
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (!menuOpen) return;
    if (event.key === 'Escape') setMenu(false);
    if (event.key !== 'Tab') return;
    if (event.shiftKey && document.activeElement === brand) {
      event.preventDefault();
      theme.focus();
    } else if (!event.shiftKey && document.activeElement === theme) {
      event.preventDefault();
      brand.focus();
    }
  });
  function updateScrollControls() {
    if (root.classList.contains('page-locked')) return;
    const shown = window.scrollY > 500;
    top.classList.toggle('show', shown);
    top.tabIndex = shown ? 0 : -1;
    const offset = header.offsetHeight + 32;
    let currentSection;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) currentSection = section;
    }
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
      currentSection = sections.at(-1);
    }
    const active = currentSection && links.find(link => link.hash === `#${currentSection.id}`);
    links.forEach(link => {
      link.classList.toggle('is-on', link === active);
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    return active;
  }
  window.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; updateScrollControls(); });
  }, { passive: true });
  window.addEventListener('resize', updateScrollControls);
  updateScrollControls();
  top.addEventListener('click', () => {
    brand.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });

  const commands = document.getElementById('setup-commands');
  const copyStatus = document.getElementById('command-copy-status');
  let copiedTimer;
  function showCopied() {
    clearTimeout(copiedTimer);
    copyStatus.textContent = 'Copied';
    copiedTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3000);
  }
  document.getElementById('copy-commands').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(commands.textContent.trim());
      showCopied();
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(commands);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          showCopied();
          return;
        }
      } catch {}
      clearTimeout(copiedTimer);
      copyStatus.textContent = 'Commands selected. Press Ctrl+C or use Copy.';
    }
  });

  const shots = [...document.querySelectorAll('.shot')];
  const filters = [...document.querySelectorAll('.filter')];
  const search = document.getElementById('shot-search');
  const count = document.getElementById('gallery-count');
  let visible = shots;
  let tag = 'all';
  function filterGallery() {
    const query = search.value.trim().toLowerCase();
    visible = shots.filter(shot => {
      const tags = shot.dataset.tags.split(/\s+/);
      const match = (tag === 'all' || tags.includes(tag)) &&
        `${shot.textContent} ${shot.dataset.tags}`.toLowerCase().includes(query);
      shot.hidden = !match;
      return match;
    });
    count.textContent = visible.length ? `${visible.length} of ${shots.length} screenshots` : 'No screenshots match your search.';
  }
  filters.forEach(button => button.addEventListener('click', () => {
    tag = button.dataset.filter;
    filters.forEach(filter => {
      filter.classList.toggle('is-on', filter === button);
      filter.setAttribute('aria-pressed', String(filter === button));
    });
    filterGallery();
  }));
  search.addEventListener('input', filterGallery);
  filterGallery();

  const viewer = document.getElementById('lightbox');
  const viewport = viewer.querySelector('.lb-viewport');
  const canvas = viewer.querySelector('.lb-canvas');
  const caption = viewer.querySelector('.lb-cap');
  const status = viewer.querySelector('.lb-status');
  const close = document.getElementById('lb-close');
  const previous = document.getElementById('lb-prev');
  const next = document.getElementById('lb-next');
  const zoomOut = document.getElementById('zoom-out');
  const zoomIn = document.getElementById('zoom-in');
  const reset = document.getElementById('zoom-reset');
  let activeIndex = 0;
  let request = 0;
  let zoom = 1;
  let image = null;
  let opener;
  let touchStart;
  let pinch;

  function updateZoom(value) {
    zoom = Math.max(1, Math.min(4, value));
    reset.textContent = `${Math.round(zoom * 100)}%`;
    reset.disabled = !image || zoom === 1;
    zoomOut.disabled = !image || zoom === 1;
    zoomIn.disabled = !image || zoom === 4;
    viewport.classList.toggle('zoomed', zoom > 1);
    if (!image) return;
    const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / (canvas.clientWidth || 1);
    const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / (canvas.clientHeight || 1);
    const fit = Math.min(viewport.clientWidth / image.naturalWidth, viewport.clientHeight / image.naturalHeight, 1);
    image.width = Math.max(1, Math.floor(image.naturalWidth * fit * zoom));
    image.height = Math.max(1, Math.floor(image.naturalHeight * fit * zoom));
    viewport.scrollTo(zoom === 1 ? 0 : centerX * canvas.clientWidth - viewport.clientWidth / 2,
      zoom === 1 ? 0 : centerY * canvas.clientHeight - viewport.clientHeight / 2);
  }

  async function show(index) {
    const total = visible.length;
    if (!total) return;
    activeIndex = (index + total) % total;
    const shot = visible[activeIndex];
    const thumbnail = shot.querySelector('img');
    const token = ++request;
    touchStart = pinch = null;
    canvas.replaceChildren();
    image = null;
    updateZoom(1);
    viewport.scrollTo(0, 0);
    previous.disabled = next.disabled = total < 2;
    caption.textContent = `${activeIndex + 1} / ${total} · ${shot.querySelector('h3').textContent}`;
    status.textContent = 'Loading screenshot…';
    status.hidden = false;
    const loaded = new Image();
    loaded.alt = thumbnail.alt;
    loaded.draggable = false;
    loaded.src = thumbnail.dataset.full;
    try {
      await loaded.decode();
      if (token !== request || !viewer.open) return;
      image = loaded;
      canvas.append(image);
      updateZoom(1);
      status.hidden = true;
      if (total > 1) {
        const neighbor = visible[(activeIndex + 1) % total].querySelector('img');
        new Image().src = neighbor.dataset.full;
      }
    } catch {
      if (token === request && viewer.open) status.textContent = 'Screenshot could not load. Close and reopen it to retry.';
    }
  }

  shots.forEach(shot => {
    const button = shot.querySelector('button');
    button.addEventListener('click', () => {
      opener = button;
      lockPage();
      viewer.showModal();
      show(visible.indexOf(shot));
      close.focus({ preventScroll: true });
    });
  });
  viewer.addEventListener('close', () => {
    request += 1;
    unlockPage();
    opener?.focus({ preventScroll: true });
  });
  close.addEventListener('click', () => viewer.close());
  previous.addEventListener('click', () => show(activeIndex - 1));
  next.addEventListener('click', () => show(activeIndex + 1));
  zoomOut.addEventListener('click', () => updateZoom(zoom - 0.5));
  zoomIn.addEventListener('click', () => updateZoom(zoom + 0.5));
  reset.addEventListener('click', () => updateZoom(1));
  new ResizeObserver(() => { if (viewer.open) updateZoom(zoom); }).observe(viewport);
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' && !previous.disabled) { event.preventDefault(); show(activeIndex - 1); }
    if (event.key === 'ArrowRight' && !next.disabled) { event.preventDefault(); show(activeIndex + 1); }
  });

  const distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  viewport.addEventListener('touchstart', event => {
    if (event.touches.length === 2 && image) {
      pinch = { distance: distance(event.touches), zoom };
      touchStart = null;
    } else if (event.touches.length === 1 && zoom === 1) {
      touchStart = event.touches[0];
    }
  }, { passive: true });
  viewport.addEventListener('touchmove', event => {
    if (!pinch?.distance || event.touches.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    updateZoom(pinch.zoom * distance(event.touches) / pinch.distance);
  }, { passive: false });
  viewport.addEventListener('touchend', event => {
    if (touchStart && zoom === 1 && !next.disabled) {
      const end = event.changedTouches[0];
      const dx = end.clientX - touchStart.clientX;
      const dy = end.clientY - touchStart.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) show(activeIndex + (dx < 0 ? 1 : -1));
    }
    touchStart = pinch = null;
  }, { passive: true });
  viewport.addEventListener('touchcancel', () => { touchStart = pinch = null; });
})();
