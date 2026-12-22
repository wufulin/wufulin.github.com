'use strict';

hexo.extend.tag.register('mermaid', require('../lib/diagram.cjs'), { ends: true, async: true });

// Normalize Mermaid fences before Hexo's syntax highlighter consumes them.
hexo.extend.filter.register('before_post_render', (data) => {
  data.content = data.content.replace(/^```mermaid[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/gm,
    '{% mermaid %}\n$1{% endmermaid %}');
  return data;
}, 5);

// A couple of archived references were published with a literal https://...
// placeholder. Keep their titles without creating broken outbound links.
hexo.extend.filter.register('after_post_render', data => {
  data.content = data.content.replace(/<a [^>]*href="https:\/\/\.\.\.\/?"[^>]*>(.*?)<\/a>/g, '$1');
  return data;
});

hexo.extend.helper.register('journalTitle', function ({ title, category, tag, archive, year, month }) {
  if (category) return this.label(category);
  if (tag) return '#' + this.label(this.journalTags(tag).name);
  if (this.en && archive) {
    if (!year) return 'Archive';
    const stamp = new Date(year, (month || 1) - 1, 1);
    return month ? stamp.toLocaleString('en', { month: 'long', year: 'numeric' }) : year;
  }
  if (archive) return (year ? year + ' 年' + (month ? ' ' + month + ' 月' : '') : '文章归档');
  return title || this.t('夜航手记','Night Flight');
});

hexo.extend.helper.register('icon', (id) =>
  '<svg class="icon" aria-hidden="true"><use href="#i-' + id + '"/></svg>');

// Keep both old tag URLs while showing the same articles for spelling
// variants such as TypeScript and typescript, including on macOS.
const groups = new Map();
const byName = new Map();
hexo.extend.filter.register('before_generate', () => {
  groups.clear();
  byName.clear();
  hexo.locals.get('posts').sort('date', -1).each(post => {
    post.tags.each(tag => {
      const key = tag.path.toLowerCase();
      if (!groups.has(key)) groups.set(key, { name: tag.name, path: tag.path, posts: [] });
      byName.set(tag.name, groups.get(key));
      const { posts } = groups.get(key);
      if (posts.at(-1) !== post) posts.push(post);
    });
  });
});
hexo.extend.helper.register('journalTags', name => name ? byName.get(name) : [...groups.values()]);
