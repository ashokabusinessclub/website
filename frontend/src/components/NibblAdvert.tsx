import { Link } from "react-router-dom";
import "./NibblAdvert.css";

export function NibblAdvert() {
  return (
    <aside id="nibbl" tabIndex={-1} className="advert" aria-label="nibbl.">
      <h2>nibbl.</h2>
      <p>Homemade desserts in small batches, made and sold on campus by a business the club runs itself.</p>
      <ul>
        <li>3 campus stalls</li>
        <li>₹40K+ revenue</li>
        <li>Sold out every run</li>
      </ul>
      <Link className="more" to="/nibbl">
        See the menu
      </Link>
    </aside>
  );
}
