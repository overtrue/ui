import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import type { ThemedToken } from "shiki/types";
import type { CodeLanguage } from "./highlight-code";
import {
  IconCheck as Check,
  IconCopy as Copy,
  IconAlertCircle as Alert,
  IconTerminal2 as Terminal,
  IconCode as Code,
  IconBraces as Braces,
} from "@tabler/icons-react";

export function useCopy(text: string) {
  const request = useRef(0);
  const [result, setResult] = useState<{ text: string; ok: boolean }>();
  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(undefined), 2200);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    const id = ++request.current;
    setResult(undefined);
    try {
      await navigator.clipboard.writeText(text);
      if (id === request.current) setResult({ text, ok: true });
    } catch {
      if (id === request.current) setResult({ text, ok: false });
    }
  };
  const status = result?.text === text ? (result.ok ? "Copied" : "Copy failed") : "";
  const Icon = status === "Copied" ? Check : status ? Alert : Copy;
  return { copy, status, Icon };
}

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const { copy, status, Icon } = useCopy(text);
  return (
    <button
      className="copy-button"
      type="button"
      data-copied={status === "Copied"}
      aria-label={status || label}
      title={status || label}
      onClick={copy}
    >
      <Icon size={15} aria-hidden="true" className={status === "Copy failed" ? "text-destructive" : undefined} />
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
  const { copy, status, Icon } = useCopy(text);
  return (
    <button
      type="button"
      className={`cx-button ${className}`.trim()}
      data-copied={status === "Copied" || undefined}
      onClick={copy}
    >
      <Icon size={15} aria-hidden="true" />
      <span className="inline-grid" aria-live="polite">
        <span className="invisible col-start-1 row-start-1" aria-hidden="true">{label}</span>
        <span
          key={status}
          className="col-start-1 row-start-1 text-center transition-[opacity,translate] duration-200 ease-out starting:translate-y-0.5 starting:opacity-50 motion-reduce:transition-none"
        >
          {status || label}
        </span>
      </span>
    </button>
  );
}
