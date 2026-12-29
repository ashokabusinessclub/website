import { Link } from "react-router-dom";
import { Markdown } from "@/components/Markdown";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { formatDate } from "@/lib/content";
import { EMAIL } from "@/lib/site";
import privacy from "../../content/legal/privacy.md?raw";
import terms from "../../content/legal/terms.md?raw";

/** Change the date whenever the wording in content/legal changes. */
const PAGES = {
  privacy: {
    title: "Privacy policy",
    intro: "What this website knows about you, which is very little.",
    updated: "2026-12-29",
    body: privacy,
    other: { to: "/terms", label: "Terms and conditions" },
  },
  terms: {
    title: "Terms and conditions",
    intro: "The rules for using this website, in plain language.",
    updated: "2026-12-29",
    body: terms,
    other: { to: "/privacy", label: "Privacy policy" },
  },
};

export default function Legal({ page }: { page: keyof typeof PAGES }) {
  const { title, intro, updated, body, other } = PAGES[page];

  return (
    <>
      <PageHead title={title}>
        <p>{intro}</p>
      </PageHead>
      <Paper>
        <div className="story">
          <Markdown>{body}</Markdown>
          <aside className="facts">
            <dl>
              <div>
                <dt>Last updated</dt>
                <dd>
                  <time dateTime={updated}>{formatDate(updated)}</time>
                </dd>
              </div>
              <div>
                <dt>Questions</dt>
                <dd className="facts-email">
                  <a className="more" href={`mailto:${EMAIL}`}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Read also</dt>
                <dd>
                  <Link className="more" to={other.to}>
                    {other.label}
                  </Link>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </Paper>
    </>
  );
}
