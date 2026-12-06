import { describe, expect, it } from 'vitest';
import { pageTitle, resolvePage, shouldShowAsModal } from './routing';
import { SITE_TITLE } from './site';

const aPropos = {
  slug: '/a-propos/',
  templateKey: 'default-page',
  frontmatter: { title: 'À propos' },
  html: '',
};
const garenne = {
  slug: '/poi/garenne-lemot/',
  templateKey: 'poi',
  frontmatter: { title: 'Garenne Lemot' },
  html: '',
};
const pages = [aPropos, garenne];

describe('resolvePage', () => {
  it('finds a page with or without the trailing slash', () => {
    expect(resolvePage('/a-propos/', pages)).toBe(aPropos);
    expect(resolvePage('/a-propos', pages)).toBe(aPropos);
    expect(resolvePage('/poi/garenne-lemot', pages)).toBe(garenne);
  });

  it('returns null for an unknown path', () => {
    expect(resolvePage('/inconnue', pages)).toBeNull();
  });
});

describe('pageTitle', () => {
  it('suffixes text pages with the site name', () => {
    expect(pageTitle(aPropos)).toBe('À propos | La Loire-Atlantique vue du ciel');
  });

  it('suffixes points of interest', () => {
    expect(pageTitle(garenne)).toBe("Garenne Lemot | Point d'intérêt");
  });

  it('leaves the title out of a page that has none', () => {
    // document.title trims it to "| La Loire-Atlantique vue du ciel".
    const carousel = { slug: '/carousel/', templateKey: 'default-page', frontmatter: {}, html: '' };
    expect(pageTitle(carousel)).toBe(' | La Loire-Atlantique vue du ciel');
  });

  it('falls back to the site title', () => {
    expect(pageTitle(null)).toBe(SITE_TITLE);
  });
});

describe('shouldShowAsModal', () => {
  it('shows a page alone on direct access, even on a wide screen', () => {
    expect(shouldShowAsModal({ pathname: '/a-propos/', viewportWidth: 1400, navigatedFromApp: false })).toBe(false);
  });

  it('shows a page over the map when navigating on a wide screen', () => {
    expect(shouldShowAsModal({ pathname: '/a-propos/', viewportWidth: 1400, navigatedFromApp: true })).toBe(true);
  });

  it('shows a page alone on a narrow screen', () => {
    expect(shouldShowAsModal({ pathname: '/a-propos/', viewportWidth: 700, navigatedFromApp: true })).toBe(false);
  });

  it('never shows the map itself as a modal', () => {
    expect(shouldShowAsModal({ pathname: '/', viewportWidth: 1400, navigatedFromApp: true })).toBe(false);
  });
});
