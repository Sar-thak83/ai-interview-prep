import { useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";

const Drawer = ({ isOpen, onClose, title, children }) => {
  const drawer = useRef(null);
  useEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    drawer.current.focus({ preventScroll: true });
    return () => trigger?.focus();
  }, [isOpen]);

  return (
    <div
      className="concept-drawer"
      data-open={isOpen}
      ref={drawer}
      inert={!isOpen}
      role="complementary"
      onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}
      tabIndex="-1"
      aria-labelledby="drawer-right-label"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h5
          id="drawer-right-label"
          className="flex items-center text-base font-semibold text-black"
        >
          {title}
        </h5>
        {/* Close Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close explanation"
          className="icon-button"
        >
          <LuX className="text-lg" />
        </button>
      </div>
      <div className="text-sm mx-3 mb-6">{children}</div>
    </div>
  );
};

export default Drawer;
