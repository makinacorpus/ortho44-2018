const TYPE_RANK = { COMMUNE: 0, CANTON: 1, LIEUDIT: 2 };
const MAX_SUGGESTIONS = 10;

/** Words of a text, lowercased, without diacritics, ligatures spelled out (œ → oe). */
export const toWords = text => text
  .toLowerCase()
  .replace(/œ/g, 'oe')
  .replace(/æ/g, 'ae')
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .split(/[^a-z0-9]+/)
  .filter(Boolean);

/** Places where each searched word starts a word of the name, communes first. */
export const findPlaces = (places, value) => {
  const searched = toWords(value);
  if (!searched.length) {
    return [];
  }
  const matches = place => searched.every(word => place.words.some(w => w.startsWith(word)));
  return places
    .filter(matches)
    .sort((a, b) => (TYPE_RANK[a.type] - TYPE_RANK[b.type]) || (a.label.length - b.label.length))
    .slice(0, MAX_SUGGESTIONS);
};

/** Index of the option an arrow key moves to, wrapping around at both ends. */
export const nextIndex = (current, key, count) => {
  const step = key === 'ArrowDown' ? 1 : -1;
  return (current + step + count) % count;
};
