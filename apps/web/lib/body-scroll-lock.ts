let activeLocks = 0;
let previousOverflow = "";
let previousPaddingRight = "";

/** Lock document scrolling safely across nested modals, drawers, and panels. */
export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") return () => undefined;

  if (activeLocks === 0) {
    previousOverflow = document.body.style.overflow;
    previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  activeLocks += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);

    if (activeLocks === 0 && typeof document !== "undefined") {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    }
  };
}
