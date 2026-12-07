import React, { useId } from 'react';
import classnames from 'classnames';

import { useNavigate } from 'react-router';

import { DEFAULT_BASE, COMPARE_WITH, ALL_LAYERS } from '../settings/layers';
import GeoSearch from './GeoSearch';

import { Box, Button, ButtonContextual, Icon } from './cd44';

import classes from './MapMenu.module.scss';

const MapMenu = ({
  showMaps,
  selection,
  toggleCadastre,
  toggleDlNotice,
  handleResult,
  initialSearch,
  placeName,
  cadastre,
}) => {
  const navigate = useNavigate();
  const searchLabelId = useId();
  const compareLabelId = useId();

  return (
    <React.Fragment>
      <Box className={classes.searchBox}>
        <div className={classes.left}>
          <p id={searchLabelId}>Rechercher</p>

          <GeoSearch
            className={classes.geoSearch}
            onSelect={handleResult}
            initialSearch={initialSearch}
            inputProps={{ placeholder: placeName, 'aria-labelledby': searchLabelId }}
          />
        </div>
        <div className={classes.right}>
          <p id={compareLabelId}>Comparer 2016 avec</p>

          <div className={classes.selectWrapper}>
            <select
              aria-labelledby={compareLabelId}
              value={selection.join('-')}
              onChange={event => showMaps(...event.target.value.split('-'))}
              className={classes.select}
            >
              <option disabled>-</option>
              <option value={DEFAULT_BASE}>Aucun</option>
              {COMPARE_WITH.map(layerID => (
                <option
                  key={layerID}
                  value={[DEFAULT_BASE, layerID].join('-')}
                >{ALL_LAYERS[layerID].label || layerID}
                </option>
              ))}
            </select>
            <i className="icon icon-down" aria-hidden="true" />
          </div>
        </div>
      </Box>

      <Box className={classes.mapMenu}>
        <div>
          Cartes historiques
        </div>

        <div className={classes.buttonGroup}>
          <Button
            invert={selection[0] === '1850'}
            onClick={() => showMaps('1850')}
          >
            Cartes 1850
          </Button>
          <Button
            invert={selection[0] === 'cassini'}
            onClick={() => showMaps('cassini')}
          >
            Cartes Cassini
          </Button>
          <Button
            component="a"
            href="https://archives-numerisees.loire-atlantique.fr/chercher/cadastre-plans-et-matrices"
            target="_blank"
            rel="noopener noreferrer"
            title="Consulter les plans du cadastre napoléonien aux Archives départementales - nouvelle fenêtre"
          >
            Cadastre Napoléonien
          </Button>
        </div>

        <div className={classes.buttonGroup}>
          <ButtonContextual
            className={classnames(classes.cadastre, { [classes.cadastreEnabled]: cadastre })}
            iconBefore={<Icon type="map" />}
            iconAfter={false}
            onClick={() => toggleCadastre()}
          >
            Cadastre
          </ButtonContextual>

          <ButtonContextual
            iconBefore={<Icon type="flux" />}
            iconAfter={false}
            onClick={() => navigate('/serveur-wms')}
            title="Fonction permettant d'accéder au serveur WMS du site."
          >
            Flux WMS
          </ButtonContextual>

          <ButtonContextual
            iconBefore={<Icon type="file" />}
            iconAfter={false}
            onClick={toggleDlNotice}
            title="Fonction permettant de télécharger les images en haute résolution, avec leurs coordonnées."
          >
            Exporter l'image
          </ButtonContextual>
        </div>
      </Box>
    </React.Fragment>
  );
};

export default MapMenu;
