import { useEffect, useId, useRef, useState } from 'react';
import classnames from 'classnames';

import { getLabel } from '../helpers';
import { findPlaces, nextIndex, toWords } from './geoSearchLogic';

import './GeoSearch.scss';

const PLACES_URL = '/data/recherche/lieux.json';
const contourUrl = code => `/data/recherche/contours/${code}.json`;

let placesPromise;

/** Loads the place list once (exported by scripts/export-recherche.py). */
const loadPlaces = () => {
  if (!placesPromise) {
    placesPromise = fetch(PLACES_URL)
      .then(res => res.json())
      .then(places => places.map(([nom, type, code, coordinates, commune]) => ({
        label: getLabel({ nom, type, commune }),
        type,
        code,
        coordinates,
        // A lieu-dit's commune is searchable, to tell homonyms apart.
        words: toWords(commune ? `${nom} ${commune}` : nom),
      })))
      .catch(error => {
        placesPromise = null;
        throw error;
      });
  }
  return placesPromise;
};

/** GeoJSON geometry of a place: a point for a lieu-dit, else an outline fetched on demand. */
const loadGeometry = place => (place.coordinates
  ? Promise.resolve({ type: 'MultiPoint', coordinates: place.coordinates })
  : fetch(contourUrl(place.code)).then(res => res.json()));

/**
 * Place search field with suggestions, an ARIA combobox.
 * Class names follow react-autosuggest, which it replaces.
 */
const GeoSearch = ({ onSelect, initialSearch, inputProps, className }) => {
  const id = useId();
  const listId = `${id}-list`;
  const optionId = index => `${id}-option-${index}`;

  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [active, setActive] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // Text whose suggestions are wanted; empty when the list is closed.
  const [query, setQuery] = useState('');
  // Number of the last place chosen: an outline that arrives late for an
  // earlier choice must not move the map away from the current one.
  const lastSelection = useRef(0);

  const select = place => {
    if (typeof onSelect !== 'function') {
      return;
    }
    lastSelection.current += 1;
    const selection = lastSelection.current;
    loadGeometry(place)
      .then(geometry => selection === lastSelection.current
        && onSelect({ label: place.label, geometry }))
      .catch(error => console.error('Place outline unavailable', error));
  };

  useEffect(() => {
    if (!query) {
      return undefined;
    }
    // A slower answer for an older text must not replace the current list.
    let isStale = false;
    const timer = setTimeout(() => {
      setIsLoading(true);
      loadPlaces()
        .then(places => {
          if (!isStale) {
            setSuggestions(findPlaces(places, query));
            setActive(0);
          }
        })
        .catch(error => console.error('Place list unavailable', error))
        .finally(() => setIsLoading(false));
    }, 200);
    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const code = initialSearch && initialSearch.split('=')[1];
    if (!code) {
      return;
    }
    loadPlaces()
      .then(places => {
        const place = places.find(item => item.code === code);
        if (place) {
          select(place);
        }
      })
      .catch(error => console.error('Place list unavailable', error));
  }, [initialSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    setQuery('');
    setSuggestions([]);
  };

  const choose = place => {
    setValue(place.label);
    close();
    select(place);
  };

  const handleChange = event => {
    const text = event.target.value;
    setValue(text);
    if (text.trim()) {
      setQuery(text);
    } else {
      close();
    }
  };

  const isOpen = isFocused && suggestions.length > 0;

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (!isOpen) {
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(current => nextIndex(current, event.key, suggestions.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(suggestions[active]);
    }
  };

  return (
    <div className={classnames(className, { loading: isLoading })}>
      <div
        className={classnames('react-autosuggest__container', {
          'react-autosuggest__container--open': isOpen,
        })}
      >
        <input
          type="text"
          autoComplete="off"
          {...inputProps}
          className={classnames('react-autosuggest__input', {
            'react-autosuggest__input--open': isOpen,
            'react-autosuggest__input--focused': isFocused,
          })}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={isOpen ? optionId(active) : undefined}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        <div
          className={classnames('react-autosuggest__suggestions-container', {
            'react-autosuggest__suggestions-container--open': isOpen,
          })}
        >
          <ul id={listId} role="listbox" className="react-autosuggest__suggestions-list">
            {isOpen && suggestions.map((place, index) => (
              // The keyboard is handled by the field (aria-activedescendant).
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                // Lieux-dits have no code; the list is rebuilt on each search anyway.
                key={index}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                className={classnames('react-autosuggest__suggestion', {
                  'react-autosuggest__suggestion--highlighted': index === active,
                })}
                // Keep the focus in the field, so that blur does not close the list first.
                onMouseDown={event => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(place)}
              >
                <span>{place.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GeoSearch;
