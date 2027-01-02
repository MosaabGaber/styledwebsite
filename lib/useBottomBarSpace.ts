import { useEffect, useRef } from "react";

/** While the element is fixed to the bottom of the screen, pads the page by its height so it never covers the footer. */
export function useBottomBarSpace<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const update = () => {
      const isFixed = getComputedStyle(bar).position === "fixed";
      document.body.style.paddingBottom = isFixed ? `${bar.offsetHeight}px` : "";
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      document.body.style.paddingBottom = "";
    };
  }, []);

  return ref;
}
