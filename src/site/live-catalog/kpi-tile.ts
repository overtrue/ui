export default {
  name: "kpi-tile",
  title: "KPI tile",
  category: "Metrics",
  description:
    "A headline number in an inset panel with a gradient icon tile, and a footer that pairs the change with a short note.",
  dependencies: [],
  imports: "KpiTile, KpiTileGroup",
  exampleImports:
    'import { IconReceipt, IconWallet } from "@tabler/icons-react"',
  usage: `<KpiTileGroup>
  <KpiTile
    label="Available funds"
    value="$28,640"
    icon={<IconWallet />}
    tone="blue"
    change={0.082}
    note="Across 6 active accounts"
  />
  <KpiTile
    label="Monthly expenses"
    value="$12,480"
    icon={<IconReceipt />}
    tone="amber"
    change={-0.042}
    invert
    note="72% of planned spending"
  />
</KpiTileGroup>`,
  notes:
    'Pass `change` as a fraction and the tile formats it with a sign and an arrow; rises read green and falls red, `invert` swaps that for costs and churn, and `sentiment` pins the color, with neutral reading amber. Use `delta` for anything already formatted, such as "3 open". The icon tile is a soft vertical gradient in one of six tones with a white glyph, so pass a bare 16px icon. `href` or `onClick` turns the whole tile into one link or button while keeping the markup a plain div. `KpiTileGroup` is a container-query grid: one column, two from 21rem, then `columns` (2, 3 or 4; default 4) on a wide container. Below 14rem per tile, the value spans both columns and the note wraps under the change. Parts carry `data-slot` values such as `kpi-tile-panel`, `kpi-tile-value`, and `kpi-tile-delta`.',
  previewWidth: 1040,
  examples: [
    {
      name: "kpi-tile-demo",
      title: "Finance overview",
      description:
        "Four tiles for Acme Studio's month: funds, expenses, net position, and receivables. Expenses fell, so the inverted delta reads green.",
    },
    {
      name: "kpi-tile-single-demo",
      title: "Standalone tiles",
      description:
        "A linked utilisation tile and a churn tile without an icon, where a rise is bad.",
    },
  ],
  api: [
    ["label", "React.ReactNode", "Small muted label beside the icon."],
    ["value", "React.ReactNode", "The headline figure, preformatted."],
    ["icon?", "React.ReactNode", "A 16px glyph drawn in white on the tile."],
    [
      "tone?",
      '"blue" | "amber" | "teal" | "lime" | "violet" | "rose"',
      "Gradient of the icon tile. Defaults to blue.",
    ],
    [
      "change?",
      "number",
      "Change as a fraction, e.g. 0.082 for +8.2%. Adds an arrow.",
    ],
    ["delta?", "React.ReactNode", "A preformatted delta in place of change."],
    ["invert?", "boolean", "Treat rises as bad and falls as good."],
    [
      "sentiment?",
      '"positive" | "negative" | "neutral"',
      "Pin the delta color: green, red, or amber.",
    ],
    ["note?", "React.ReactNode", "Muted text beside the delta."],
    [
      "href? / onClick?",
      "string / React.MouseEventHandler<HTMLButtonElement>",
      "Make the whole tile a link or a button.",
    ],
    [
      "KpiTileGroup",
      'React.ComponentProps<"div"> & { columns?: 2 | 3 | 4 }',
      "Responsive grid for tiles: one column, two from 21rem, then `columns` (default 4) on a wide container.",
    ],
  ],
} as const;
