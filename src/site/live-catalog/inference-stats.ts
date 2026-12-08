export default {
  name: "inference-stats",
  title: "Inference stats",
  category: "AI",
  description:
    "One model call at a glance: latency, speed, output, and cost in a ruled row, then the token split as a segmented bar.",
  dependencies: [],
  imports: "InferenceStats",
  exampleImports:
    'import { IconSparkles } from "@tabler/icons-react"',
  usage: `<InferenceStats
  icon={<IconSparkles className="text-[#d97757]" />}
  model="Claude Opus 5.5"
  caption="Final answer"
  stats={[
    { label: "First token", value: "420 ms" },
    { label: "Speed", value: "86 tok/s" },
    { label: "Output", value: "3,412" },
    { label: "Cost", value: "$0.16" },
  ]}
  usage={[
    { id: "input", label: "Input", value: 26900 },
    { id: "cached", label: "Cached", value: 22100 },
    { id: "output", label: "Output", value: 9200 },
  ]}
/>`,
  notes:
    "Stats sit in one row divided by hairlines and wrap to two by two when the card is narrower than 24rem of its own width. Usage segments are sized by value with 4px gaps; colors default to chart-1, chart-4, then a neutral, or pass `color`. Hover a segment, or hover or focus a legend item, to light it and swap its short value for the exact count and share. `formatValue` controls the short form (26.9k) and `formatExact` the long one (26,912 tokens). The icon slot takes any 18px mark.",
  previewWidth: 460,
  examples: [
    {
      name: "inference-stats-demo",
      title: "Final answer",
      description:
        "The last call of an agent run: 58.2k tokens, mostly input and cache reads.",
    },
  ],
  api: [
    ["model", "React.ReactNode", "Model name."],
    ["icon?", "React.ReactNode", "Model mark before the name."],
    ["caption?", "React.ReactNode", "Muted text at the top right."],
    [
      "stats",
      "{ label: React.ReactNode; value: React.ReactNode }[]",
      "Two to four headline figures.",
    ],
    [
      "usage",
      "{ id: string; label: string; value: number; color?: string }[]",
      "Token breakdown for the segmented bar and legend.",
    ],
    [
      "formatValue?",
      "(value: number) => string",
      "Short legend format. Defaults to 26.9k style.",
    ],
    [
      "formatExact?",
      "(value: number) => string",
      'Exact format on hover. Defaults to "26,912 tokens".',
    ],
  ],
} as const;
