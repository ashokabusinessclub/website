import { Link } from "react-router-dom";
import { useCmsContent } from "@/lib/cms";
import { NIBBL_FORM_URL } from "@/lib/site";
import "./Nibbl.css";

const FIGURES = [
  ["₹40K+", "Revenue crossed", "Student demand alone, with no money spent on ads"],
  ["3", "Campus stalls", "Pop-ups in the busiest parts of campus"],
  ["100%", "Profit-generating", "Positive unit economics from the first drop"],
  ["Sold out", "Every single run", "Every batch baked has sold through"],
  ["10", "Student builders", "One team, from production to sales"],
];

const TEAMS = [
  ["Finance", "1–2 leads", "Ingredient costing, margins, cash flow and revenue reconciliation."],
  ["Production", "2 leads", "Recipe testing, hygiene, baking schedules and portion consistency."],
  ["Sales & Operations", "2 leads", "Stall set-up, stock, live transactions and campus crowds."],
  ["Packaging", "1 lead", "Sustainable containers, thermal packaging, seal stickers and boxes."],
  ["Marketing & Branding", "2 leads", "Drop teasers, Instagram campaigns, menu posters and word of mouth."],
  ["Strategy", "1 lead", "Menu expansion, pop-up timing, suppliers and long-term growth."],
];

function ApplyButton() {
  return (
    <a className="btn" href={NIBBL_FORM_URL} target="_blank" rel="noreferrer noopener">
      Apply for the team
    </a>
  );
}

export default function Nibbl() {
  const { nibblMenuItems } = useCmsContent();
  const available = nibblMenuItems.filter((item) => item.data.available !== false);
  const figures = [...FIGURES, [`${available.length}`, "Items on the menu", "Chilled and baked, classic and new"]];
  const menu = new Map<string, typeof nibblMenuItems>();
  for (const item of available) {
    menu.set(item.data.category, [...(menu.get(item.data.category) ?? []), item]);
  }

  return (
    <div className="nibbl-page">
      <header className="nibbl-head">
        <h1>nibbl.</h1>
        <div>
          <p className="nibbl-line">Ashoka's homemade dessert brand.</p>
          <p>
            Founded by Swastika Arora (UG2024) and Arushi Mantri (UG2024). A live, student-run dessert business that brings
            fresh small-batch baking and real operations to campus.
          </p>
          <div className="actions">
            <ApplyButton />
            <a className="more" href="#menu">
              See the menu
            </a>
          </div>
        </div>
      </header>

      <section id="menu" tabIndex={-1} className="menu-card">
        <h2>Fresh bakes and small-batch treats</h2>
        <div className="menu-columns">
          {[...menu].map(([category, items]) => (
            <div key={category}>
              <h3>{category}</h3>
              <ul>
                {items.map(({ slug, data }) => (
                  <li key={slug}>
                    <strong>{data.name}</strong>
                    {data.price && <span className="price">{data.price}</span>}
                    {data.note && <p>{data.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="nibbl-story">
        <h2>Everyone deserves a little indulgence in the middle of the week.</h2>
        <div>
          <p>
            Between classes, club meetings, submissions and late-night study sessions, we wanted to make it easier for
            Ashokans to treat themselves to something comforting without having to look far.
          </p>
          <p>
            Every dessert is made with our in-house recipe: fresh, in small batches, with the warmth and familiarity of
            something homemade. From nostalgic classics to playful new favourites, nibbl. is about bringing people together
            over good dessert and making campus life just a little sweeter, one bite at a time.
          </p>
          <p>
            Most student clubs focus on events and competitions. We wanted a live venture where every decision has
            consequences, from recipes and pricing to supply chains and customer feedback. Rather than simply talking about
            business, we practise it.
          </p>
        </div>
      </section>

      <section aria-labelledby="nibbl-figures">
        <h2 id="nibbl-figures">How it's going</h2>
        <dl className="receipt">
          {figures.map(([figure, label, note]) => (
            <div key={label}>
              <dt>
                {label}
                <small>{note}</small>
              </dt>
              <dd>{figure}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="nibbl-teams">
        <h2 id="nibbl-teams">Six teams run it</h2>
        <div className="nibbl-teams">
          {TEAMS.map(([name, leads, work]) => (
            <div key={name}>
              <h3>{name}</h3>
              <p>{work}</p>
              <p>
                <strong>{leads}</strong>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="nibbl-close">
        <h2>Want to get your hands dirty?</h2>
        <div>
          <p>
            We're always looking for ambitious students to learn real business operations, and to help bake, brand and grow
            nibbl.
          </p>
          <div className="actions">
            <ApplyButton />
            <Link className="more" to="/">
              Back to ABC
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
