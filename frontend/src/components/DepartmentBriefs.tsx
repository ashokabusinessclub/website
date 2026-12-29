import { Link } from "react-router-dom";
import { useCmsContent } from "@/lib/cms";

export function DepartmentBriefs() {
  const { departments } = useCmsContent();
  return (
    <div className="briefs">
      {departments.map(({ slug, data }) => (
        <Link key={slug} to={`/departments/${slug}`} className="brief">
          <h3>{data.name}</h3>
          <p>{data.description}</p>
        </Link>
      ))}
    </div>
  );
}
