import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { SocialLinks } from "@/components/SocialLinks";
import { useTheme } from "@/hooks/use-theme";
import { EMAIL, NAV_LINKS } from "@/lib/site";

function Logo() {
  return (
    <Link to="/" aria-label="Ashoka Business Club home">
      <img className="site-logo" src="/brand-logo.png" alt="Ashoka Business Club" width={900} height={280} />
    </Link>
  );
}

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { key, pathname } = useLocation();
  const menuRef = useRef<HTMLDialogElement>(null);
  const current = (to: string) => (pathname === to ? ("page" as const) : undefined);

  // Any navigation closes the menu, including one that stays on the same page.
  useEffect(() => menuRef.current?.close(), [key]);

  // The menu is for small screens only; do not strand it open after a resize.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1021px)");
    const close = () => wide.matches && menuRef.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <>
      <header className="site-header">
        <Logo />
        <nav className="site-nav" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="wide" aria-current={current(link.to)}>
              {link.label}
            </Link>
          ))}
          <Link to="/what-awaits-you" className="join" aria-current={current("/what-awaits-you")}>
            Join
          </Link>
          <button type="button" className="lights" onClick={toggle}>
            {theme === "dark" ? "Lights on" : "Lights off"}
          </button>
          <button type="button" className="menu-toggle" onClick={() => menuRef.current?.showModal()}>
            Menu
          </button>
        </nav>
      </header>

      <dialog ref={menuRef} className="menu" aria-label="Menu">
        <div className="menu-top">
          <Logo />
          <button type="button" className="menu-toggle" onClick={() => menuRef.current?.close()}>
            Close
          </button>
        </div>
        <nav aria-label="All pages">
          {[{ to: "/", label: "Home" }, ...NAV_LINKS, { to: "/what-awaits-you", label: "Join the club" }].map((link) => (
            <Link key={link.to} to={link.to} aria-current={current(link.to)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <a className="more" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <SocialLinks />
      </dialog>
    </>
  );
}
