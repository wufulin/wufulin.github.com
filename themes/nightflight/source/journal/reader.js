'use strict';

(() => {
  const { read, write, notify, show, t } = journal;
  const body = document.querySelector('.story .prose');
  const progress = document.querySelector('.progress');
  const outline = document.querySelector('.outline');
  const narrow = window.matchMedia('(max-width: 800px)');
  const links = [...document.querySelectorAll('.toc-link')];
  const headings = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let active = -1;

  function trackReading() {
    const rect = body.getBoundingClientRect();
    const distance = rect.height - innerHeight;
    const amount = distance > 0 ? -rect.top / distance : Number(rect.bottom <= innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, amount)) + ')';
    const current = headings.findLastIndex(h => h.getBoundingClientRect().top <= 105);
    if (active === current) return;
    links[active]?.removeAttribute('aria-current');
    active = current;
    if (current < 0) return;
    const link = links[current];
    link.setAttribute('aria-current', 'location');
    const nav = outline.querySelector('nav');
    const top = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0 || top + link.offsetHeight > nav.clientHeight) nav.scrollTop += top - nav.clientHeight / 3;
  }

  if (outline) {
    function setOutline() { outline.open = !narrow.matches; }
    setOutline();
    narrow.addEventListener('change', setOutline);
    document.addEventListener('click', event => {
      if (narrow.matches && !event.target.closest('.outline summary')) outline.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && narrow.matches && outline.open) {
        outline.open = false;
        outline.querySelector('summary').focus();
      }
    });
  }
  window.addEventListener('scroll', trackReading, { passive: true });
  window.addEventListener('resize', trackReading);
  window.addEventListener('load', trackReading);

  const smaller = document.getElementById('smaller');
  const larger = document.getElementById('larger');
  let size = Number(read('size')) || parseFloat(getComputedStyle(body).fontSize);
  function resize(delta) {
    // Retain the same paragraph (or the same line of a tall code block).
    const y = Math.min(160, innerHeight / 4);
    const anchor = delta && [...body.children].find(element => element.getBoundingClientRect().bottom > y);
    const before = anchor && anchor.getBoundingClientRect();
    size = Math.max(15, Math.min(24, size + delta));
    body.style.setProperty('--size', size + 'px');
    smaller.disabled = size === 15;
    larger.disabled = size === 24;
    if (delta) write('size', size);
    if (before && body.getBoundingClientRect().top < y) {
      const after = anchor.getBoundingClientRect();
      const fraction = before.top < y ? (y - before.top) / before.height : 0;
      const top = after.top - before.top + fraction * (after.height - before.height);
      window.scrollBy({ top, behavior: 'instant' });
    }
    trackReading();
  }
  show('.sizes');
  resize(0);
  smaller.onclick = () => resize(-1);
  larger.onclick = () => resize(1);

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      notify(t('已复制', 'Copied'));
    } catch {
      notify(t('剪贴板不可用，请手动复制', 'Clipboard unavailable. Select and copy manually.'));
    }
  }
  show('#link').onclick = () => copy(document.querySelector('link[rel=canonical]').href);
  for (const block of body.querySelectorAll('figure.highlight')) {
    const bar = document.createElement('div');
    bar.className = 'codebar';
    bar.textContent = block.classList[1] || 'code';
    const button = document.createElement('button');
    button.textContent = t('复制代码', 'Copy code');
    button.onclick = () => {
      const lines = [...block.querySelectorAll('.code pre > .line')];
      return copy(lines.map(line => line.textContent).join('\n'));
    };
    bar.append(button);
    block.prepend(bar);
  }

  const viewer = document.getElementById('viewer');
  const full = viewer.querySelector('img');
  full.onclick = () => full.classList.toggle('zoom');
  viewer.onclose = () => full.classList.remove('zoom');
  for (const image of body.querySelectorAll('img:not(a img)')) {
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', t('放大', 'Enlarge ') + (image.alt || t('图片', 'image')));
    image.tabIndex = 0;
    image.onclick = () => {
      full.src = image.src;
      full.alt = image.alt;
      viewer.showModal();
    };
    image.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        image.click();
      }
    };
  }
})();
