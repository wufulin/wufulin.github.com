'use strict';

const journal = (() => {
  const en = document.documentElement.lang === 'en';
  const t = (chinese, english) => en ? english : chinese;
  const get = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const show = (selector) => {
    const element = get(selector);
    element.hidden = false;
    return element;
  };
  let timer;
  function notify(message) {
    const status = get('.toast');
    status.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 2000);
  }

  function read(key) {
    try { return localStorage.getItem('journal:' + key); }
    catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem('journal:' + key, value); }
    catch { notify(t('浏览器未允许保存，只在本页有效', 'Storage blocked. Changes apply to this page only.')); }
  }

  const language = get('.language');
  language.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try { localStorage.setItem('franklin:language', language.lang); }
    catch { /* The link still selects the language when storage is disabled. */ }
  });

  const theme = show('#theme');
  function updateTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const label = dark ? t('切换至黄昏', 'Switch to dusk') : t('切换至夜晚', 'Switch to night');
    theme.setAttribute('aria-label', label);
    theme.title = label;
  }
  theme.onclick = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    write('theme', root.dataset.theme);
    updateTheme();
  };
  updateTheme();

  for (const dialog of all('dialog')) {
    dialog.querySelector('[data-dismiss]').onclick = () => dialog.close();
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }

  // Search is the only feature that loads a separate data file.
  const finder = get('#finder');
  const input = finder.querySelector('input');
  const status = finder.querySelector('p');
  const results = get('.matches');
  let posts;
  function highlight(parent, text, query) {
    const index = query ? text.toLowerCase().indexOf(query) : -1;
    if (index === -1) {
      parent.textContent = text;
      return;
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + query.length);
    parent.append(text.slice(0, index), mark, text.slice(index + query.length));
  }
  function search() {
    if (!posts) return;
    const query = input.value.trim().toLowerCase();
    const matches = [];
    for (const post of posts) {
      const labels = [...post.categories, ...post.tags].map(item => item.name).join(' · ');
      const fields = [post.title, labels, post.guide || '', post.text];
      const rank = fields.findIndex(text => text.toLowerCase().includes(query));
      if (rank !== -1) matches.push({ post, rank, snippet: rank < 2 ? labels : fields[rank] });
    }
    matches.sort((a, b) => a.rank - b.rank);
    const count = matches.length;
    status.textContent = !query ? t('最近文章', 'Recent stories') : count
      ? t('找到 ' + count + ' 篇文章', count + (count === 1 ? ' result' : ' results'))
      : t('没有找到，换个词试试？', 'No results. Try another word.');
    results.replaceChildren();
    for (const { post, snippet: text } of matches) {
      const link = document.createElement('a');
      link.href = '/' + post.path;
      const title = document.createElement('strong');
      const snippet = document.createElement('span');
      highlight(title, post.title, query);
      const start = Math.max(0, text.toLowerCase().indexOf(query) - 36);
      const preview = (start ? '…' : '') + text.slice(start, start + 120);
      highlight(snippet, preview, query);
      link.append(title, snippet);
      results.append(link);
    }
    results.scrollTop = 0;
  }
  async function openSearch() {
    finder.showModal();
    input.select();
    if (!posts) {
      status.textContent = t('正在打开索引…', 'Loading search…');
      try {
        const response = await fetch(t('/content.json', '/en/content.json'));
        if (!response.ok) throw new Error('Search index unavailable');
        posts = (await response.json()).posts;
      } catch {
        status.textContent = t('暂时无法加载索引，请稍后重新打开搜索。', 'Couldn’t load search. Close and reopen to try again.');
        return;
      }
    }
    search();
  }
  show('#search').onclick = openSearch;
  input.oninput = search;
  input.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === 'Enter') results.firstElementChild?.click();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      results.firstElementChild?.focus();
    }
  };
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!get('dialog[open]')) openSearch();
    }
  });

  const cards = all('.card');
  const buttons = all('[data-save]');
  function savedArticles() {
    try { return new Set(JSON.parse(read('stars') || '[]')); }
    catch { return new Set(); }
  }
  let favorites = savedArticles();
  const onShelf = !!get('.panorama');
  if (get('#saved')) show('#saved');
  function refresh() {
    const onlySaved = onShelf && location.hash === '#saved';
    for (const button of buttons) {
      const saved = favorites.has(button.dataset.save);
      button.hidden = false;
      button.setAttribute('aria-pressed', String(saved));
      button.title = saved ? t('取消收藏', 'Unsave') : t('收藏文章', 'Save');
      const card = button.closest('.card');
      const title = card?.querySelector('h2') || get('.story h1');
      button.setAttribute('aria-label', button.title + ' “' + title.textContent + '”');
      if (card) card.hidden = onlySaved && !saved;
    }
    if (!onShelf) return;
    const index = get('.shelf nav a');
    language.hash = onlySaved ? 'saved' : '';
    get('#saved').removeAttribute('aria-current');
    index.removeAttribute('aria-current');
    (onlySaved ? get('#saved') : index).setAttribute('aria-current', 'page');
    const empty = !cards.some(card => !card.hidden);
    get('.empty').hidden = !empty;
    get('#shuffle').hidden = empty;
    get('.views').hidden = empty;
  }
  for (const button of buttons) {
    button.onclick = () => {
      const slug = button.dataset.save;
      if (favorites.has(slug)) {
        favorites.delete(slug);
        notify(t('已取消收藏', 'Removed from saved stories'));
      } else {
        favorites.add(slug);
        notify(t('已收藏到此浏览器', 'Saved in this browser'));
      }
      write('stars', JSON.stringify([...favorites]));
      refresh();
    };
  }
  refresh();
  window.addEventListener('hashchange', refresh);
  function sync() {
    favorites = savedArticles();
    refresh();
  }
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  window.addEventListener('storage', event => {
    if (event.key === 'journal:stars' || event.key === null) sync();
  });

  if (onShelf) {
    function view(mode) {
      get('.cards').classList.toggle('list', mode === 'list');
      for (const button of all('[data-view]')) {
        button.setAttribute('aria-pressed', String(button.dataset.view === mode));
      }
    }
    view(read('view') === 'list' ? 'list' : 'grid');
    for (const button of all('[data-view]')) {
      button.onclick = () => {
        view(button.dataset.view);
        write('view', button.dataset.view);
      };
    }
    get('#shuffle').onclick = () => {
      const pool = cards.filter(card => !card.hidden);
      pool[Math.floor(Math.random() * pool.length)].querySelector('h2 a').click();
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const lights = get('.lights');
      get('.panorama').onpointermove = event => {
        if (event.pointerType === 'mouse') {
          const x = (event.clientX / innerWidth - .5) * 30;
          lights.style.transform = 'translate(' + x + 'px,' + (event.clientY / 24) + 'px)';
        }
      };
    }
    if (cards.length) chart();
  }

  function chart() {
    const dialog = get('#chart');
    const stars = get('.stars');
    const ticket = get('.postcard');
    // Keep touch targets apart by using a separate constellation for each group of ten.
    const points = [[4,36],[25,29],[47,22],[94,7],[81,41],[63,87],[45,67],[29,86],[31,52],[65,28]];
    let selected = 0;
    let offset;
    function select(index) {
      selected = (index + cards.length) % cards.length;
      const start = selected - selected % points.length;
      if (start !== offset) {
        offset = start;
        stars.querySelectorAll('button').forEach(button => button.remove());
        const group = cards.slice(offset, offset + points.length);
        stars.querySelector('polyline').setAttribute('points', points.slice(0, group.length).join(' '));
        const folds = [[0,8], [6,8], [3,9]].filter(([, end]) => end < group.length);
        stars.querySelector('path').setAttribute('d', folds.map(([a, b]) => 'M' + points[a] + 'L' + points[b]).join(' '));
        group.forEach((card, i) => {
          const button = document.createElement('button');
          button.dataset.number = String(offset + i + 1).padStart(2, '0');
          button.setAttribute('aria-label', card.querySelector('h2').textContent);
          button.style.left = points[i][0] + '%';
          button.style.top = points[i][1] + '%';
          button.onclick = () => select(offset + i);
          button.onpointerenter = event => {
            if (event.pointerType === 'mouse' && offset + i !== selected) select(offset + i);
          };
          stars.append(button);
        });
      }
      stars.querySelectorAll('button').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(offset + i === selected));
      });
      const card = cards[selected];
      const beacon = stars.querySelector('.beacon');
      beacon.style.left = points[selected - offset][0] + '%';
      beacon.style.top = points[selected - offset][1] + '%';
      const title = card.querySelector('h2 a');
      const name = document.createElement('strong');
      name.textContent = title.textContent;
      ticket.href = title.href;
      ticket.querySelector('.destination').replaceChildren(
        card.querySelector('.art').cloneNode(true), card.querySelector('time').cloneNode(true), name
      );
      if (dialog.open && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        ticket.animate([{ opacity: .65, transform: 'translateY(6px) rotate(4deg)' }, {}], { duration: 240, easing: 'ease-out' });
      }
      get('.orbit output').textContent = (selected + 1) + ' / ' + cards.length;
    }
    for (const turn of all('[data-turn]')) turn.onclick = () => select(selected + Number(turn.dataset.turn));
    dialog.onkeydown = event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        const focused = stars.contains(document.activeElement);
        select(selected + (event.key === 'ArrowRight' ? 1 : -1));
        if (focused) stars.querySelector('[aria-pressed=true]').focus();
      }
    };
    show('#explore').onclick = () => {
      select(selected);
      dialog.showModal();
    };
  }
  return { read, write, notify, show, t };
})();
