import { lazy, Suspense } from "react";

const MarkdownContent = lazy(() => import("./MarkdownContent.jsx"));

export default function FormattedAssistantText({ text, className = "" }) {
  if (typeof text !== "string" || !text.trim()) return null;

  return (
    <Suspense
      fallback={
        <div className={`formatted-assistant-text ${className}`.trim()}>
          <p>{text}</p>
        </div>
      }
    >
      <MarkdownContent
        text={text}
        className={className}
      />
    </Suspense>
  );
}
