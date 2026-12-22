'use strict';

// Only exchange text and attributes. The canvas, audio and active demo stay mounted.
function translate(doc, language) {
  if (doc.documentElement.lang === language) return;
  doc.documentElement.lang = language;
  for (const attr of ['', 'aria-label', 'title', 'alt', 'content', 'href']) {
    const other = attr ? 'data-other-' + attr : 'data-other';
    for (const node of doc.querySelectorAll('[' + other + ']')) {
      const next = node.getAttribute(other);
      node.setAttribute(other, attr ? node.getAttribute(attr) : node.textContent);
      if (attr) node.setAttribute(attr, next);
      else node.textContent = next;
    }
  }
  doc.title = doc.querySelector('main h1').textContent;
  const english = language === 'en';
  for (const link of doc.querySelectorAll('.language')) {
    link.textContent = english ? '中' : 'EN';
    link.lang = link.hreflang = english ? 'zh-CN' : 'en';
    link.href = english ? '/?lang=zh' : '/en/';
    link.title = english ? '简体中文' : 'English';
    link.setAttribute('aria-label', link.title);
  }
}

// Keep the alternate text current when controls or demo results change.
function setText(node, zh, en) {
  const english = node.ownerDocument.documentElement.lang === 'en';
  node.textContent = english ? en : zh;
  node.dataset.other = english ? zh : en;
}

function setLabel(node, zh, en) {
  const english = node.ownerDocument.documentElement.lang === 'en';
  node.title = english ? en : zh;
  node.setAttribute('aria-label', node.title);
  node.dataset.otherTitle = node.dataset.otherAriaLabel = english ? zh : en;
}

module.exports = { translate, setText, setLabel };
