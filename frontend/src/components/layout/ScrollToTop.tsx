import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Starts new pages at the top, and takes hash links to their section. */
export function ScrollToTop(): null {
  const { key, pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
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
        target.scrollIntoView({ behavior: "instant", block: "start" });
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
