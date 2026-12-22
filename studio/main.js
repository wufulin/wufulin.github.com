import { studio } from './scene.js';
import { demos } from './demos.js';
import { music } from './music.js';

const $ = (selector) => document.querySelector(selector);
const canvas = $('canvas');
const dialog = $('dialog');
const entries = [...document.querySelectorAll('.pins a')];
const projects = entries.map((link) => link.dataset.pin);
const titles = new Map(entries.map((link) => [link.dataset.pin, link.textContent.trim()]));
titles.set('works', '我的作品');
titles.set('about', 'Hi, I’m Franklin.');
const originalTitle = document.title;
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

function setIcon(button, label, symbol) {
  button.title = label;
  button.setAttribute('aria-label', label);
  button.querySelector('use').setAttribute('href', '#' + symbol);
}
function route() {
  const key = location.hash.slice(1);
  selected = titles.has(key) ? key : '';
  const index = projects.indexOf(selected);
  if (!selected) {
    document.title = originalTitle;
    if (dialog.open) {
      dialog.close();
      returnFocus?.focus({ preventScroll: true });
    }
    scene?.focus(null);
    return;
  }
  document.title = titles.get(key) + ' · Franklin';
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
  $('#panel-title').textContent = titles.get(key);
  $('.eyebrow').textContent =
    index >= 0 ? 'PROJECT   /   0' + (index + 1) + '   —   03' : key === 'about' ? 'ABOUT ME' : 'SELECTED WORK';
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
    setIcon($('#time'), night ? '切换到黄昏' : '切换到夜晚', night ? 'sun' : 'moon');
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
window.addEventListener('hashchange', route);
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
    setIcon(
      full,
      document.fullscreenElement ? '退出全屏' : '进入全屏',
      document.fullscreenElement ? 'shrink' : 'expand'
    );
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
const instructions = hint.textContent;
function showHint(label = instructions) {
  if (hint.textContent !== label) hint.textContent = label;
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
