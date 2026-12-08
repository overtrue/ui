import { IconArrowsMinimize } from "@tabler/icons-react";
import { ContextWindow } from "@/registry/overtrue/context-window";

// The Acme Studio support agent mid-conversation: 124.8k of a 200k window,
// with compaction scheduled at 160k.
const segments = [
  { id: "system", label: "System", value: 6_000, color: "var(--color-chart-4)" },
  { id: "tools", label: "Tools", value: 14_000, color: "var(--color-chart-2)" },
  { id: "files", label: "Files", value: 18_000, color: "var(--color-chart-3)" },
  { id: "summary", label: "Summary", value: 8_000, color: "color-mix(in oklab, var(--color-chart-1) 55%, white)" },
  { id: "messages", label: "Messages", value: 78_800, color: "var(--color-chart-1)" },
];

export default function ContextWindowDemo() {
  return (
    <ContextWindow
      className="max-w-md"
      limit={200_000}
      threshold={160_000}
      segments={segments}
      action={
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconArrowsMinimize className="size-4" stroke={1.75} />
          Compact now
        </button>
      }
    />
  );
}
