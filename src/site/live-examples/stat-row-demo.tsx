import { IconSparkles } from "@tabler/icons-react";
import { StatRow } from "@/registry/overtrue/stat-row";

// The final answer of an Acme Studio support agent run: 3,412 output tokens at
// 86 tok/s after a 420 ms first token, billed at $0.16.
export default function StatRowDemo() {
  return (
    <section
      aria-labelledby="stat-row-demo-title"
      className="rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]"
    >
      <header className="mb-4 flex items-center justify-between gap-3">
        <h3
          id="stat-row-demo-title"
          className="m-0 flex items-center gap-2 text-[15px] font-medium"
        >
          <IconSparkles
            className="size-4 text-chart-3"
            stroke={1.75}
            aria-hidden="true"
          />
          Acme support agent
        </h3>
        <span className="text-[13px] text-muted-foreground">Final answer</span>
      </header>
      <StatRow
        items={[
          {
            label: "First token",
            value: "420",
            unit: "ms",
            delta: "−60 ms",
            trend: "down",
            positiveTrend: "down",
          },
          {
            label: "Speed",
            value: "86",
            unit: "tok/s",
            delta: "+9%",
            trend: "up",
          },
          { label: "Output", value: "3,412", unit: "tokens", hint: "of 4,096 max" },
          {
            label: "Cost",
            value: "$0.16",
            delta: "+$0.02",
            trend: "up",
            positiveTrend: "down",
          },
        ]}
      />
    </section>
  );
}
