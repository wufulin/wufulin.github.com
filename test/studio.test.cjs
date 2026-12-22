'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const read = (file) => readFileSync(join('public', file), 'utf8');
const home = read('index.html');
const english = read('en/index.html');
const url = 'https://wufulin.github.io/';
const projects = ['flyn', 'esp32-iphone', 'karto'];

test('the studio ships all its local assets and public links', () => {
  const { document } = new JSDOM(home, { url }).window;
  const files = [...document.querySelectorAll('[src],[data-src],link[href]')].map(
    (el) => el.dataset.src || el.getAttribute('src') || el.getAttribute('href')
  );
  for (const [, file] of read('studio/studio.css').matchAll(/url\('([^']+)'\)/g)) files.push(file);
  for (const file of files.filter((path) => path.startsWith('/'))) {
    assert.ok(statSync(join('public', file)).size > 0, file);
  }
  assert.deepEqual(
    [...document.querySelectorAll('[data-pin]')].map((link) => link.hash),
    projects.map((id) => '#' + id)
  );
  const links = [...document.links].map((link) => link.href);
  for (const project of ['Flyn', 'Karto']) assert.ok(links.includes('https://github.com/wufulin/' + project));
  assert.equal(
    links.some((link) => /github\.com\/wufulin\/esp32-iphone/i.test(link)),
    false
  );
});

test('the blog index, archives and feed still reach the original article paths', () => {
  const { document } = new JSDOM(home, { url }).window;
  const blog = document.querySelector('nav a[href="/blog/"]');
  const index = read(blog.pathname + 'index.html');
  const archives = read('archives/index.html');
  const feed = read('atom.xml');
  const entries = [...feed.matchAll(/<entry>\s*<title[^>]*>[\s\S]*?<id>([^<]+)<\/id>/g)];
  assert.ok(entries.length);
  for (const [, permalink] of entries) {
    const path = decodeURIComponent(new URL(permalink).pathname);
    assert.ok(read(path + 'index.html').includes('<article'), path);
  }
  const latest = new URL(entries[0][1]).pathname;
  for (const page of [index, archives]) assert.ok(page.includes('href="' + latest + '"'));
  assert.ok(read('2026/02/06/ai-agent/index.html').includes('AI Agent'));
});

// Execute the production bundle at the browser boundary without a GPU or a desktop.
function browser(t, path, { language = 'zh-CN', saved, blocked } = {}) {
  const errors = [];
  const log = new VirtualConsole();
  log.on('jsdomError', (err) => errors.push(err.message));
  const html = path.startsWith('en/') ? english : home;
  const dom = new JSDOM(html, { url: url + path, runScripts: 'outside-only', virtualConsole: log });
  const { window } = dom;
  t.after(() => {
    window.close();
    assert.deepEqual(errors, []);
  });
  Object.defineProperty(window.navigator, 'language', { value: language });
  if (saved) window.localStorage.setItem('franklin:language', saved);
  if (blocked) {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new window.DOMException('Storage disabled', 'SecurityError'); },
    });
  }
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  window.eval(read('studio/main.js'));
  return window;
}

test('without WebGL, a project deep link still supports all three demos and dismissal', async (t) => {
  const window = browser(t, '#flyn');
  const get = (selector) => window.document.querySelector(selector);
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(get('body.static'));
  get('#time').click();
  assert.equal(get('#time').getAttribute('aria-label'), '切换到黄昏');
  assert.ok(get('dialog').open);
  for (const [i, name] of ['tile', 'focus', 'overview'].entries()) {
    get('#layouts button:nth-child(' + (i + 1) + ')').click();
    assert.equal(get('.flyn-demo img:not([hidden])').src, url + 'studio/flyn-' + name + '.webp');
  }
  async function go(selector, expected) {
    const changed = new Promise((resolve) => window.addEventListener('hashchange', resolve, { once: true }));
    get(selector).click();
    await changed;
    assert.equal(get('section:not([hidden])').dataset.page, expected);
  }
  await go('#next', 'esp32-iphone');
  const cursor = get('.receiver i');
  get('.pad button:first-child').click();
  assert.ok(!cursor.hidden);
  assert.ok(parseFloat(cursor.style.left) < 20 && parseFloat(cursor.style.top) < 20);
  get('.pad button:last-child').click();
  assert.ok(parseFloat(cursor.style.left) > 80 && parseFloat(cursor.style.top) > 80);
  await go('#next', 'karto');
  for (const [i, format] of ['.app', '共享壳', '.apk', '.exe'].entries()) {
    get('#systems button:nth-child(' + (i + 1) + ')').click();
    assert.equal(get('#format b').textContent, format);
  }
  await go('#next', 'flyn');
  await go('#prev', 'karto');
  await go('.pager a', 'works');
  get('dialog').dispatchEvent(new window.Event('cancel', { cancelable: true }));
  assert.ok(!get('dialog').open);
  assert.equal(window.location.hash, '');
});

