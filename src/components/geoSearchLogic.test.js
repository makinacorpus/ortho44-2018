import { describe, expect, it } from 'vitest';

import { findPlaces, nextIndex, toWords } from './geoSearchLogic';

describe('toWords', () => {
  it('lowercases, strips diacritics and spells out ligatures', () => {
    expect(toWords('Œuvre Saint-Nazaire')).toEqual(['oeuvre', 'saint', 'nazaire']);
  });
});

describe('findPlaces', () => {
  const place = (label, type) => ({ label, type, words: toWords(label) });

  it('lists communes before lieux-dits', () => {
    const places = [
      place('La Chapelle (Nantes)', 'LIEUDIT'),
      place('La Chapelle-sur-Erdre', 'COMMUNE'),
    ];
    expect(findPlaces(places, 'chap').map(p => p.type)).toEqual(['COMMUNE', 'LIEUDIT']);
  });

  it('returns 10 places at most', () => {
    const places = Array.from({ length: 15 }, (_, i) => place(`Nantes ${i}`, 'LIEUDIT'));
    expect(findPlaces(places, 'nan')).toHaveLength(10);
  });

  it('returns nothing for an empty search', () => {
    expect(findPlaces([place('Nantes', 'COMMUNE')], ' - ')).toEqual([]);
  });
});

describe('nextIndex', () => {
  it('wraps around at both ends', () => {
    expect(nextIndex(9, 'ArrowDown', 10)).toBe(0);
    expect(nextIndex(0, 'ArrowUp', 10)).toBe(9);
  });

  it('moves by one inside the list', () => {
    expect(nextIndex(3, 'ArrowDown', 10)).toBe(4);
    expect(nextIndex(3, 'ArrowUp', 10)).toBe(2);
  });
});
