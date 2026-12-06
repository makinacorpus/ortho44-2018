import { Component } from 'react';

import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.sync';
import 'leaflet-sleep';

import 'leaflet/dist/leaflet.css';
import classes from './SyncedMaps.module.scss';

import markerIcons from '../helpers/markerIcons';
import PMTilesLayer from './PMTilesLayer';

const SYNC_OPTIONS = {
  syncCursor: true,
};

const syncMaps = maps => {
  maps.forEach(map => map.invalidateSize(false));
  maps.forEach(mapA =>
    maps.forEach(mapB => {
      if (mapA !== mapB && !mapA.isSynced(mapB)) {
        mapA.sync(mapB, SYNC_OPTIONS);
      }
    }));
};

const unsyncMaps = maps => {
  maps.forEach(mapA =>
    maps.forEach(mapB => {
      if (mapA !== mapB && mapA.isSynced(mapB)) {
        mapA.unsync(mapB);
      }
    }));
};

// Default marker for GeoJSON points
const pointToLayer = (feature, latlng) => L.marker(latlng, { icon: markerIcons.default });

const AutoLayer = props => {
  const { geojson, pmtiles } = props;

  if (geojson) {
    return <GeoJSON {...props} pointToLayer={pointToLayer} />;
  }

  if (pmtiles) {
    return <PMTilesLayer {...props} />;
  }

  return <TileLayer {...props} />;
};

/** Reports the view of a map after each move, as `{ center: [lat, lng], zoom }`. */
const ViewportEvents = ({ onViewportChanged }) => {
  useMapEvents({
    moveend: ({ target: map }) => {
      if (typeof onViewportChanged !== 'function') {
        return;
      }
      const { lat, lng } = map.getCenter();
      onViewportChanged({ center: [lat, lng], zoom: map.getZoom() });
    },
  });
  return null;
};

/*
* Workaround for 1px lines appearing in some browsers due to fractional transforms
* and resulting anti-aliasing: tiles overlap by one pixel.
* https://github.com/Leaflet/Leaflet/issues/3575
*
* Past maxNativeZoom the tile level is scaled up and the extra pixel would be
* scaled too, shifting the tile content at every seam: no overlap there. Tiles
* are kept when zooming past maxNativeZoom, so the overlap is updated with the
* zoom, not only when a tile is created.
*
* GridLayer's prototype is shared by every map: patched once, on first mount.
*/
let tileOverlapPatched = false;

const patchTileOverlap = () => {
  if (tileOverlapPatched) {
    return;
  }
  tileOverlapPatched = true;

  /* eslint-disable no-underscore-dangle */
  const { _initTile: initTile, _setZoomTransforms: setZoomTransforms } = L.GridLayer.prototype;

  L.GridLayer.include({
    _initTile (tile) {
      initTile.call(this, tile);
      this._setTileOverlap(tile);
    },

    _setZoomTransforms (center, zoom) {
      setZoomTransforms.call(this, center, zoom);

      const overlap = this._tileZoom === Math.round(zoom) ? 1 : 0;
      if (overlap !== this._tileOverlap) {
        this._tileOverlap = overlap;
        Object.keys(this._tiles).forEach(key => this._setTileOverlap(this._tiles[key].el));
      }
    },

    _setTileOverlap (tile) {
      const tileSize = this.getTileSize();
      const overlap = this._tileOverlap || 0;
      tile.style.width = `${tileSize.x + overlap}px`;
      tile.style.height = `${tileSize.y + overlap}px`;
    },
  });
  /* eslint-enable no-underscore-dangle */
};


class SyncedMaps extends Component {
  mapRefs = [];

  componentDidMount () {
    patchTileOverlap();
  }

  componentDidUpdate () {
    this.syncWhenReady();
  }

  componentWillUnmount () {
    unsyncMaps(this.mapRefs.filter(Boolean));
  }

  // A MapContainer hands its Leaflet map over only once created, after its own
  // render: maps are synced when the last one arrives.
  setMapRef = index => map => {
    if (map) {
      this.mapRefs[index] = map;
      this.syncWhenReady();
    }
  };

  syncWhenReady () {
    const { maps, updateMapRef } = this.props;
    const ready = this.mapRefs.filter(Boolean);
    if (ready.length < maps.filter(map => !!map).length) {
      return;
    }

    syncMaps(ready);
    if (typeof updateMapRef === 'function') {
      updateMapRef(ready[0]);
    }
  }

  render () {
    unsyncMaps(this.mapRefs.filter(Boolean));
    this.mapRefs = [];

    const { maps, mapsProps, markers, navigate } = this.props;
    const { viewport, onViewportChanged, ...mapOptions } = mapsProps;

    return (
      <div className={classes.syncedMaps}>
        {maps.filter(map => !!map).map((map, index) => (
          <MapContainer
            key={JSON.stringify(map.layers && map.layers[0])}
            ref={this.setMapRef(index)}
            center={viewport.center}
            zoom={viewport.zoom}
            {...mapOptions}
            zoomControl={false}
          >
            <ViewportEvents onViewportChanged={onViewportChanged} />
            {map.layers && map.layers.map(layer => (
              <AutoLayer
                key={JSON.stringify(layer)}
                {...layer}
              />
            ))}
            {markers.map(({ position, title, slug, icon }) => (
              <Marker
                key={JSON.stringify(position)}
                position={position}
                icon={markerIcons[icon] || markerIcons.default}
                eventHandlers={{ click: () => (slug && navigate(slug)) }}
              >
                {title && <Tooltip><span>{title}</span></Tooltip>}
              </Marker>
            ))}
          </MapContainer>
        ))}
      </div>
    );
  }
}

export default SyncedMaps;
