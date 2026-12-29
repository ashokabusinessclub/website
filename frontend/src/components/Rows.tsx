import { Link } from "react-router-dom";

interface RowsProps {
  items: { to: string; label: string; title: string; text?: string; note?: string }[];
}

/** Listings, as in the back pages of a paper. */
export function Rows({ items }: RowsProps) {
  return (
    <div className="rows">
      {items.map((item) => (
        <Link key={item.to} to={item.to} className="row">
          <span>{item.label}</span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <span>{item.note}</span>
        </Link>
      ))}
    </div>
  );
}
