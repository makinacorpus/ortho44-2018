import { SITE_TITLE } from './site';

// Below this width, pages are shown alone instead of over the map.
const MODAL_MIN_WIDTH = 750;

const withTrailingSlash = pathname => (pathname.endsWith('/') ? pathname : `${pathname}/`);

/** Page whose slug matches the path, with or without its trailing slash. */
export const resolvePage = (pathname, pages) => {
  const slug = withTrailingSlash(pathname);
  return pages.find(page => page.slug === slug) ?? null;
};

const TITLE_SUFFIXES = {
  'default-page': 'La Loire-Atlantique vue du ciel',
  poi: "Point d'intérêt",
};

export const pageTitle = page => (page
  ? `${page.frontmatter.title ?? ''} | ${TITLE_SUFFIXES[page.templateKey]}`
  : SITE_TITLE);

/**
 * A page opens over the map only when reached from the map on a wide screen;
 * a direct access shows it alone.
 */
export const shouldShowAsModal = ({ pathname, viewportWidth, navigatedFromApp }) => pathname !== '/'
  && viewportWidth > MODAL_MIN_WIDTH
  && navigatedFromApp;
