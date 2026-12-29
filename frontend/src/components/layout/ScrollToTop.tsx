import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Where a section sits once any entrance animation on it has finished. */
function restingTop(target: HTMLElement) {
  let top = -parseFloat(getComputedStyle(target).scrollMarginTop);
  for (let element: Element | null = target; element instanceof HTMLElement; element = element.offsetParent) {
    top += element.offsetTop;
  }
  return top;
}

/** Starts new pages at the top, and takes hash links to their section. */
export function ScrollToTop(): null {
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const lastPath = useRef<string>();

  useEffect(() => {
    // Glide within a page; arrive directly on a new one.
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = samePage && !still ? "smooth" : "instant";

    if (!hash) {
      if (navigationType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    // Pages load on demand, so the section may not exist yet.
    let tries = 0;
    let frame = 0;
    const find = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        window.scrollTo({ top: restingTop(target), behavior });
        target.focus({ preventScroll: true });
      } else if (tries < 120) {
        tries += 1;
        frame = requestAnimationFrame(find);
      }
    };
    frame = requestAnimationFrame(find);
    return () => cancelAnimationFrame(frame);
  }, [hash, key, navigationType, pathname]);

  return null;
}
