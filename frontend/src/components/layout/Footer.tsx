import { Link } from "react-router-dom";
import { EMAIL, INSTAGRAM_URL, LINKEDIN_URL, NAV_LINKS } from "@/lib/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <h2>Your move.</h2>
      <nav aria-label="Footer">
        <Link className="btn light" to="/what-awaits-you">
          Join the club
        </Link>
        {NAV_LINKS.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </nav>
      <address>
        <a className="more" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <a className="more" href={INSTAGRAM_URL} target="_blank" rel="noreferrer noopener">
          Instagram
        </a>
        <a className="more" href={LINKEDIN_URL} target="_blank" rel="noreferrer noopener">
          LinkedIn
        </a>
        <p>
          Ashoka University
          <br />
          Plot No. 2, Rajiv Gandhi Education City,
          <br />
          Rai, Sonipat, Haryana 131029
        </p>
      </address>
      <small>© {new Date().getFullYear()} Ashoka Business Club. Built by students, for students.</small>
    </footer>
  );
}
