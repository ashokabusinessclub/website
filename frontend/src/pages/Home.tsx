import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Board, type Square } from "@/components/Board";
import { DepartmentBriefs } from "@/components/DepartmentBriefs";
import { EventShots } from "@/components/EventShots";
import { FrontPage } from "@/components/FrontPage";
import { NibblAdvert } from "@/components/NibblAdvert";
import { Paper } from "@/components/Paper";
import { PartnerLogos } from "@/components/PartnerLogos";
import { Photo } from "@/components/Photo";
import { INTRO_COMPLETE_EVENT, INTRO_HERO_IMAGE } from "@/components/preloader";
import { ringCapacity } from "@/lib/board";
import { useCmsContent, type CmsContent } from "@/lib/cms";
import { shouldPlayIntro } from "@/lib/intro";
import { departmentPhoto, eventPhoto } from "@/lib/photos";
import { headline } from "@/lib/text";
import "./Home.css";

const FEATURE = {
  slug: "house-of-cards",
  photo: "/uploads/abc-images/department-industry.jpg",
  figures: [
    ["₹2 lakh", "prize pool"],
    ["90+", "teams registered"],
    ["30", "through the qualifier"],
  ],
};

const CORNERS: [Square, Square, Square, Square] = [
  { title: "Join the club", text: "Pick a department, apply, and start on real work.", to: "/what-awaits-you", action: "How to join" },
  { title: "Meet the team", text: "The students running the club this year.", to: "/team", action: "See the team", tone: "gold" },
  { title: "Say hello", text: "Pitch us, partner with us or just ask.", to: "/contact", action: "Contact us", tone: "band" },
  { title: "nibbl.", text: "The club's own dessert business.", to: "/nibbl", action: "See the menu", tone: "nibbl" },
];

function boardSquares({ departments, events, abrItems, sponsors }: CmsContent): Square[] {
  const places = departments.slice(0, 8).map<Square>(({ slug, data }) => ({
    title: data.name,
    text: data.description,
    to: `/departments/${slug}`,
    action: "Visit the department",
    photo: departmentPhoto(slug),
  }));
  const shows = events
    .filter((event) => event.slug !== "nibbl")
    .slice(0, 3)
    .map<Square>((event) => ({
      title: event.data.title,
      text: event.data.description ?? "",
      to: `/events/${event.slug}`,
      action: "See the event",
      photo: eventPhoto(event),
      pictured: true,
    }));
  const reads = abrItems.slice(0, 3).map<Square>(({ slug, data }) => ({
    title: headline(data.title),
    text: data.excerpt ?? "",
    to: `/abr/${slug}`,
    action: "Read it",
    tone: "band",
  }));

  // Deal departments alternately with events and articles, so the ring stays mixed.
  const others = Array.from({ length: 3 }, (_, i) => [shows[i], reads[i]]).flat().filter(Boolean);
  const dealt = Array.from({ length: Math.max(places.length, others.length) }, (_, i) => [places[i], others[i]])
    .flat()
    .filter(Boolean);
  const squares: Square[] = [
    ...dealt,
    { title: "Our partners", text: `${sponsors.length} organisations have backed our work.`, to: "/sponsors", action: "See all partners", tone: "gold" },
    { title: "Full calendar", text: "Everything the club has run, in one place.", to: "/events", action: "Open the calendar", tone: "gold" },
  ];
  return squares.slice(0, ringCapacity(squares.length));
}

/** The homepage waits behind the intro and is revealed as its last photo lands. */
function useIntroReady() {
  const [ready, setReady] = useState(() => !shouldPlayIntro());

  useEffect(() => {
    const reveal = () => setReady(true);
    document.addEventListener(INTRO_COMPLETE_EVENT, reveal);
    if (["revealing", "complete"].includes(document.documentElement.dataset.intro ?? "")) reveal();
    return () => document.removeEventListener(INTRO_COMPLETE_EVENT, reveal);
  }, []);

  return ready;
}

export default function Home() {
  const content = useCmsContent();
  const { events, abrItems } = content;
  const ready = useIntroReady();

  const photographed = events.filter(eventPhoto);
  const feature = photographed.find((event) => event.slug === FEATURE.slug) ?? photographed[0];
  const isFlagship = feature?.slug === FEATURE.slug;

  return (
    <>
      <header className="head has-photo home-opening" data-waiting={!ready || undefined}>
        <div className="head-text">
          <h1>Where business is studied, debated &amp; built.</h1>
          <div className="head-side">
            <p>One club, six departments, run by students at Ashoka University.</p>
            <div className="actions">
              <Link className="btn light" to="/what-awaits-you">
                Join the club
              </Link>
            </div>
          </div>
        </div>
        <figure className="home-opening-photo" data-intro-hero-media>
          <Photo
            src={INTRO_HERO_IMAGE}
            alt="Members and guests at House of Cards in the BMW showroom, Delhi"
            loading="eager"
          />
        </figure>
      </header>

      <Paper id="about" title="The Ashoka Business Review">
        <FrontPage articles={abrItems} heading="h3" />
        <div className="home-departments">
          <DepartmentBriefs />
        </div>
      </Paper>

      {feature && (
        <section className="on-table" aria-label="Events">
          <div className="window">
            <Photo
              className="feature-photo"
              src={isFlagship ? FEATURE.photo : eventPhoto(feature)!}
              alt={`Participants at ${feature.data.title}`}
            />
          </div>
          <div className="feature">
            <h2>{feature.data.title}</h2>
            <div>
              <p>{feature.data.description}</p>
              {isFlagship && (
                <dl className="figures">
                  {FEATURE.figures.map(([figure, label]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{figure}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <Link className="more" to={`/events/${feature.slug}`}>
                Read about the event
              </Link>
            </div>
          </div>
          <EventShots events={photographed.filter((event) => event !== feature).slice(0, 2)} />
        </section>
      )}

      <Paper id="games" title="The games page" className="games">
        <Board
          corners={CORNERS}
          squares={boardSquares(content)}
          prompt={{
            title: "Not sure where to start?",
            text: "Every square leads somewhere. Pick one, or let the die decide.",
          }}
        />
        <div className="back-page">
          <NibblAdvert />
          <div>
            <h2>Our partners</h2>
            <p>Organisations that have funded, fed, hosted or judged something we made.</p>
            <PartnerLogos compact />
          </div>
        </div>
      </Paper>
    </>
  );
}
