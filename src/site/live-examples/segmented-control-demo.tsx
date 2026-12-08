import * as React from "react";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";

const views = [
  { value: "steps", label: "Steps" },
  { value: "messages", label: "Messages" },
  { value: "raw", label: "Raw" },
];

const counts: Record<string, string> = {
  steps: "14 steps across 5 agents",
  messages: "38 messages, 58.2k tokens",
  raw: "1 JSON trace, 212 KB",
};

export default function SegmentedControlDemo() {
  const [view, setView] = React.useState("steps");
  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl
        aria-label="Run view"
        options={views}
        value={view}
        onValueChange={setView}
      />
      <p className="m-0 text-[13px] text-muted-foreground tabular-nums" aria-live="polite">
        {counts[view]}
      </p>
    </div>
  );
}
