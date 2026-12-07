import { Link } from 'react-router';

const NotFoundPage = () => (
  <section className="u-site__page">
    <h2 className="u-site__title">Page introuvable</h2>
    <p>
      Cette adresse ne correspond à aucune page du site.
      {' '}
      <Link to="/">Retour à la carte</Link>
    </p>
  </section>
);

export default NotFoundPage;
