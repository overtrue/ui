export default {
  name: "stat-row",
  title: "Stat row",
  category: "Metrics",
  description:
    "Two to five stats in one row, divided by hairlines, each with a label, a tabular value, and an optional change. Wraps two by two when the container is narrow.",
  dependencies: [],
  imports: "StatRow",
  usage: `<StatRow
  items={[
    { label: "First token", value: "420", unit: "ms", delta: "−60 ms", trend: "down", positiveTrend: "down" },
    { label: "Speed", value: "86", unit: "tok/s", delta: "+9%", trend: "up" },
    { label: "Output", value: "3,412", unit: "tokens", hint: "of 4,096 max" },
    { label: "Cost", value: "$0.16" },
  ]}
/>`,
  notes:
    "StatRow has no card chrome of its own, so it sits inside any card, panel, or header. It is a container-query layout: below the breakpoint the stats wrap two per row with a rule between the columns and above each new row, and a lone last stat spans the row; once the container is wide enough (about 384, 448, or 576 pixels for three, four, or five stats) they share one row divided by vertical hairlines. The markup is a description list, with each label as a `dt` and each value as a `dd`. Units render quieter than the digits; pass preformatted strings so values stay locale-correct. A change takes its colour from `trend` and `positiveTrend`, exactly like StatCard and DeltaBadge, so a drop in latency or cost can read as good, and screen readers hear whether it is an increase or a decrease. Parts carry `data-slot` values `stat-row`, `stat-row-item`, `stat-row-label`, `stat-row-value`, and `stat-row-delta`.",
  previewWidth: 760,
  examples: [
    {
      name: "stat-row-demo",
      title: "Model run summary",
      description:
        "First token, speed, output, and cost for an Acme Studio support agent's final answer, inside a card header.",
    },
    {
      name: "stat-row-compact-demo",
      title: "Five stats and small size",
      description:
        "A five-stat storefront summary, and a small three-stat health strip inside a muted well.",
    },
  ],
  api: [
    [
      "items",
      '{ label: React.ReactNode; value: React.ReactNode; unit?: React.ReactNode; delta?: React.ReactNode; trend?: "up" | "down" | "neutral"; positiveTrend?: "up" | "down"; hint?: React.ReactNode }[]',
      "Two to five stats in display order.",
    ],
    [
      "items[].trend? / items[].positiveTrend?",
      '"up" | "down" | "neutral" / "up" | "down"',
      'Direction of the change and which direction is good. positiveTrend defaults to "up".',
    ],
    ["items[].hint?", "React.ReactNode", "One short line of context under the value."],
    [
      "size?",
      '"sm" | "md"',
      'Value size of 17 or 20–22 pixels with matching spacing. Defaults to "md".',
    ],
    ["className?", "string", "Classes for the root element; other div props pass through."],
  ],
} as const;
