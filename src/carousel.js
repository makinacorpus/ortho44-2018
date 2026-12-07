/**
 * Promoted POI, sorted by file path. Their `order` field is left aside: the
 * published site has always listed them by file path.
 */
export const carouselItems = pages => pages
  .filter(({ templateKey, frontmatter: { promote } }) => templateKey === 'poi' && promote)
  .sort((a, b) => (a.slug < b.slug ? -1 : Number(a.slug > b.slug)));
