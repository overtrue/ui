import { InferenceStats } from "@/registry/overtrue/inference-stats";

/** A twelve-ray burst, in the spirit of a model provider's mark. */
function ModelMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="text-[#d97757]">
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="12"
          y1="12"
          x2="12"
          y2={i % 2 ? 3.5 : 1.5}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </svg>
  );
}

// 26.9k input + 22.1k cached + 9.2k output = 58.2k tokens for the final call.
export default function InferenceStatsDemo() {
  return (
    <InferenceStats
      className="max-w-md"
      icon={<ModelMark />}
      model="Claude Opus 5.5"
      caption="Final answer"
      stats={[
        { label: "First token", value: "420 ms" },
        { label: "Speed", value: "86 tok/s" },
        { label: "Output", value: "9,188" },
        { label: "Cost", value: "$0.16" },
      ]}
      usage={[
        {
          id: "input",
          label: "Input",
          value: 26_912,
          color: "var(--color-chart-1)",
        },
        {
          id: "cached",
          label: "Cached",
          value: 22_140,
          color: "var(--color-chart-4)",
        },
        { id: "output", label: "Output", value: 9_188 },
      ]}
    />
  );
}
