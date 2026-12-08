export default {
  name: "context-window",
  title: "Context window",
  category: "AI",
  description:
    "A waffle grid of a model's context window: what fills it, how much is free, and where compaction kicks in.",
  dependencies: [],
  imports: "ContextWindow",
  usage: `<ContextWindow
  limit={200_000}
  threshold={160_000}
  segments={[
    { id: "system", label: "System", value: 6_000 },
    { id: "tools", label: "Tools", value: 14_000 },
    { id: "files", label: "Files", value: 18_000 },
    { id: "summary", label: "Summary", value: 8_000 },
    { id: "messages", label: "Messages", value: 78_800 },
  ]}
  action={<button type="button">Compact now</button>}
/>`,
  notes:
    "Each cell stands for `limit / cells` tokens (1,000 with the defaults of 200 cells in rows of 20). Segments fill the grid in order from the top left using cumulative rounding, so cell counts always add up to the rounded total, and whatever is left is drawn as free cells. Segments take `var(--color-chart-1)` to `var(--color-chart-5)` by index unless they set `color`. A `threshold` draws a dashed warning-colored line between the cells before and after it (stepping across a row when it does not land on a row boundary), tints the free cells past it, and writes the default footer: “Compaction starts at 160k”, or a past-the-threshold note once usage crosses it. Pass `footer` to replace that text, or `footer={null}` to hide the row. Hovering or focusing a legend row highlights its cells and dims the rest, and hovering a cell highlights its row. Segments with a value of 0 stay in the legend, so the layout holds steady while values change, and cells recolor in a short wave when they do. Cells pop in on mount; both animations are skipped under reduced motion. The legend sits beside the grid when the card is wide enough and below it otherwise. Every part has a `data-slot`, such as `context-window-cell`, `context-window-threshold`, and `context-window-legend-item`; `formatTokens` is exported for matching labels elsewhere.",
  previewWidth: 480,
  examples: [
    {
      name: "context-window-demo",
      title: "Mid-conversation",
      description:
        "124.8k of a 200k window, with compaction at 160k and a Compact now action.",
    },
    {
      name: "context-window-compact-demo",
      title: "Compaction",
      description:
        "Compact now folds 78.8k of messages into a 14.6k summary and the grid re-packs; Restore brings them back.",
    },
  ],
  api: [
    ["limit", "number", "Size of the context window in tokens."],
    [
      "segments",
      "{ id: string; label: string; value: number; color?: string }[]",
      "Token counts in fill order. color is any CSS color and defaults to the chart palette by index.",
    ],
    [
      "threshold?",
      "number",
      "Compaction point in tokens. Adds the dashed line, the warm tint past it, and the default footer.",
    ],
    ["title?", "React.ReactNode", 'Card heading. Defaults to "Context window".'],
    ["cells?", "number", "Number of cells in the grid. Defaults to 200."],
    ["columns?", "number", "Cells per row. Defaults to 20."],
    [
      "footer?",
      "React.ReactNode | null",
      "Replaces the footer text. Defaults to the compaction note when threshold is set; null hides it.",
    ],
    [
      "action?",
      "React.ReactNode",
      "Placed at the bottom right, such as a Compact now button.",
    ],
    [
      "formatValue?",
      "(tokens: number) => string",
      'Formats every token count. Defaults to "6.0k", "124.8k", "200k".',
    ],
    ["freeLabel?", "string", 'Legend label for unused space. Defaults to "Free".'],
    [
      "formatTokens",
      "(tokens: number) => string",
      "The default formatter, exported for matching labels elsewhere.",
    ],
  ],
} as const;
