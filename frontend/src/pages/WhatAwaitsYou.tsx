import { Link } from "react-router-dom";
import { Board, type Square } from "@/components/Board";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { Photo } from "@/components/Photo";
import { ringFor } from "@/lib/board";
import { useCmsContent } from "@/lib/cms";
import { departmentPhoto } from "@/lib/photos";
import { NIBBL_FORM_URL, inductionForm } from "@/lib/site";
import "./WhatAwaitsYou.css";

const STEPS = [
  ["Watch for recruitment", "Applications open at the start of each semester across departments."],
  ["Apply to a department", "Tell us where you want to work and why. No business background needed."],
  ["Interview and onboard", "A short conversation, then straight into live projects with your team."],
];

const OPPORTUNITIES = [
  ["Publish real work", "Write, edit or illustrate for the Ashoka Business Review, with a byline, an editor and an actual readership."],
  ["Meet practitioners", "Sit in the room with the founders, investors, consultants and policy voices we bring to campus each semester."],
  ["Run an event end to end", "Own budgets, sponsorships, logistics and production for flagships like House of Cards."],
  ["Build commercial fluency", "Learn to read a balance sheet, size a market, build a deck and defend a thesis under questioning."],
  ["Craft and design", "Work on brand, layout, illustration and social. The club's visual identity is student-made."],
  ["Find your people", "A cross-batch, cross-major network that outlasts your time on campus, including an active alumni base."],
];

const SKILLS = [
  "Structured problem-solving and case analysis",
  "Research, sourcing and editorial judgement",
  "Public speaking, moderation and pitching",
  "Sponsorship outreach and partner management",
  "Event production under real deadlines",
  "Team leadership within a department",
];

const CORNERS: [Square, Square, Square, Square] = [
  { title: "Start here", text: "Three steps, from applying to your first project.", to: "/what-awaits-you#process", action: "See the steps" },
  { title: "Meet the team", text: "The students running the club this year.", to: "/team", action: "See the team", tone: "gold" },
  { title: "Ask us first", text: "Not sure where you fit? Write to us.", to: "/contact", action: "Contact us", tone: "band" },
  { title: "nibbl.", text: "Bake, brand and sell for the club's own dessert business.", to: "/nibbl", action: "About nibbl.", tone: "nibbl", applyUrl: NIBBL_FORM_URL },
];

/** Fills the ring if the number of departments leaves a gap in it. */
const SPARE: Square[] = [
  { title: "Full calendar", text: "Everything the club has run, in one place.", to: "/events", action: "Open the calendar", tone: "gold" },
  { title: "The Review", text: "Read what the club publishes.", to: "/abr", action: "Read it", tone: "gold" },
  { title: "Our partners", text: "The organisations that have backed our work.", to: "/sponsors", action: "See all partners", tone: "gold" },
];

export default function WhatAwaitsYou() {
  const { departments } = useCmsContent();
  const places = departments.map<Square>(({ slug, data }) => ({
    title: data.name,
    text: data.description,
    to: `/departments/${slug}`,
    action: "About the department",
    photo: departmentPhoto(slug),
    pictured: true,
    applyUrl: inductionForm(slug),
  }));
  const squares = [...places, ...SPARE].slice(0, ringFor(places.length));

  return (
    <>
      <PageHead title="Join a club that hands you the work, not a certificate">
        <p>Membership is an apprenticeship in how business is discussed, written about and done.</p>
        <div className="actions">
          <Link className="btn light" to="#induction">
            Go to the forms
          </Link>
        </div>
      </PageHead>

      <Paper
        id="departments"
        title="Pick your department"
        intro="Everything the club does is owned by a department. Choose the one that fits, or let the die choose for you."
      >
        <Board
          corners={CORNERS}
          squares={squares}
          prompt={{ title: "Where do you want to work?", text: "Pick a square to see what the department does and to apply." }}
        />
      </Paper>

      <section className="on-table apprenticeship">
        <div className="window">
          <Photo
            className="apprenticeship-photo"
            src="/uploads/abc-images/department-externals.jpg"
            alt="Club members at an evening gathering on campus"
          />
        </div>
        <div className="apprenticeship-text">
          <h2>What you get to do</h2>
          <dl>
            {OPPORTUNITIES.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Paper id="process" title="How joining works">
        <ol className="briefs thirds steps">
          {STEPS.map(([title, text]) => (
            <li key={title} className="brief">
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <div className="takeaway">
          <div>
            <h3>Skills you'll use after graduation</h3>
            <ul>
              {SKILLS.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Rooms you wouldn't otherwise be in</h3>
            <p>
              Members work directly with speakers, sponsors and alumni across consulting, finance, product, venture and
              policy. Leadership roles open each year, and department heads have real authority over budgets, calendars and
              editorial direction.
            </p>
          </div>
        </div>
      </Paper>

      <Paper id="induction" title="Application forms" intro="Submit the form for the department you want to join.">
        <div className="rows">
          {departments.map(({ slug, data }) => {
            const form = inductionForm(slug);
            return (
              <div key={slug} className="row form-row">
                <h3>
                  <Link to={`/departments/${slug}`}>{data.name}</Link>
                </h3>
                <p>{data.description}</p>
                {form ? (
                  <a
                    className="btn"
                    href={form}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`Apply to ${data.name}`}
                  >
                    Apply
                  </a>
                ) : (
                  <span>Form coming soon</span>
                )}
              </div>
            );
          })}
        </div>
      </Paper>
    </>
  );
}
