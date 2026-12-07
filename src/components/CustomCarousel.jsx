import React, { useEffect, useRef, useState } from 'react';
import classnames from 'classnames';
import { Link } from 'react-router';

import classes from './CustomCarousel.module.scss';
import { Button, ButtonContextual, Icon } from './cd44';

/**
 * One slide visible at a time in a native scroll-snap track: swipe and
 * keyboard scrolling come from the browser, the current index follows the
 * scroll position and the track height follows the current slide.
 */
const CustomCarousel = ({ className, items = [], ...props }) => {
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const [height, setHeight] = useState();

  const slides = () => Array.from(trackRef.current?.children || []);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries
        .filter(entry => entry.isIntersecting)
        .forEach(entry => setCurrent(slides().indexOf(entry.target)));
    }, { root: trackRef.current, threshold: 0.6 });
    slides().forEach(slide => observer.observe(slide));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const slide = slides()[current];
    if (!slide) return undefined;
    const observer = new ResizeObserver(() => setHeight(slide.offsetHeight));
    observer.observe(slide);
    return () => observer.disconnect();
  }, [current, items]);

  const goTo = index => {
    const track = trackRef.current;
    track.scrollTo({ left: index * track.clientWidth, behavior: 'smooth' });
  };

  const arrow = (index, type, arrowClass) => (
    <button
      type="button"
      aria-label={type === 'left' ? 'Précédent' : 'Suivant'}
      onClick={() => goTo(index)}
      className={classnames(classes.arrow, arrowClass)}
    >
      <Icon type={type} />
    </button>
  );

  return (
    <div className={classnames(className, classes.carousel)} {...props}>
      <div className={classes.track} ref={trackRef} style={{ height }}>
        {items.map(item => (
          <div className={classes.slide} key={item.frontmatter.title}>
            <img src={item.frontmatter.picture} alt="" />

            <div className={classes.slideAction}>
              <div className={classes.title}>
                {item.frontmatter.title}
              </div>

              <ButtonContextual component={Link} to={item.slug}>
                Découvrir
              </ButtonContextual>
            </div>
          </div>
        ))}
      </div>

      {current > 0 && arrow(current - 1, 'left', classes.arrowPrev)}
      {current < items.length - 1 && arrow(current + 1, 'right', classes.arrowNext)}

      <div className={classes.indicators}>
        {items.map((item, index) => (
          <Button
            key={item.frontmatter.title}
            iconAfter={false}
            aria-current={index === current}
            className={classnames(
              classes.indicator,
              { [classes.currentIndicator]: index === current },
            )}
            onClick={() => goTo(index)}
          >
            {index + 1}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default CustomCarousel;
