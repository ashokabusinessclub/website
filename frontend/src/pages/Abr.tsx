import { FrontPage } from "@/components/FrontPage";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { Rows } from "@/components/Rows";
import { useCmsContent } from "@/lib/cms";
import { formatDate } from "@/lib/content";
import { headline } from "@/lib/text";
import "./Abr.css";

const MONOCLE_URL = "https://themonoclebyabr.substack.com/";
const MONOCLE_EMBED_URL = "https://themonoclebyabr.substack.com/embed";

export default function Abr() {
  const { abrItems } = useCmsContent();

  return (
    <>
      <PageHead title="The Ashoka Business Review">
        <p>Research, essays and commentary, written and edited by students.</p>
        <div className="actions">
          <a className="btn light" href={MONOCLE_URL} target="_blank" rel="noreferrer noopener">
            Open The Monocle
          </a>
        </div>
      </PageHead>

      <Paper>
        <FrontPage articles={abrItems} heading="h2" />
      </Paper>

      <Paper title="The Monocle" intro="The Review's newsletter. Sign up here, or read past issues on Substack.">
        <iframe
          className="monocle"
          src={MONOCLE_EMBED_URL}
          title="The Monocle by ABR on Substack"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </Paper>

      {abrItems.length > 4 && (
        <Paper title="Everything we've published">
          <Rows
            items={abrItems.map(({ slug, data }) => ({
              to: `/abr/${slug}`,
              label: formatDate(data.date),
              title: headline(data.title),
              text: data.excerpt,
              note: data.type,
            }))}
          />
        </Paper>
      )}
    </>
  );
}
