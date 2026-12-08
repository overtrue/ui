import { useState } from "react";
import {
  IconArrowBackUp,
  IconArrowsMinimize,
  IconCircleCheck,
} from "@tabler/icons-react";
import { ContextWindow } from "@/registry/overtrue/context-window";

const base = [
  { id: "system", label: "System", value: 6_000, color: "var(--color-chart-4)" },
  { id: "tools", label: "Tools", value: 14_000, color: "var(--color-chart-2)" },
  { id: "files", label: "Files", value: 18_000, color: "var(--color-chart-3)" },
];
const summaryColor = "color-mix(in oklab, var(--color-chart-1) 55%, white)";

// Compacting folds 78.8k of conversation into a 6.6k summary, so the
// window drops from 124.8k to 52.6k and the cells re-pack in a wave.
export default function ContextWindowCompactDemo() {
  const [compacted, setCompacted] = useState(false);
  const segments = [
    ...base,
    { id: "summary", label: "Summary", value: compacted ? 14_600 : 8_000, color: summaryColor },
    { id: "messages", label: "Messages", value: compacted ? 0 : 78_800, color: "var(--color-chart-1)" },
  ];
  return (
    <ContextWindow
      className="max-w-md"
      title="Support agent context"
      limit={200_000}
      threshold={160_000}
      segments={segments}
      footer={
        compacted ? (
          <>
            <IconCircleCheck
              aria-hidden
              className="size-4 shrink-0 text-success"
              stroke={1.75}
            />
            <span>Folded 78.8k of messages into the summary</span>
          </>
        ) : undefined
      }
      action={
        <button
          type="button"
          onClick={() => setCompacted((value) => !value)}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {compacted ? (
            <IconArrowBackUp className="size-4" stroke={1.75} />
          ) : (
            <IconArrowsMinimize className="size-4" stroke={1.75} />
          )}
          {compacted ? "Restore" : "Compact now"}
        </button>
      }
    />
  );
}
