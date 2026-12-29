import { Link } from "react-router-dom";
import { SocialLinks } from "@/components/SocialLinks";
import { EMAIL, NAV_LINKS } from "@/lib/site";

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
        <SocialLinks />
        <p>
          Ashoka University
          <br />
          Plot No. 2, Rajiv Gandhi Education City,
          <br />
          Rai, Sonipat, Haryana 131029
        </p>
      </address>
      <div className="site-small">
        <p>© {new Date().getFullYear()} Ashoka Business Club. Built by students, for students.</p>
        <p>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms and conditions</Link>
        </p>
      </div>
    </footer>
  );
}