test('English and Chinese entry pages stand alone without scripts and link to one another', () => {
  for (const [html, lang, path] of [[home, 'zh-CN', ''], [english, 'en', 'en/']]) {
    const doc = new JSDOM(html, { url: url + path }).window.document;
    const get = (selector) => doc.querySelector(selector);
    assert.equal(doc.documentElement.lang, lang);
    assert.equal(get('link[rel=canonical]').href, url + path);
    assert.equal(get('[hreflang=en]').href, url + 'en/');
    assert.equal(get('[hreflang=zh-CN]').href, url);
    assert.equal(get('[hreflang=x-default]').href, url + 'en/');
    assert.equal(get('noscript .language').href, url + (path ? '?lang=zh' : 'en/'));
    assert.match(get('article').textContent, /Flyn[\s\S]+esp32-iphone[\s\S]+Karto/);
    for (const link of doc.querySelectorAll('article a[href^="/"], #blog')) {
      assert.ok(statSync(join('public', link.pathname, 'index.html')).size > 0);
    }
    const blog = '/' + path + 'blog/';
    assert.equal(get('#blog').pathname, blog);
    assert.equal(get('article a[href$="/about/"]').pathname, '/' + path + 'about/');
    assert.equal(get('article a[href$="/blog/"]').pathname, blog);
    assert.equal(get('.byline a[href*="github"]').href, 'https://github.com/wufulin');
    assert.equal(get('.byline a[href*="x.com"]').href, 'https://x.com/SoIBuiltIt');
    assert.equal(get('.bio p a').href, 'https://acky.dev/');
    if (lang === 'en') {
      assert.match(get('.bio').textContent, /full-stack apps, AI agents and infrastructure/);
      for (const link of doc.querySelectorAll('.language')) {
        assert.equal(link.lang, 'zh-CN');
        link.remove();
      }
      const labels = [...doc.querySelectorAll('[aria-label],[alt],[title]')].flatMap((node) =>
        [node.getAttribute('aria-label'), node.alt, node.title]
      );
      assert.doesNotMatch([doc.title, get('meta[name=description]').content, doc.body.textContent, ...labels]
        .join(' '), /\p{Script=Han}/u);
    }
  }
});

test('explicit links beat saved preferences, then browser language, with English as default', (t) => {
  const start = (path, options) => browser(t, path, options).document.documentElement.lang;
  assert.equal(start('', { language: 'fr-FR' }), 'en');
  assert.equal(start('', { language: 'zh-HK' }), 'zh-CN');
  assert.equal(start('', { language: 'en-US', saved: 'zh-CN' }), 'zh-CN');
  assert.equal(start('', { saved: 'en' }), 'en');
  assert.equal(start('en/#about', { saved: 'zh-CN' }), 'en');
  assert.equal(start('?lang=zh#works', { saved: 'en' }), 'zh-CN');
});

test('changing language preserves the link, open panel, focus, lighting and demo state', async (t) => {
  const win = browser(t, '?ref=studio#flyn', { language: 'en-GB' });
  const get = (selector) => win.document.querySelector(selector);
  const toggle = get('dialog .language');
  const canvas = get('canvas');
  assert.equal(win.location.href, url + 'en/?ref=studio#flyn');
  assert.equal(toggle.href, url + '?ref=studio&lang=zh#flyn');
  get('#time').click();
  get('#layouts button:nth-child(2)').click();
  toggle.focus();
  toggle.click();
  assert.equal(win.document.activeElement, toggle);
  assert.equal(win.location.href, url + '?ref=studio&lang=zh#flyn');
  assert.equal(win.localStorage.getItem('franklin:language'), 'zh-CN');
  assert.equal(get('#blog').pathname, '/blog/');
  assert.equal(get('#time').title, '切换到黄昏');
  assert.equal(get('#layouts [aria-pressed=true] span').textContent, '聚焦');
  assert.match(get('.flyn-demo img:not([hidden])').alt, /聚焦/);
  async function next() {
    const changed = new Promise((resolve) => win.addEventListener('hashchange', resolve, { once: true }));
    get('#next').click();
    await changed;
  }
  await next();
  get('.pad button:nth-child(6)').click();
  toggle.click();
  assert.equal(get('#blog').pathname, '/en/blog/');
  assert.equal(get('#touch-status').textContent, 'Simulated tap · Row 2, column 3');
  assert.equal(get('.pad [aria-pressed=true]').textContent, '6');
  assert.equal(get('#time').getAttribute('aria-label'), 'Switch to dusk');
  assert.ok(get('main.night'));
  assert.equal(win.location.href, url + 'en/?ref=studio#esp32-iphone');
  await next();
  get('#systems button:nth-child(2)').click();
  assert.equal(get('#format b').textContent, 'Shared shell');
  toggle.click();
  assert.equal(get('#format b').textContent, '共享壳');
  assert.equal(get('#systems [aria-pressed=true]').textContent, 'iOS');
  assert.equal(get('canvas'), canvas);
  assert.ok(get('dialog').open);
  get('#close-sheet').click();
  assert.equal(get('header .language').href, url + 'en/?ref=studio');
  get('header .language').click();
  assert.equal(win.document.title, 'Franklin’s Studio · Wu Fulin');
  assert.equal(win.localStorage.getItem('franklin:language'), 'en');
});

test('switching works when storage is blocked and updates the selected menu title', (t) => {
  const win = browser(t, 'en/#works', { blocked: true });
  const get = (selector) => win.document.querySelector(selector);
  assert.equal(get('#panel-title').textContent, 'My work');
  get('dialog .language').click();
  assert.equal(win.location.href, url + '?lang=zh#works');
  assert.equal(get('#panel-title').textContent, '我的作品');
  assert.equal(get('link[rel=canonical]').href, url);
  get('dialog .language').click();
  assert.equal(get('link[rel=canonical]').href, url + 'en/');
  assert.equal(win.document.title, 'My work · Franklin');
});

test('cross-language history restores the project even without a hashchange event', (t) => {
  const win = browser(t, 'en/#esp32-iphone');
  const get = (selector) => win.document.querySelector(selector);
  // Traversing entries with different pathnames can fire popstate alone.
  win.history.pushState(null, '', '/?lang=zh#karto');
  win.dispatchEvent(new win.PopStateEvent('popstate'));
  assert.equal(win.document.documentElement.lang, 'zh-CN');
  assert.equal(get('section:not([hidden])').dataset.page, 'karto');
  assert.equal(get('#panel-title').textContent, 'Karto');
  assert.equal(get('dialog .language').href, url + 'en/#karto');
});
