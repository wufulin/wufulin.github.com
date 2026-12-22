'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { build } = require('esbuild');

// Keep both hexo generate and hexo server independent of a dev server or CDN.
hexo.extend.generator.register('studio', async () => {
  const { outputFiles } = await build({
    absWorkingDir: hexo.base_dir,
    entryPoints: ['studio/main.js'],
    bundle: true,
    target: 'es2020',
    minify: true,
    write: false,
    legalComments: 'inline',
  });
  const font = join(hexo.base_dir, 'node_modules/@fontsource-variable/outfit');
  return [
    {
      path: 'studio/three-license.txt',
      data: readFileSync(join(hexo.base_dir, 'node_modules/three/LICENSE'), 'utf8'),
    },
    { path: 'studio/main.js', data: outputFiles[0].text },
    { path: 'studio/outfit.woff2', data: readFileSync(join(font, 'files/outfit-latin-wght-normal.woff2')) },
    { path: 'studio/outfit-license.txt', data: readFileSync(join(font, 'LICENSE'), 'utf8') },
  ];
});
