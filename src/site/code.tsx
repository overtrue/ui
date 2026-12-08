import { Fragment, useEffect, useState, type CSSProperties } from "react";
import type { ThemedToken } from "shiki/types";
import type { CodeLanguage } from "./highlight-code";
import {
  IconCheck as Check,
  IconCopy as Copy,
  IconTerminal2 as Terminal,
  IconCode as Code,
  IconBraces as Braces,
} from "@tabler/icons-react";

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      className="copy-button"
      type="button"
      data-copied={status === "Copied"}
      aria-label={status || label}
      title={status || label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus("Copied");
        } catch {
          setStatus("Select the command to copy");
        }
      }}
    >
      {status === "Copied" ? <Check size={15} /> : <Copy size={15} />}
      <span className="sr-only" role="status">
        {status}
      </span>
    </button>
  );
}
export function HighlightedCode({
  text,
  language,
}: {
  text: string;
  language: CodeLanguage;
}) {
  const [highlighted, setHighlighted] = useState<{
    text: string;
    language: CodeLanguage;
    tokens: ThemedToken[][];
  }>();
  useEffect(() => {
    let active = true;
    import("./highlight-code")
      .then(({ highlightCode }) => highlightCode(text, language))
      .then((tokens) => {
        if (active) setHighlighted({ text, language, tokens });
      })
      .catch(() => {
        /* Keep the readable, copyable plain-text fallback. */
      });
    return () => {
      active = false;
    };
  }, [text, language]);
  const tokens =
    highlighted?.text === text && highlighted.language === language
      ? highlighted.tokens
      : undefined;
  const lines = tokens ?? text.split("\n").map((content) => [{ content }]);
  const numbered = language !== "bash" && lines.length > 1;
  return (
    <pre
      className="highlighted-code"
      tabIndex={0}
      aria-label={`${language === "tsx" ? "React" : language === "json" ? "JSON" : language === "css" ? "CSS" : "Terminal"} code`}
      data-highlighted={Boolean(tokens)}
    >
      <code data-language={language}>
        {lines.map((line, index) => (
          <Fragment key={index}>
            {index > 0 && "\n"}
            <span className="code-line">
              {numbered && (
                <span
                  className="code-line-number"
                  aria-hidden="true"
                  data-line-number={index + 1}
                />
              )}
              {line.map((token, tokenIndex) => (
                <span
                  key={tokenIndex}
                  className="code-token"
                  style={
                    ("htmlStyle" in token ? token.htmlStyle : undefined) as
                      CSSProperties | undefined
                  }
                >
                  {token.content}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </code>
    </pre>
  );
}

export function Command({
  text,
  label = "Terminal",
  language = "bash",
}: {
  text: string;
  label?: string;
  language?: CodeLanguage;
}) {
  const Icon =
    language === "tsx" || language === "css" ? Code : language === "json" ? Braces : Terminal;
  return (
    <div className="code-box cx-code dark" data-language={language}>
      <div className="cx-code-bar">
        <span className="cx-code-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="cx-code-label">
          <Icon size={13} aria-hidden="true" />
          {label}
        </span>
        <CopyButton text={text} />
      </div>
      <HighlightedCode text={text} language={language} />
    </div>
  );
}

/** A labelled copy button: the visible text doubles as its accessible name. */
export function CopyAction({
  text,
  label,
  className = "",
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <button
      type="button"
      className={`cx-button ${className}`.trim()}
      data-copied={status === "Copied" || undefined}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus("Copied");
        } catch {
          setStatus("Copy failed");
        }
      }}
    >
      {status === "Copied" ? (
        <Check size={15} aria-hidden="true" />
      ) : (
        <Copy size={15} aria-hidden="true" />
      )}
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}
