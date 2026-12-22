'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const read = path => readFileSync(join('public', path), 'utf8');
const origin = 'https://wufulin.github.io/';
const posts = JSON.parse(read('content.json')).posts;
const english = JSON.parse(read('en/content.json')).posts;
const page = path => new JSDOM(read(path + 'index.html'), { url: origin + path }).window.document;

test('the same articles, images, bylines and headings survive both editions without JavaScript', () => {
  const cn = page('blog/');
  const en = page('en/blog/');
  assert.equal(cn.querySelectorAll('.card').length, posts.length);
  assert.equal(en.querySelectorAll('.card').length, posts.length);
  assert.equal(english.length, posts.length);
  for (const post of posts) {
    const path = post.path;
    const original = page(path);
    const guide = page('en/' + path);
    const item = english.find(p => p.path === 'en/' + path);
    const summary = guide.querySelector('.guide p').textContent;
    assert.ok(summary.length > 100 && /[a-z]/i.test(summary), path);
    assert.ok(item.guide.includes(summary.slice(0, 35)), path);
    assert.ok(item.text.includes(post.title), path);
    assert.equal(guide.querySelector('.lead h1').textContent, item.title);
    assert.equal(guide.documentElement.lang, 'en');
    assert.equal(guide.querySelector('#original').lang, 'zh-CN');
    assert.equal(guide.querySelector('.language').href, origin + path);
    assert.equal(original.querySelector('.language').href, origin + 'en/' + path);
    assert.ok(original.querySelector('.prose').textContent.trim().length > 100);
    assert.ok(guide.querySelector('.prose').textContent.includes(original.querySelector('.prose').textContent.trim()));
    for (const [doc, list, locale] of [[original, cn, ''], [guide, en, 'en/']]) {
      const link = list.querySelector('.card h2 a[href="/' + locale + path + '"]');
      assert.equal(link.textContent, doc.querySelector('h1').textContent);
      assert.equal(doc.querySelectorAll('h1').length, 1);
      assert.equal(doc.querySelector('link[rel=canonical]').href, link.href);
      for (const a of doc.querySelectorAll('.toc-link')) assert.ok(doc.getElementById(decodeURIComponent(a.hash.slice(1))), a.hash);
      for (const img of doc.querySelectorAll('img[src^="/"],link[rel=stylesheet]')) {
        const file = new URL(img.src || img.href).pathname;
        assert.ok(statSync(join('public', file)).size, file);
      }
    }
  }
  assert.match(page('en/2026/02/06/ai-agent/').querySelector('blockquote').textContent, /柳遵飞/);
  assert.equal(page('en/2026/02/24/30/').querySelectorAll('.prose img').length, 7);
});

test('index pages have reciprocal language links and both TypeScript spellings find both posts', () => {
  for (const prefix of ['', 'en/']) {
    for (const dir of ['categories/', 'tags/', 'archives/', 'about/', 'links/', 'timeline/']) {
      const doc = page(prefix + dir);
      assert.equal(doc.querySelector('.language').href, origin + (prefix ? '' : 'en/') + dir);
      const studio = origin + (prefix ? 'en/' : '?lang=zh');
      for (const selector of ['.brand', '.mast nav a', '.signature']) {
        assert.equal(doc.querySelector(selector).href, studio);
      }
      assert.equal(doc.querySelector('.mast nav a:nth-child(2)').href, studio + '#works');
      if (dir === 'about/') assert.equal(doc.querySelector('main a[href$="#works"]').href, studio + '#works');
      if (dir === 'timeline/') assert.ok([...doc.querySelectorAll('main a')].some(a => a.href === studio));
      for (const a of doc.querySelectorAll('main a[href^="/"]')) {
        const file = decodeURIComponent(new URL(a.href).pathname);
        assert.ok(statSync(join('public', file, file.endsWith('/') ? 'index.html' : '')).size, file);
      }
    }
    for (const name of ['TypeScript', 'typescript']) {
      const results = page(prefix + 'tags/' + name + '/').querySelectorAll('.card h2 a');
      assert.ok([...results].some(a => a.pathname.endsWith('/nanoclaw/')));
      assert.ok([...results].some(a => a.pathname.endsWith('/xhs-internal-api-chrome-cdp/')));
    }
    const agentStories = name => [...page(prefix + 'tags/' + name + '/').querySelectorAll('.card h2 a')].map(a => a.href);
    assert.ok(agentStories('AI-Agent').length > 1);
    assert.deepEqual(agentStories('AI-Agent'), agentStories('ai-agent'));
  }
});

test('both Mermaid syntaxes render offline and arrows inside Chinese subgraphs reach their nodes', () => {
  const diagrams = [];
  for (const { path } of posts) {
    const doc = page(path);
    for (const image of doc.querySelectorAll('.diagram img')) {
      const svg = Buffer.from(image.src.split(',')[1], 'base64').toString();
      assert.doesNotMatch(svg, /@import|<script/);
      diagrams.push(new JSDOM(svg, { contentType: 'image/svg+xml' }).window.document);
    }
  }
  assert.ok(diagrams.length >= 4);
  const graph = diagrams.find(doc => doc.querySelector('[data-label="动态上下文组装"]'));
  const line = graph.querySelector('[data-from="F"][data-to="G"]').getAttribute('points');
  const [x, y] = line.split(' ').at(-1).split(',').map(Number);
  const node = graph.querySelector('[data-label="相关性排序"] rect');
  assert.ok(Math.abs(y - Number(node.getAttribute('y'))) < 1, 'arrow should touch the destination box');
  const left = Number(node.getAttribute('x'));
  assert.ok(x > left && x < left + Number(node.getAttribute('width')));
});

