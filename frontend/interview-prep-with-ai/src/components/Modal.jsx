import { useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";

export default function Modal({ children, isOpen, onClose, title, hideHeader }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog className="form-dialog" ref={dialogRef} aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog-content">
        {!hideHeader && <h2 className="dialog-title">{title}</h2>}
        <button type="button" className="icon-button dialog-close" aria-label="Close dialog" onClick={onClose}>
          <LuX aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
