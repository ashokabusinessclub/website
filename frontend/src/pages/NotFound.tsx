import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="lost">
      <h1>This page isn't on the agenda.</h1>
      <p>It may have moved, or it hasn't been published yet.</p>
      <Link className="btn light" to="/">
        Back to home
      </Link>
    </section>
  );
}
