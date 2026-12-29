/* Real content, copied from frontend/content for the prototypes. */
const IMG = "/uploads/abc-images/";
window.CLUB = {
  departments: [
    { slug: "finance", name: "Finance", img: IMG + "department-finance.jpg", text: "Raises the money, runs the annual budget and keeps clean accounts for every initiative." },
    { slug: "externals-collaborations", name: "Externals & Collaborations", img: IMG + "department-externals.jpg", text: "Designs and runs Monopoly, Samay-sya and House of Cards, plus inter-college work." },
    { slug: "industry-collaborations", name: "Industry Collaborations", img: IMG + "department-industry.jpg", text: "Internships, business trips, field visits and live projects with working companies." },
    { slug: "learning-development", name: "Learning & Development", img: IMG + "department-learning.jpg", text: "Practical sessions across business, consulting, finance and product." },
    { slug: "marketing", name: "Marketing", img: IMG + "department-marketing.jpg", text: "Posters, campaigns and decks that carry the club across campus and beyond." },
    { slug: "ashoka-business-review", name: "Ashoka Business Review", img: IMG + "department-abr.jpg", text: "Writes, edits and publishes the Monocle newsletter and the semester magazine." },
  ],
  events: [
    { slug: "nibbl", title: "nibbl.", date: "21 Feb 2026", place: "Ashoka University, Sonipat", text: "Ashoka's homemade dessert brand, bringing comfort to campus life." },
    { slug: "speaker-sessions", title: "Speaker Sessions", date: "12 Nov 2025", place: "Ashoka University, Sonipat", img: IMG + "event-speaker-sessions.jpg", text: "Closed-door sessions where members learn a real skill from people doing the work." },
    { slug: "house-of-cards", title: "House of Cards", date: "18 Oct 2025", place: "BMW Infinity Showroom, Delhi", img: IMG + "event-house-of-cards.jpg", text: "A corporate crisis simulation, in partnership with the InfoEdge Centre for Entrepreneurship." },
    { slug: "abr-launch", title: "ABR Launch", date: "5 Sep 2025", place: "Sports Block Auditorium", img: IMG + "event-abr-launch.jpg", text: "The evening the first print issue of the Review reached readers' hands." },
  ],
  articles: [
    { slug: "monocle-central-bank", title: "Reading the Latest Rate Decision", by: "Editorial Desk", date: "20 Nov 2025", text: "What the central bank's language, not its number, signalled this quarter." },
    { slug: "state-of-indian-retail", title: "The State of Indian Quick Commerce", by: "ABR Research Desk", date: "2 Oct 2025", text: "Ten-minute delivery changed expectations faster than it changed the economics." },
    { slug: "monocle-founder-equity", title: "The Case Against Equal Founder Splits", by: "ABR Editorial", date: "28 Sep 2025", text: "Equal splits feel fair on day one and stop feeling fair by month eighteen." },
  ],
  partners: [
    ["BMW India", "bmw-india.svg"], ["Coca-Cola", "coca-cola.svg"], ["Red Bull", "redbull.svg"], ["Penguin Books House India", "penguin-books-house-india.svg"],
    ["Indian Oil", "indian-oil.svg"], ["Wingreens", "wingreens.svg"], ["Farmley", "farmley.webp"], ["Cremica", "cremica.png"],
    ["Cycle Pure Agarbathi", "cycle-pure-agarbathi.png"], ["ESF Labs", "esf-labs.png"], ["StockEdge", "stock-edge.png"], ["Safexpress", "safe-express.png"],
    ["The Khao Project", "the-khao-project.png"], ["The Dorm Shop", "the-dorm-shop.png"], ["Pink Knots", "pink-knots.png"], ["Drobb", "drobb.png"],
    ["Top One Percent", "top-one-percent.png"], ["ABC Consulting", "abc-consulting.png"],
  ].map(([name, file]) => ({ name, logo: "/uploads/sponsors/" + file })),
};
