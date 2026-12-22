'use strict';

const { readFileSync, readdirSync } = require('node:fs');
const { join, basename } = require('node:path');
const { stripHTML, url_for } = require('hexo-util');

const directory = join(hexo.base_dir, 'translations/en');
const articles = new Map();

hexo.extend.filter.register('before_generate', async () => {
  articles.clear();
  for (const file of readdirSync(directory).filter(file => file.endsWith('.md'))) {
    const source = join(directory, file);
    const [heading, ...lines] = readFileSync(source, 'utf8').split(/\r?\n/);
    if (!heading.startsWith('# ')) throw new Error('Missing English title in ' + file);
    const { content } = await hexo.post.render(source, { content: lines.join('\n'), lang: 'en' });
    articles.set(basename(file, '.md'), { title: heading.slice(2), content });
  }
});

function translate(name) {
  return hexo.theme.config.english[name] || name;
}

// Mirror the stock Hexo routes without adding duplicates to the Post database,
// the studio homepage, archive counts or the original Atom feed.
for (const name of ['index', 'archive', 'category', 'tag', 'post', 'page']) {
  const generate = hexo.extend.generator.get(name);
  hexo.extend.generator.register(name, async function (site) {
    const routes = await generate.call(this, site);
    if (!routes) return [];
    return routes.flatMap(route => {
      if (!route.layout) return [route];
      const page = route.data;
      const translated = articles.get(page.__post ? page.slug : page.type);
      const data = { ...page, lang: 'en', path: 'en/' + route.path };
      if (page.base) data.base = 'en/' + page.base;
      if (page.title) data.title = translated?.title || translate(page.title);
      if (page.__post) {
        data.originalTitle = page.title;
        data.guide = translated?.content;
      } else if (translated) data.content = translated.content;
      return [route, { ...route, path: data.path, data }];
    });
  });
}

hexo.extend.filter.register('template_locals', locals => {
  const en = locals.page.lang === 'en';
  locals.en = en;
  locals.t = (chinese, english) => en ? english : chinese;
  locals.label = name => en ? translate(name) : name;
  locals.storyTitle = post => en ? articles.get(post.slug)?.title || post.title : post.title;
  locals.local = path => url_for.call(hexo, (en ? 'en/' : '') + path);
  locals.original = locals.path.replace(/^en\//, '').replace(/index\.html$/, '');
  return locals;
}, 20);

hexo.extend.generator.register('english-index', site => {
  const font = join(hexo.base_dir, 'node_modules/@fontsource/caveat');
  const labels = collection => collection.map(({ name }) => ({ name: translate(name) }));
  const posts = site.posts.sort('-date').map(post => {
    const entry = articles.get(post.slug);
    const guide = stripHTML(entry?.content || '').trim();
    const body = stripHTML(post.content).replace(/\s+/g, ' ').trim();
    const text = body.startsWith(post.title) ? body : post.title + ' ' + body;
    return {
      path: 'en/' + post.path, title: entry?.title || post.title, guide, text,
      categories: labels(post.categories), tags: labels(post.tags),
    };
  });
  return [
    { path: 'en/content.json', data: JSON.stringify({ posts }) },
    { path: 'journal/caveat.woff2', data: readFileSync(join(font, 'files/caveat-latin-700-normal.woff2')) },
    { path: 'journal/caveat-license.txt', data: readFileSync(join(font, 'LICENSE')) },
  ];
});
