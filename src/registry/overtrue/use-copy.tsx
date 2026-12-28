"use client";

import { useEffect, useRef, useState } from "react";

type Writer = (text: string) => void | Promise<void>;

/** One feedback slot per list. A previous write must not confirm a newer one. */
export function useCopyFeedback() {
  const request = useRef(0);
  const [result, setResult] = useState<{ key: string; ok: boolean }>();

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(undefined), 2200);
    return () => window.clearTimeout(timer);
  }, [result]);

  const copy = async (text: string, key = text, write?: Writer) => {
    const id = ++request.current;
    setResult(undefined);
    try {
      if (write) await write(text);
      else await navigator.clipboard.writeText(text);
      if (id === request.current) setResult({ key, ok: true });
    } catch {
      if (id === request.current) setResult({ key, ok: false });
    }
  };
  return { copy, result };
}

export function useCopyText(text: string, write?: Writer) {
  const { copy, result } = useCopyFeedback();
  const ok = result?.key === text ? result.ok : undefined;
  return { copy: () => copy(text, text, write), ok };
}
