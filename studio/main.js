import { studio } from './scene.js';
import { demos } from './demos.js';
import { music } from './music.js';
import { translate, setText, setLabel } from './language.cjs';

const $ = (selector) => document.querySelector(selector);
const canvas = $('canvas');
const dialog = $('dialog');
const entries = [...document.querySelectorAll('.pins a')];
const projects = entries.map((link) => link.dataset.pin);
const titles = new Map(entries.map((link) => [link.dataset.pin, link.textContent.trim()]));
const switches = document.querySelectorAll('.language');
const preference = 'franklin:language';
let scene,
  night = false,
  selected = '',
  returnFocus,
  heartTimer;
const previews = { flyn: $('.flyn-demo img'), karto: 'macOS' };
function display(key, value) {
  previews[key] = value;
  if (key === selected) scene?.focus(key, value);
}

function setIcon(button, zh, en, symbol) {
  setLabel(button, zh, en);
  button.querySelector('use').setAttribute('href', '#' + symbol);
}

function preferredLanguage() {
  const url = new URL(location.href);
  if (url.searchParams.get('lang') === 'zh') return 'zh-CN';
  if (url.pathname === '/en/' || url.pathname === '/en/index.html' || url.searchParams.get('lang') === 'en') return 'en';
  try {
    const saved = localStorage.getItem(preference);
    if (saved === 'en' || saved === 'zh-CN') return saved;
  } catch {
    // Browsers may disable storage. An explicit language link still works.
  }
  return /^zh\b/i.test(navigator.language) ? 'zh-CN' : 'en';
}

function languageURL(language) {
  const url = new URL(location.href);
  url.pathname = language === 'en' ? '/en/' : '/';
  if (language === 'en') url.searchParams.delete('lang');
  else url.searchParams.set('lang', 'zh');
  return url;
}

function updatePanel() {
  const english = document.documentElement.lang === 'en';
  const alternate = languageURL(english ? 'zh-CN' : 'en');
  for (const link of switches) link.href = alternate;
  if (!selected) {
    document.title = $('main h1').textContent;
    return;
  }
  document.title = titles.get(selected) + ' · Franklin';
  $('#panel-title').textContent = titles.get(selected);
  const index = projects.indexOf(selected);
  const eyebrow = $('.eyebrow');
  if (index >= 0) {
    eyebrow.textContent = (english ? 'PROJECT' : '作品') + '   /   0' + (index + 1) + '   —   03';
  } else if (selected === 'about') {
    eyebrow.textContent = english ? 'ABOUT ME' : '关于我';
  } else {
    eyebrow.textContent = english ? 'SELECTED WORK' : '精选作品';
  }
}

function switchTo(language) {
  const english = language === 'en';
  titles.set('works', english ? 'My work' : '我的作品');
  titles.set('about', english ? 'Hi, I’m Franklin.' : '我是 Franklin');
  if (language === document.documentElement.lang) return;
  translate(document, language);
  history.replaceState(history.state, '', languageURL(language));
}

for (const link of switches) {
  link.onclick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    switchTo(link.hreflang);
    updatePanel();
    try {
      localStorage.setItem(preference, document.documentElement.lang);
    } catch {
      // The current page and its URL already reflect the selection.
    }
  };
}

function route() {
  const key = location.hash.slice(1);
  selected = titles.has(key) ? key : '';
  const index = projects.indexOf(selected);
  updatePanel();
  if (!selected) {
    if (dialog.open) {
      dialog.close();
      returnFocus?.focus({ preventScroll: true });
    }
    scene?.focus(null);
    return;
  }
  if (key === 'flyn') {
    for (const image of document.querySelectorAll('.flyn-demo img[data-src]')) {
      image.onload = () => {
        if (previews.flyn === image) display('flyn', image);
      };
      image.src = image.dataset.src;
      image.removeAttribute('data-src');
    }
  }
  scene?.focus(index >= 0 ? key : null, previews[key]);
  dialog.dataset.view = index >= 0 ? 'detail' : 'menu';
  for (const section of dialog.querySelectorAll('section')) section.hidden = section.dataset.page !== key;
  $('.pager').hidden = index < 0;
  $('#next').href = '#' + projects[(index + 1) % projects.length];
  $('#prev').href = '#' + projects[(index + projects.length - 1) % projects.length];
  if (!dialog.open) {
    returnFocus = document.activeElement;
    dialog.showModal();
  } else if (document.activeElement.closest('[hidden]')) $('#close-sheet').focus();
  dialog.scrollTop = 0;
}

