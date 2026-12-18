import { AlertCircle, CheckCircle2, CircleDashed, Sparkles } from "lucide-react";

const statusIcon = {
  complete: CheckCircle2,
  unavailable: AlertCircle,
  skipped: CircleDashed,
  no_results: CircleDashed,
};

export default function AgentWorkflow({ steps = [], sources = [] }) {
  if (!steps.length && !sources.length) return null;

  const externalSources = sources.filter(
    (source) => source && typeof source === "object" && source.server,
  );

  return (
    <details className="ai-agent-workflow">
      <summary>
        <Sparkles size={15} aria-hidden="true" />
        <span>Agent activity</span>
        <small>{steps.length} steps</small>
      </summary>
      {steps.length > 0 && (
        <ol>
          {steps.map((step, index) => {
            const Icon = statusIcon[step.status] || CircleDashed;
            return (
              <li key={`${step.name}-${index}`}>
                <Icon
                  className={`ai-agent-step-icon ${step.status || "pending"}`}
                  size={15}
                  aria-hidden="true"
                />
                <div>
                  <strong>{step.name}</strong>
                  {step.detail && <span>{step.detail}</span>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {externalSources.length > 0 && (
        <div className="ai-agent-sources">
          <strong>External MCP sources</strong>
          {externalSources.map((source, index) => (
            <span key={`${source.server}-${source.tool}-${index}`}>
              {source.server} · {source.tool}
            </span>
          ))}
        </div>
      )}
    </details>
  );
}
