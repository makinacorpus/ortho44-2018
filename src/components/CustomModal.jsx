import { useEffect, useRef } from 'react';
import { Icon } from './cd44';

import styles from './CustomModal.module.scss';

const CustomModal = ({ isOpen, handleClose, label, children }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleCancel = event => {
    // Escape: let the parent decide, as it owns `isOpen`.
    event.preventDefault();
    handleClose();
  };

  // The dialog box has no padding: a click on the dialog itself is a click on the backdrop.
  const handleClick = event => event.target === event.currentTarget && handleClose();

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      aria-label={label}
      className={styles.content}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      <button
        type="button"
        onClick={handleClose}
        className={styles.closeButton}
      >
        <Icon type="cross" /><br />
        fermer
      </button>

      <div className={styles.inner}>
        {isOpen && children}
      </div>
    </dialog>
  );
};

export default CustomModal;
