import { createElementObject, createTileLayerComponent, updateGridLayer, withPane } from '@react-leaflet/core';
import { PMTiles, leafletRasterLayer } from 'pmtiles';

// One PMTiles instance per archive, shared by the synced maps:
// header and directories are fetched only once.
const sources = {};

const sourceFor = url => {
  if (!sources[url]) {
    sources[url] = new PMTiles(url);
  }
  return sources[url];
};

/** Raster layer read from a PMTiles archive. */
const PMTilesLayer = createTileLayerComponent(
  ({ url, eventHandlers: _eventHandlers, ...options }, context) => createElementObject(
    leafletRasterLayer(sourceFor(url), withPane(options, context)),
    context,
  ),
  updateGridLayer,
);

export default PMTilesLayer;
