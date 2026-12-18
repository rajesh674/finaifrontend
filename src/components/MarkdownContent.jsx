import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function getTextContent(children) {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(getTextContent).join("");
  }
  if (children && typeof children === "object" && "props" in children) {
    return getTextContent(children.props.children);
  }
  return "";
}

function isExternalLink(href) {
  if (typeof href !== "string" || !/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

const markdownComponents = {
  a({ href, children, ...props }) {
    const external = isExternalLink(href);
    return (
      <a
        href={href}
        {...props}
        {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      >
        {children}
      </a>
    );
  },
  blockquote({ children }) {
    return <blockquote className="formatted-assistant-quote">{children}</blockquote>;
  },
  h1({ children }) {
    return <h3>{children}</h3>;
  },
  h2({ children }) {
    return <h3>{children}</h3>;
  },
  h3({ children }) {
    return <h4>{children}</h4>;
  },
  h4({ children }) {
    return <h5>{children}</h5>;
  },
  h5({ children }) {
    return <h5>{children}</h5>;
  },
  h6({ children }) {
    return <h5>{children}</h5>;
  },
  img({ alt }) {
    return alt ? <span className="formatted-assistant-image-alt">{alt}</span> : null;
  },
  p({ children }) {
    const isCallout = /^\s*(?:\*\*)?(?:important note|note|disclaimer)\s*:/i.test(
      getTextContent(children),
    );
    return (
      <p className={isCallout ? "formatted-assistant-callout" : undefined}>
        {children}
      </p>
    );
  },
  pre({ children }) {
    return <pre className="formatted-assistant-code-block">{children}</pre>;
  },
  table({ children }) {
    return (
      <div className="formatted-assistant-table-wrap">
        <table>{children}</table>
      </div>
    );
  },
};

export default function MarkdownContent({ text, className = "" }) {
  return (
    <div className={`formatted-assistant-text ${className}`.trim()}>
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={[remarkGfm]}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
