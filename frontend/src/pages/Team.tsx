import { Link } from "react-router-dom";
import { PageHead } from "@/components/PageHead";
import avinashRaiImage from "@/assets/avinash-rai.jpg";
import swastikaAroraImage from "@/assets/swastika-arora.jpg";
import avekaJainImage from "@/assets/aveka-jain.jpeg";
import gahanNarenImage from "@/assets/gahan-naren.jpeg";
import vaaruniSwaroopImage from "@/assets/vaaruni-swaroop.jpeg";
import "./Team.css";

const CORE = [
  { name: "Avinash Rai", role: "President", image: avinashRaiImage },
  { name: "Swastika Arora", role: "President", image: swastikaAroraImage },
  { name: "Aveka Jain", role: "Vice President", image: avekaJainImage },
  { name: "Gahan Naren", role: "Vice President", image: gahanNarenImage },
  { name: "Vaaruni Swaroop", role: "Vice President", image: vaaruniSwaroopImage },
];

export default function Team() {
  return (
    <>
      <PageHead title="ABC Core 2026–27">
        <p>The students running the club this year.</p>
        <div className="actions">
          <Link className="more" to="/what-awaits-you">
            Join them
          </Link>
        </div>
      </PageHead>
      <ul className="portraits">
        {CORE.map((member) => (
          <li key={member.name} className={member.role === "President" ? "portrait lead-portrait" : "portrait"}>
            <figure className="print">
              <img src={member.image} alt={member.name} />
              <figcaption>
                <h2>{member.name}</h2>
                <p>{member.role}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}
