import { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import pages from 'virtual:content';

import Layout from './Layout';
import NotFound from './pages/NotFound';
import DefaultPage from './templates/default-page';
import PoiPage from './templates/poi';
import { pageTitle, resolvePage, shouldShowAsModal } from './routing';

// The map and its libraries load only when the map is shown.
const IndexPage = lazy(() => import('./pages/index'));

const TEMPLATES = {
  'default-page': DefaultPage,
  poi: PoiPage,
};

const PageView = ({ page }) => {
  const Template = page && TEMPLATES[page.templateKey];
  return Template ? <Template page={page} /> : <NotFound />;
};

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // History entry the app was loaded on: a direct access, or a reload, which
  // keeps the entry's key.
  const [entryKey] = useState(location.key);

  const isHome = location.pathname === '/';
  const page = isHome ? null : resolvePage(location.pathname, pages);
  const isModal = shouldShowAsModal({
    pathname: location.pathname,
    viewportWidth: window.innerWidth,
    navigatedFromApp: location.key !== entryKey,
  });

  useEffect(() => {
    document.title = pageTitle(page);
  }, [page]);

  // Each new page starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // The map stays at the same place in the tree when a page opens over it,
  // so that it is not mounted again.
  return (
    <Layout
      modal={isModal && <PageView page={page} />}
      modalLabel={page?.frontmatter.title}
      onCloseModal={() => navigate('/')}
    >
      {isHome || isModal
        ? (
          <Suspense fallback={null}>
            <IndexPage pages={pages} navigate={navigate} />
          </Suspense>
        )
        : <PageView page={page} />}
    </Layout>
  );
};

export default App;
