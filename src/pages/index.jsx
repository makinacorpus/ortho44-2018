import React from 'react';
import bbox from '@turf/bbox';
import { debounce, isEqual } from 'lodash';
import classnames from 'classnames';

import SyncedMaps from '../components/SyncedMaps';
import MapMenu from '../components/MapMenu';
import MapActions from '../components/MapActions';
import CustomModal from '../components/CustomModal';

import { DEFAULT_BASE, ALL_LAYERS } from '../settings/layers';

import { getRandomPlace, serializeViewport, unserializeViewport, setHash, getHash } from '../helpers';
import CustomCarousel from '../components/CustomCarousel';
import { carouselItems } from '../carousel';

import classes from './index.module.scss';

export default class IndexPage extends React.Component {
  constructor (props) {
    super(props);

    this.state = {
      selection: [DEFAULT_BASE],
      roads: false,
      boundaries: true,
      boundariesData: null,
      cadastre: false,
      bgLayer: true,
      resultLayer: null,
      fullscreen: false,
      dlNotice: false,
    };

    [this.placeName, this.viewport] = getRandomPlace();
    // Pages are fixed at build time: a single list keeps the carousel observers.
    this.carouselItems = carouselItems(props.pages);

    const hash = getHash();
    if (hash) {
      if (hash.includes('=')) {
        this.initialSearch = hash;
      } else {
        const [viewportSerial, layer] = hash.split('!');
        if (ALL_LAYERS[layer]) {
          this.state.selection = [DEFAULT_BASE, layer];
        }
        this.viewport = unserializeViewport(viewportSerial) || this.viewport;
      }
    }

    this.showMaps = this.showMaps.bind(this);
    this.toggleCadastre = this.toggleCadastre.bind(this);
    this.geolocate = this.geolocate.bind(this);
    this.toggleRoads = this.toggleRoads.bind(this);
    this.toggleBoundaries = this.toggleBoundaries.bind(this);
    this.toggleFullscreen = this.toggleFullscreen.bind(this);
    this.toggleDlNotice = this.toggleDlNotice.bind(this);
    this.handleResult = this.handleResult.bind(this);
    this.handleViewportChange = debounce(this.handleViewportChange.bind(this), 100);
    this.zoomIn = this.zoomIn.bind(this);
    this.zoomOut = this.zoomOut.bind(this);
  }

  componentDidMount () {
    // Boundaries are shown by default: load them once, whatever the renders.
    fetch(ALL_LAYERS.boundaries.url)
      .then(res => res.json())
      .then(data => this.setState({ boundariesData: data }))
      .catch(error => console.error('Commune boundaries unavailable', error));
  }

  componentWillUnmount () {
    // A pending update would write the map's hash on the next page's URL.
    this.handleViewportChange.cancel();
  }

  handleResult ({ label, geometry }) {
    const geojson = {
      type: 'Feature',
      properties: {
        name: label,
      },
      geometry,
    };

    const [minX, minY, maxX, maxY] = bbox(geojson);

    this.setState({
      resultLayer: geojson,
    });

    this.firstMap
      && this.firstMap.fitBounds
      && this.firstMap.fitBounds([[minY, minX], [maxY, maxX]]);
  }

  handleViewportChange (viewport) {
    if (!isEqual(this.viewport, viewport)) {
      this.viewport = viewport;
    }
    this.updateHash();
  }

  showMaps (...IDs) {
    let selection = IDs;
    const { selection: [firstSelection] } = this.state;

    if (IDs.length === 1 && IDs[0] === firstSelection) {
      selection = [DEFAULT_BASE];
    }

    this.setState({ selection });
  }

  toggleCadastre () {
    this.setState(prevState => ({ cadastre: !prevState.cadastre }));
  }

  toggleRoads () {
    this.setState(prevState => ({ roads: !prevState.roads }));
  }

  toggleBoundaries () {
    this.setState(prevState => ({ boundaries: !prevState.boundaries }));
  }

  toggleFullscreen () {
    this.setState(prevState => ({ fullscreen: !prevState.fullscreen }));
  }

