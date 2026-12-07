import { useEffect } from 'react';

import Header from './components/Header';
import Footer from './components/Footer';
import Icons from './components/Icons';
import CustomModal from './components/CustomModal';
import './layouts/main.scss';

/**
 * Site frame. `modal`, when given, is shown in a dialog named `modalLabel`
 * over `children`, with the page background frozen.
 */
const Layout = ({ children, modal, modalLabel, onCloseModal }) => {
  const hasModal = !!modal;

  useEffect(() => {
    const overflow = hasModal ? 'hidden' : 'visible';
    document.documentElement.style.overflow = overflow;
    document.body.style.overflow = overflow;

    // Always set overflow-y to scroll so the scrollbar stays visible avoiding
    // weird jumping.
    document.documentElement.style.overflowY = 'scroll';
  }, [hasModal]);

  return (
    <div className="u-site">
      <Header />

      <main role="main" style={{ paddingTop: '1rem' }}>
        <div>
          {children}
        </div>

        <div>
          {hasModal && (
            <CustomModal isOpen handleClose={onCloseModal} label={modalLabel}>
              {modal}
            </CustomModal>
          )}
        </div>
      </main>

      <Footer />

      <Icons />
    </div>
  );
};

export default Layout;