function browser(t, path = 'blog/', options = {}) {
  const errors = [];
  const log = new VirtualConsole().on('jsdomError', e => errors.push(e.message));
  const { window } = new JSDOM(read(path + 'index.html'), {
    url: origin + path, runScripts: 'outside-only', virtualConsole: log,
  });
  const get = selector => window.document.querySelector(selector);
  t.after(() => {
    window.close();
    assert.deepEqual(errors, []);
  });
  window.matchMedia = () => ({ matches: true, addEventListener() {} });
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () { this.open = false; };
  if (options.saved) window.localStorage.setItem('journal:stars', options.saved);
  if (options.blocked) Object.defineProperty(window, 'localStorage', { get() { throw new Error('Disabled'); } });
  if (get('.prose')) get('.prose').style.fontSize = '18px';
  window.eval(read('journal/journal.js') + (get('.story') ? '\n' + read('journal/reader.js') : ''));
  return { window, get };
}

test('layout, saved stories and language switching preserve a selection, including an empty shelf', async t => {
  const { window, get } = browser(t);
  get('[data-view=list]').click();
  assert.ok(get('.cards.list'));
  assert.equal(window.localStorage.getItem('journal:view'), 'list');
  get('#theme').click();
  assert.equal(window.document.documentElement.dataset.theme, 'dark');
  get('.star').click();
  const saved = window.localStorage.getItem('journal:stars');
  const alternate = browser(t, 'en/blog/', { saved });
  assert.equal(alternate.get('.star').getAttribute('aria-pressed'), 'true');
  const changed = new Promise(resolve => window.addEventListener('hashchange', resolve, { once: true }));
  window.location.hash = '#saved';
  await changed;
  assert.equal(get('.language').href, origin + 'en/blog/#saved');
  get('.language').addEventListener('click', event => event.preventDefault());
  get('.language').click();
  assert.equal(window.localStorage.getItem('franklin:language'), 'en');
  assert.equal(window.document.querySelectorAll('.card:not([hidden])').length, 1);
  get('.card:not([hidden]) .star').click();
  assert.equal(get('.empty').hidden, false);
  assert.ok(get('#shuffle').hidden);
});

test('the star map opens real articles by pointer and keyboard even without storage', t => {
  const { window, get } = browser(t, 'en/blog/', { blocked: true });
  get('#explore').click();
  assert.ok(get('#chart').open);
  const links = [...window.document.querySelectorAll('.card h2 a')];
  get('#chart').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft' }));
  assert.equal(get('.postcard').href, links.at(-1).href);
  get('[data-turn="1"]').click();
  assert.equal(get('.postcard').href, links[0].href);
  get('.stars button:nth-of-type(3)').click();
  assert.equal(get('.postcard strong').textContent, links[2].textContent);
  get('#chart [data-dismiss]').click();
  assert.equal(get('#chart').open, false);
  get('.star').click();
  assert.equal(get('.star').getAttribute('aria-pressed'), 'true');
});

test('English search retries a failed load and finds both the guide and Chinese source as plain text', async t => {
  const { window, get } = browser(t, 'en/blog/');
  let requests = 0;
  window.fetch = async url => {
    assert.equal(url, '/en/content.json');
    requests++;
    return { ok: requests > 1, json: async () => JSON.parse(read('en/content.json')) };
  };
  await get('#search').onclick();
  assert.match(get('#finder p').textContent, /reopen/);
  get('#finder [data-dismiss]').click();
  await get('#search').onclick();
  const input = get('#finder input');
  for (const query of ['trip', '上下文工程', 'AgentScope']) {
    input.value = query;
    input.dispatchEvent(new window.Event('input'));
    assert.ok(get('.matches a[href="/en/2026/02/06/ai-agent/"]'), query);
  }
  input.value = '<img onerror=alert(1)>';
  input.dispatchEvent(new window.Event('input'));
  assert.match(get('#finder p').textContent, /No results/);
  assert.equal(get('.matches').children.length, 0);
  assert.equal(requests, 2);
});

test('reading controls adjust font bounds, open diagrams and copy the edition permalink', async t => {
  const path = 'en/2026/01/30/moltbot-memory-mechanism/';
  const { window, get } = browser(t, path);
  for (let i = 0; i < 9; i++) get('#larger').click();
  assert.equal(window.localStorage.getItem('journal:size'), '24');
  assert.ok(get('#larger').disabled);
  get('#smaller').click();
  assert.equal(get('.prose').style.getPropertyValue('--size'), '23px');
  let copied;
  window.navigator.clipboard = { writeText: async text => { copied = text; } };
  await get('#link').onclick();
  assert.equal(copied, origin + path);
  const code = get('.highlight');
  await code.querySelector('.codebar button').onclick();
  assert.equal(copied.split('\n').length, code.querySelectorAll('.gutter .line').length);
  assert.ok(copied.startsWith(code.querySelector('.code .line').textContent));
  get('.diagram img').click();
  assert.ok(get('#viewer').open);
  assert.equal(get('#viewer img').src, get('.diagram img').src);
  get('#viewer [data-dismiss]').click();
  assert.equal(get('#viewer').open, false);
});