  mapsFromSelection () {
    const {
      selection,
      roads,
      cadastre,
      bgLayer,
      boundaries,
      boundariesData,
      resultLayer,
    } = this.state;

    const maps = selection.map(item => {
      const map = {
        layers: [
          ALL_LAYERS[item],
        ],
      };

      if (bgLayer) {
        map.layers.push({
          ...ALL_LAYERS.background,
          zIndex: 0,
        });
      }
      return map;
    });

    if (cadastre) {
      maps[0].layers.push({
        ...ALL_LAYERS.cadastre,
        opacity: 0.6,
      });
    }

    if (roads) {
      maps[0].layers.push(ALL_LAYERS.roads);
    }

    if (boundaries && boundariesData) {
      maps[0].layers.push({
        ...ALL_LAYERS.boundaries,
        data: boundariesData,
      });
    }

    if (resultLayer) {
      maps[0].layers.push({
        geojson: true,
        data: resultLayer,
        style: {
          fillColor: 'transparent',
          interactive: false,
        },
      });
    }

    return maps;
  }

  geolocate () {
    window.navigator.geolocation.getCurrentPosition(({ coords }) => {
        this.firstMap.setView([coords.latitude, coords.longitude], 17);
      });
  }

  updateHash () {
    const { selection: [, secondSelection] } = this.state;

    const compareWith = secondSelection;
    setHash(serializeViewport(this.viewport) + (compareWith ? `!${compareWith}` : ''));
  }

  zoomIn () {
    this.firstMap.zoomIn();
  }

  zoomOut () {
    this.firstMap.zoomOut();
  }

  toggleDlNotice (visible) {
    this.setState(prevState => ({
      dlNotice: typeof visible === 'boolean' ? visible : !prevState.dlNotice,
    }));
  }

  render () {
    const { pages, navigate } = this.props;
    const { selection, roads, boundaries, cadastre, fullscreen, dlNotice } = this.state;

    const isValidPoi = ({ templateKey, frontmatter: { lat, lng } }) => (templateKey === 'poi' && lat && lng);

    const markers = pages.filter(isValidPoi).map(({ frontmatter, slug }) => ({
      position: [frontmatter.lat, frontmatter.lng],
      title: frontmatter.title,
      slug,
      icon: frontmatter.marker_type,
    }));

    const htmlOf = id => ({ __html: pages.find(page => page.frontmatter.id === id).html });

    return (
      <React.Fragment>
        <CustomModal
          isOpen={dlNotice}
          label="Exporter l'image"
          handleClose={() => this.setState({ dlNotice: false })}
        >
          <div className="t-md">
            <div dangerouslySetInnerHTML={htmlOf('picture-export')} />
          </div>
        </CustomModal>

        <MapMenu
          selection={selection}
          showMaps={this.showMaps}
          cadastre={cadastre}
          toggleCadastre={this.toggleCadastre}
          toggleDlNotice={() => this.toggleDlNotice()}
          handleResult={this.handleResult}
          initialSearch={this.initialSearch}
          placeName={this.placeName}
        />

        <div className={classnames('c-map-layout', { 'c-map-layout--fullscreen': fullscreen })}>
          <MapActions
            geolocate={this.geolocate}
            roads={roads}
            toggleRoads={this.toggleRoads}
            boundaries={boundaries}
            toggleBoundaries={this.toggleBoundaries}
            fullscreen={fullscreen}
            toggleFullscreen={this.toggleFullscreen}
            zoomIn={this.zoomIn}
            zoomOut={this.zoomOut}
          />

          <div className="c-map-layout__synced-map">
            <SyncedMaps
              maps={this.mapsFromSelection()}
              markers={markers}
              navigate={navigate}
              updateMapRef={ref => { this.firstMap = ref; }}
              mapsProps={{
                minZoom: 9,
                attributionControl: false,
                viewport: this.viewport,
                onViewportChanged: this.handleViewportChange,
                wakeMessage: 'Toucher ou survoler pour activer le zoom',
                sleepOpacity: 1,
              }}
            />
          </div>

          <div className="c-map-layout__attributions">
            Source: Département de Loire-Atlantique - <span role="img" aria-label="copyright">©</span> IGN - clichés 2016 cofinancés par le Fonds Européen de développement régional
          </div>
        </div>

        <div className={classes.carouselWrapper}>
          <div
            className={classes.carouselHeader}
            dangerouslySetInnerHTML={htmlOf('carousel')}
          />

          <CustomCarousel items={this.carouselItems} />
        </div>
      </React.Fragment>
    );
  }
}
