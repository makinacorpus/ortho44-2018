const DefaultPage = ({ page }) => (
  <section className="u-site__page">
    <h2 className="u-site__title">
      {page.frontmatter.title}
    </h2>
    <div className="t-md" dangerouslySetInnerHTML={{ __html: page.html }} />
  </section>
);

export default DefaultPage;
