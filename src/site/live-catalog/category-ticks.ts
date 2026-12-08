export default {
  name: "category-ticks",
  title: "Category ticks",
  category: "Charts",
  description:
    "A total split across categories as a strip of thin ticks, with a legend and a ranked list of shares.",
  dependencies: [],
  imports: "CategoryTicks",
  usage: `<CategoryTicks
  title="Spending breakdown"
  description="Where the studio's money went this month."
  total="$12,480"
  totalLabel="Total spending"
  items={[
    { id: "operations", label: "Operations", value: 6989 },
    { id: "payroll", label: "Payroll", value: 2246 },
    { id: "marketing", label: "Marketing", value: 1747 },
    { id: "software", label: "Software", value: 874 },
    { id: "other", label: "Other", value: 624 },
  ]}
/>`,
  notes:
    "Shares are computed from `value`, and the ticks are split by largest remainder so they always add up to `ticks` (48 by default) while every non-zero category gets its fair count. Colors follow the chart palette in order (chart-1, chart-4, chart-2, chart-3, chart-5); an item with id `other` stays neutral unless you pass `color`. Hover or focus a list row, legend item, or tick to light that category and dim the rest; with `valueFormatter` the headline also switches to the category's own amount. `percentFormatter` changes how shares print. `action` sits at the top right and `footer` under the list, for a menu button and a details link.",
  previewWidth: 420,
  examples: [
    {
      name: "category-ticks-demo",
      title: "Spending breakdown",
      description:
        "Acme Studio's $12,480 of monthly spending across five categories, with a menu and a details link.",
    },
  ],
  api: [
    ["title", "React.ReactNode", "Card heading."],
    ["description?", "React.ReactNode", "Supporting text under the title."],
    ["total", "React.ReactNode", "The headline figure, preformatted."],
    ["totalLabel?", "React.ReactNode", "Caption at the right of the total."],
    [
      "items",
      "{ id: string; label: string; value: number; color?: string }[]",
      "Categories in display order. Shares are computed from value.",
    ],
    ["ticks?", "number", "Ticks in the strip. Defaults to 48."],
    [
      "action?",
      "React.ReactNode",
      "Control at the top right, e.g. a menu button.",
    ],
    [
      "footer?",
      "React.ReactNode",
      "Content under the list, e.g. a full-width link.",
    ],
    [
      "valueFormatter?",
      "(value: number) => string",
      "Shows a hovered category's amount in place of the total.",
    ],
    [
      "percentFormatter?",
      "(share: number) => string",
      "Formats a 0–1 share. Defaults to a whole percentage.",
    ],
  ],
} as const;
