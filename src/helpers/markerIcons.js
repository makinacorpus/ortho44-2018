import L from 'leaflet';

import markerUrl from '../img/marker-icon.png';
import markerShadowUrl from '../img/marker-shadow.png';
import markerRetinaUrl from '../img/marker-icon-2x.png';

const COLORS = ['black', 'blue', 'green', 'grey', 'orange', 'red', 'violet', 'yellow'];

const images = import.meta.glob('../img/marker-icon-*.png', { eager: true, import: 'default' });

const icon = (iconUrl, iconRetinaUrl) => new L.Icon({
  ...L.Icon.Default.prototype.options,
  iconUrl,
  iconRetinaUrl,
  shadowUrl: markerShadowUrl,
});

const markerIcons = {
  default: icon(markerUrl, markerRetinaUrl),
  ...Object.fromEntries(COLORS.map(color => [
    color,
    icon(images[`../img/marker-icon-${color}.png`], images[`../img/marker-icon-2x-${color}.png`]),
  ])),
};

export default markerIcons;
