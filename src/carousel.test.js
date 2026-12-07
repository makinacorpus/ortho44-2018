import { describe, expect, it } from 'vitest';

import { loadContent } from '../vite-plugins/content.mjs';
import { carouselItems } from './carousel';

describe('carouselItems', () => {
  it('sorts the promoted POI by file path, whatever the input order', () => {
    const pages = loadContent('src/pages', 'example.org').reverse();
    expect(carouselItems(pages).map(page => page.frontmatter.title.trim())).toEqual([
      'Château de Châteaubriant',
      'Domaine de la Garenne Lemot',
      'Les folies Siffait',
      'Maison du lac de Grand-Lieu',
      'Musée Dobrée',
      'Pont d’Ancenis',
      'Pont de Saint-Nazaire',
      'Ponts de Thouaré',
    ]);
  });
});
