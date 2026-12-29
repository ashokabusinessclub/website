import { Link } from "react-router-dom";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { PartnerLogos } from "@/components/PartnerLogos";
import { useCmsContent } from "@/lib/cms";
import "./Sponsors.css";

export default function Sponsors() {
  const { sponsors } = useCmsContent();

  return (
    <>
      <PageHead title="Our partners">
        <p>The organisations that have backed our events, publications and competitions over the years.</p>
        <div className="actions">
          <Link className="btn light" to="/contact">
            Partner with us
          </Link>
        </div>
      </PageHead>
      <Paper className="partners">
        {sponsors.length > 0 && <PartnerLogos />}
        <aside className="notice">
          <h2>This space is yours</h2>
          <div>
            <p>
              We work with firms, funds and founders who want direct access to a sharp, cross-disciplinary student body.
              Write to us about sponsoring an event, a competition or an issue of the Review.
            </p>
            <Link className="btn" to="/contact">
              Get in touch
            </Link>
          </div>
        </aside>
      </Paper>
    </>
  );
}
