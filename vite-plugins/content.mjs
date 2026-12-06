// Reads the Markdown pages at build time and exposes them as `virtual:content`.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const VIRTUAL_ID = 'virtual:content';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

const markdownFiles = dir => readdirSync(dir, { withFileTypes: true, recursive: true })
  .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
  .map(entry => join(entry.parentPath, entry.name))
  .sort();

/** `poi/garenne-lemot.md` → `/poi/garenne-lemot/`: the URLs the site has always used. */
const slugOf = (pagesDir, file) => `/${relative(pagesDir, file).split(sep).join('/').replace(/\.md$/, '')}/`;

/**
 * Markdown pages that have a templateKey, sorted by file path.
 * @param {string} pagesDir
 * @param {string} siteHost replaces the `{{siteHost}}` token in the HTML
 * @returns {{ slug: string, templateKey: string, frontmatter: object, html: string }[]}
 */
export const loadContent = (pagesDir, siteHost) => markdownFiles(pagesDir)
  .map(file => ({ file, ...matter(readFileSync(file, 'utf8')) }))
  .filter(({ data }) => data.templateKey)
  .map(({ file, data, content }) => ({
    slug: slugOf(pagesDir, file),
    templateKey: data.templateKey,
    frontmatter: data,
    html: marked.parse(content).replaceAll('{{siteHost}}', siteHost),
  }));

/** JSON keeps NaN coordinates (POI without a position) as NaN. */
const toModule = pages => {
  const json = JSON.stringify(pages, (key, value) => (Number.isNaN(value) ? '__NaN__' : value));
  return `export default ${json.replaceAll('"__NaN__"', 'NaN')};\n`;
};

export const contentPlugin = ({ pagesDir, siteHost }) => {
  const dir = resolve(pagesDir);
  return {
    name: 'ortho44-content',
    resolveId: id => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load: id => (id === RESOLVED_ID ? toModule(loadContent(dir, siteHost)) : undefined),
    configureServer (server) {
      server.watcher.add(dir);
      const reload = file => {
        if (!file.startsWith(dir) || !file.endsWith('.md')) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      };
      ['add', 'change', 'unlink'].forEach(event => server.watcher.on(event, reload));
    },
  };
};
