export default {
  name: "paired-bar-chart",
  title: "Paired bar chart",
  category: "Charts",
  description:
    "Two or three series as thin side-by-side bars per bucket, with a dashed value grid, a hover tooltip, and arrow-key reading.",
  dependencies: [],
  imports: "PairedBarChart",
  usage: `<PairedBarChart
  title="Cash position"
  description="Track how available cash moves through the year."
  series={[
    { key: "inflow", label: "Cash inflow" },
    { key: "outflow", label: "Cash outflow" },
  ]}
  data={[
    { label: "Jan", values: { inflow: 24.6, outflow: 19.8 } },
    { label: "Feb", values: { inflow: 31.2, outflow: 21.4 } },
    { label: "Mar", values: { inflow: 27.9, outflow: 22.1 } },
  ]}
  valueFormatter={(v) => (v === 0 ? "$0" : \`$\${v}K\`)}
/>`,
  notes:
    "Plain HTML and CSS, no chart library. The value axis rounds up to a clean maximum split into four steps, and `valueFormatter` formats both its ticks and the tooltip. The first series takes `var(--color-chart-1)`, the second a soft neutral so the pair reads as signal against baseline, and a third `var(--color-chart-4)`; pass `color` to override. Bars are `barWidth` wide (6px by default) with a 2px gap and shrink on narrow plots. Give points a shared `group` to label runs once, such as four weeks under their month; otherwise labels thin out to fit, or print every `xLabelEvery`. Hover a column to highlight it and dim the rest; the plot is one tab stop where Left, Right, Home, and End move between columns and a live region reads each one.",
  previewWidth: 760,
  examples: [
    {
      name: "paired-bar-chart-demo",
      title: "Monthly cash flow",
      description:
        "Twelve months of Acme Studio inflow against outflow, in thousands, with a period control in the header.",
    },
    {
      name: "paired-bar-chart-weekly-demo",
      title: "Weekly buckets",
      description:
        "Forty-eight weekly points grouped under month labels, with narrower bars.",
    },
  ],
  api: [
    [
      "data",
      "{ label: string; group?: string; values: Record<string, number> }[]",
      "One entry per bucket. label shows in the tooltip and, without groups, on the axis.",
    ],
    [
      "series",
      "{ key: string; label: string; color?: string }[]",
      "Two or three series, drawn left to right in each bucket.",
    ],
    [
      "title? / description?",
      "React.ReactNode",
      "Card heading and supporting text.",
    ],
    [
      "actions?",
      "React.ReactNode",
      "Controls at the top right, e.g. a period select.",
    ],
    [
      "valueFormatter?",
      "(value: number) => string",
      "Formats ticks and tooltip values. Defaults to compact numbers.",
    ],
    ["height?", "number", "Plot height in pixels. Defaults to 220."],
    ["barWidth?", "number", "Widest bar in pixels. Defaults to 6."],
    [
      "xLabelEvery?",
      "number",
      "Print every nth x label when data has no groups. Defaults to fitting the width.",
    ],
  ],
} as const;