function home() {
  if (selected) {
    history.replaceState(null, '', location.href.split('#')[0]);
    route();
  } else {
    scene?.reset();
  }
}
function select(id, x, y) {
  if (id === 'light') {
    night = !night;
    if (night) setIcon($('#time'), '切换到黄昏', 'Switch to dusk', 'sun');
    else setIcon($('#time'), '切换到夜晚', 'Switch to night', 'moon');
    $('main').classList.toggle('night', night);
    scene?.refresh();
  } else if (id === 'sound') {
    $('#sound').click();
  } else if (id === 'notes') {
    $('#blog').click();
  } else if (id === 'cat') {
    scene.pet();
    const heart = $('.reaction');
    heart.textContent = '♥';
    heart.style.left = x + 'px';
    heart.style.top = y - 27 + 'px';
    clearTimeout(heartTimer);
    heartTimer = setTimeout(() => (heart.textContent = ''), 1450);
  } else if (titles.has(id)) {
    location.hash = id;
  }
}

$('#time').onclick = () => select('light');
$('#reset-view').onclick = home;
for (const link of document.querySelectorAll('a[href="#"]')) {
  link.onclick = (event) => {
    event.preventDefault();
    home();
  };
}
$('#close-sheet').onclick = home;
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  home();
});
dialog.onclick = (event) => {
  if (event.target === dialog) home();
};
// History entries with different paths can skip hashchange. Focus the scene only once.
window.addEventListener('popstate', () => {
  const language = preferredLanguage();
  if (language !== document.documentElement.lang) switchTo(language);
  if (location.hash.slice(1) !== selected) route();
  else updatePanel();
});
window.addEventListener('hashchange', () => {
  if (location.hash.slice(1) !== selected) route();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !dialog.open && !document.fullscreenElement) scene?.reset();
});
const full = $('#fullscreen');
if (document.fullscreenEnabled) {
  full.hidden = false;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      full.hidden = true;
    }
  };
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) setIcon(full, '退出全屏', 'Exit full screen', 'shrink');
    else setIcon(full, '进入全屏', 'Enter full screen', 'expand');
  });
}

const clock = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Shanghai',
});
function tick() {
  $('time').textContent = clock.format(new Date());
}
tick();
setInterval(tick, 10000);

switchTo(preferredLanguage());
demos(display);
music($('#sound'));
route();

function fallback() {
  scene = null;
  document.body.className = 'static';
  canvas.tabIndex = -1;
  for (const link of entries) link.removeAttribute('style');
}

const hint = $('.hint span');
const captions = {
  cat: ['摸摸小猫', 'Pet the cat'],
  about: ['认识 Franklin', 'Meet Franklin'],
  light: ['切换灯光', 'Change the lighting'],
  notes: ['阅读博客', 'Read the blog'],
  sound: ['播放或暂停音乐', 'Play or pause music'],
};
const instructions = document.documentElement.lang === 'en'
  ? [hint.dataset.other, hint.textContent]
  : [hint.textContent, hint.dataset.other];
let lastHint = instructions;
function showHint(id) {
  const caption = captions[id] || instructions;
  if (lastHint === caption) return;
  setText(hint, ...caption);
  lastHint = caption;
}
const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
if (!context) fallback();
else
  studio(canvas, context, {
    select,
    hint: showHint,
    night: () => night,
    playing: () => $('#sound').getAttribute('aria-pressed') === 'true',
    fallback,
  })
    .then((result) => {
      scene = result;
      if (projects.includes(selected)) scene.focus(selected, previews[selected]);
      document.body.className = 'ready';
    })
    .catch((error) => {
      console.error('3D studio unavailable', error);
      fallback();
    });
