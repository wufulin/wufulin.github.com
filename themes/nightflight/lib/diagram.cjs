'use strict';

// Load the ESM renderer outside Hexo's script sandbox. Isolate each SVG's
// markers and styles in its own image, also usable in a feed reader.
module.exports = async function diagram(args, text) {
  const { renderMermaidSVG } = await import('beautiful-mermaid');
  // Non-ASCII subgraph titles otherwise collapse to the same empty ELK id.
  let group = 0;
  const source = text.replace(/^(\s*subgraph\s+)"([^"]+)"[ \t]*$/gm,
    (_, prefix, title) => prefix + 'journalGroup' + group++ + '["' + title + '"]');
  const svg = renderMermaidSVG(source, {
    font: 'Outfit', bg: '#faf5e9', fg: '#202e49', accent: '#af552e', padding: 22,
  }).replace(/@import url\('[^']+'\);/g, '');
  return '<figure class="diagram"><img alt="流程图" src="data:image/svg+xml;base64,' +
    Buffer.from(svg).toString('base64') + '"></figure>';
};
