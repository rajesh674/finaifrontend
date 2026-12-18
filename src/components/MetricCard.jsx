import { TrendingUp } from "lucide-react";

export default function MetricCard({
  icon,
  label,
  value,
  tone,
  detail,
  loading,
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon ${tone}`}>{icon}</span>
        <span className="metric-indicator">
          <TrendingUp size={14} />
        </span>
      </div>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{loading ? "..." : (value ?? "—")}</strong>
      <span className="metric-detail">{detail}</span>
    </article>
  );
}
