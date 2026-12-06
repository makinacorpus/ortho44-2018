import { describe, expect, it } from 'vitest';

import { SITE_HOST } from '../src/site.mjs';
import { loadContent } from './content.mjs';

const PAGES_DIR = 'src/pages';

const pages = loadContent(PAGES_DIR, SITE_HOST);
const bySlug = slug => pages.find(page => page.slug === slug);

describe('loadContent', () => {
  it('finds the 7 default pages and the 23 points of interest', () => {
    expect(pages.filter(page => page.templateKey === 'default-page')).toHaveLength(7);
    expect(pages.filter(page => page.templateKey === 'poi')).toHaveLength(23);
  });

  it('derives slugs from file paths, with a trailing slash', () => {
    expect(bySlug('/a-propos/').templateKey).toBe('default-page');
    expect(bySlug('/poi/garenne-lemot/').templateKey).toBe('poi');
  });

  it('replaces the {{siteHost}} token', () => {
    expect(pages.some(page => page.html.includes('{{siteHost}}'))).toBe(false);
    expect(bySlug('/a-propos/').html).toContain(SITE_HOST);
  });

  it('reads .nan coordinates as NaN', () => {
    const poi = pages.find(page => page.templateKey === 'poi'
      && Number.isNaN(page.frontmatter.lat));
    expect(poi).toBeDefined();
  });
});
