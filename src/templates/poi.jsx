import React from 'react';
import { ButtonInverted } from '../components/cd44';

import classes from './poi.module.scss';

export const PoiPageTemplate = ({
  description,
  title,
  picture,
  link,
}) => (
  <section className="u-site__page">
    <h2>{title}</h2>

    {picture
      && <img className="u-site__picture" src={picture} alt="" />}

    <p className="u-site__excerpt">
      {description}

      {link && (
        <div>
          <ButtonInverted
            component="a"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className={classes.readmore}
          >
            En savoir plus
          </ButtonInverted>
        </div>
      )}
    </p>

  </section>
);

const PoiPage = ({ page }) => <PoiPageTemplate {...page.frontmatter} />;

export default PoiPage;
