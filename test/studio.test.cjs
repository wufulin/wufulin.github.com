'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const read = (file) => readFileSync(join('public', file), 'utf8');
const home = read('index.html');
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
  for (const page of ['tags', 'categories', 'timeline', 'links', 'about']) {
    assert.match(read(page + '/index.html'), /href="\/"/);
  }
  assert.ok(read('2026/02/06/ai-agent/index.html').includes('AI Agent'));
});

// Execute the production bundle at the browser boundary without a GPU or a desktop.
function browser(t, hash) {
  const errors = [];
  const log = new VirtualConsole();
  log.on('jsdomError', (err) => errors.push(err.message));
  const dom = new JSDOM(home, { url: url + hash, runScripts: 'outside-only', virtualConsole: log });
  const { window } = dom;
  t.after(() => {
    window.close();
    assert.deepEqual(errors, []);
  });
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
