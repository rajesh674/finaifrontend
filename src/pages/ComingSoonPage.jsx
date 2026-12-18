import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function ComingSoonPage({ title, section }) {
  return (
    <section className="page-intro">
      <span className="section-label">{section}</span>
      <h2>{title}</h2>
      <article className="coming-soon-card">
        <span className="coming-soon-icon">
          <Sparkles size={20} aria-hidden="true" />
        </span>
        <div>
          <h3>{title} is coming soon</h3>
          <p>This workspace is planned and will be available in a future update.</p>
        </div>
      </article>
      <Link className="back-to-dashboard" to="/">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to dashboard
      </Link>
    </section>
  );
}
