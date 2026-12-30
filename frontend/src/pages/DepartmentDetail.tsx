import { Link, useParams } from "react-router-dom";
import { DepartmentBriefs } from "@/components/DepartmentBriefs";
import { Markdown } from "@/components/Markdown";
import { PageHead } from "@/components/PageHead";
import { Paper } from "@/components/Paper";
import { useCmsContent } from "@/lib/cms";
import { departmentPhoto } from "@/lib/photos";
import { inductionForm } from "@/lib/site";
import NotFound from "./NotFound";

const PHOTO_POSITION: Record<string, string> = {
  "externals-collaborations": "50% 72%",
  "industry-collaborations": "50% 62%",
  "learning-development": "50% 60%",
  marketing: "50% 42%",
};

export default function DepartmentDetail() {
  const { departments, loading } = useCmsContent();
  const { slug } = useParams();
  const index = departments.findIndex((entry) => entry.slug === slug);
  const department = departments[index];

  if (!department) return loading ? <div className="page-wait" /> : <NotFound />;

  const { name, description, responsibilities } = department.data;
  const photo = departmentPhoto(department.slug);
  const applyUrl = inductionForm(department.slug);
  const next = departments[(index + 1) % departments.length];

  return (
    <>
      <PageHead
        title={name}
        photo={photo && { src: photo, alt: "", position: PHOTO_POSITION[department.slug] }}
      >
        <p>{description}</p>
        {applyUrl && (
          <div className="actions">
            <a className="btn light" href={applyUrl} target="_blank" rel="noreferrer noopener">
              Apply to join
            </a>
          </div>
        )}
      </PageHead>

      <Paper title="What the department does">
        <div className="story facts-last">
          {department.body ? (
            <Markdown opening>{department.body}</Markdown>
          ) : (
            <p>A fuller description of this department is coming soon.</p>
          )}
          <aside className="facts">
            {responsibilities && responsibilities.length > 0 && (
              <dl>
                <div>
                  <dt>Responsibilities</dt>
                  {responsibilities.map((item) => (
                    <dd key={item}>{item}</dd>
                  ))}
                </div>
              </dl>
            )}
            <dl>
              <div>
                <dt>Next department</dt>
                <dd>
                  <Link className="more" to={`/departments/${next.slug}`}>
                    {next.data.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Joining</dt>
                <dd>
                  <Link className="more" to="/what-awaits-you">
                    How it works
                  </Link>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </Paper>

      <Paper title="Every department">
        <DepartmentBriefs />
      </Paper>
    </>
  );
}
