import React from 'react';
import PropTypes from 'prop-types';
import Content, { HTMLContent } from '../components/Content';

export const DefaultPageTemplate = ({
  title,
  content,
  contentComponent,
}) => {
  const PageContent = contentComponent || Content;

  return (
    <section className="u-site__page">
      <h2 className="u-site__title">
        {title}
      </h2>
      <PageContent className="t-md" content={content} />
    </section>
  );
};

DefaultPageTemplate.propTypes = {
  title: PropTypes.string.isRequired,
  content: PropTypes.string,
  contentComponent: PropTypes.func,
};

const DefaultPage = ({ page }) => (
  <DefaultPageTemplate
    contentComponent={HTMLContent}
    title={page.frontmatter.title}
    content={page.html}
  />
);

DefaultPage.propTypes = {
  page: PropTypes.object.isRequired,
};

export default DefaultPage;
