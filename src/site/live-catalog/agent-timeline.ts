export default {
  name: "agent-timeline",
  title: "Agent timeline",
  category: "AI",
  description:
    "A multi-agent run on a shared time axis: one lane per agent, thinking, tool calls, waits, and failures as bars, dashed handoffs between them, and a playhead you can play, scrub, and speed up.",
  dependencies: [],
  imports: "AgentTimeline",
  usage: `<AgentTimeline
  title="Investigate p95 latency spike"
  duration={28}
  defaultTime={26.4}
  lanes={[
    { id: "planner", label: "Planner" },
    { id: "db", label: "Database" },
  ]}
  segments={[
    { id: "plan", lane: "planner", start: 0, end: 1.6, kind: "thinking", label: "Plan" },
    { id: "fail", lane: "db", start: 1.7, end: 4, kind: "failed", label: "Failed", retryable: true },
    {
      id: "query", lane: "db", start: 4.2, end: 7, label: "Query",
      title: "Query PostgreSQL",
      description: "p95 latency by region, last 2 hours.",
      stats: [{ label: "Duration", value: "2.8s" }, { label: "Tokens", value: "1,240 tokens" }],
    },
  ]}
  links={[{ from: "plan", to: "fail" }]}
  onRetry={(segment) => console.log("retry", segment.id)}
/>`,
  notes:
    "Times are seconds from the start of the run. Each lane takes `var(--color-chart-1)` to `var(--color-chart-5)` by index unless it sets `color`, so runs follow the theme. Segment `kind` picks the treatment: `tool` (default) is the solid lane color with contrast-mixed text, `thinking` a translucent tint with a hairline, `waiting` a neutral hatch, `failed` a destructive outline with a ×, and `done` a solid bar with a check; the legend lists only the kinds present. `links` draw dashed elbow connectors from the end of one segment to the start of another, colored by the source lane, with ringed dots where they meet a bar. Segments ahead of the playhead fade, and a segment the playhead is crossing fades only past it. Playback, playhead time, and speed are each controlled or uncontrolled (`time`/`defaultTime`, `playing`/`defaultPlaying`, `speed`/`defaultSpeed`); playing advances with requestAnimationFrame and stops at `duration`, and the play button restarts a finished run. Click or tap the track, drag the playhead or use arrow keys to pause and seek. On narrow touchscreens, swipe across the track to scroll without changing the time. Reduced motion skips initial autoplay. Use the arrow keys in Playback speed to change the rate. Hovering or focusing a segment opens a popover with its icon, title, description, stats, and a Retry action when `retryable` and `onRetry` are set; `renderTooltip` replaces the content. The segments are one tab stop: Left and Right move within a lane, Up and Down jump to the nearest segment in the next lane, Home and End go to the ends of the lane, Enter selects, R retries, and Escape closes the popover. The playhead dot is a slider: arrows step 1s (Shift for 5s), Space plays or pauses. Below 640px the track scrolls sideways while the agent names stay pinned. Every part has a `data-slot`, such as `agent-timeline-segment`, `agent-timeline-playhead`, and `agent-timeline-tooltip`.",
  previewWidth: 960,
  examples: [
    {
      name: "agent-timeline-demo",
      title: "Latency investigation",
      description:
        "Five agents investigate a checkout latency spike. The first database query times out and is retried; hover Query for its cost, or a failed bar to retry it.",
    },
    {
      name: "agent-timeline-live-demo",
      title: "Live playback",
      description:
        "A short support run. Change the speed, drag the playhead to pause, or restart it.",
    },
  ],
  api: [
    [
      "lanes",
      "{ id: string; label: string; color?: string; icon?: React.ReactNode }[]",
      "One row per agent, top to bottom. color is any CSS color and defaults to the chart palette by index.",
    ],
    [
      "segments",
      '{ id: string; lane: string; start: number; end: number; label?: string; kind?: "thinking" | "tool" | "waiting" | "failed" | "done"; title?: string; description?: string; stats?: { label: string; value: string }[]; retryable?: boolean; icon?: React.ReactNode }[]',
      "Spans of work in seconds. label is drawn inside the bar; title, description, and stats fill the popover. Stats default to the duration.",
    ],
    [
      "links?",
      "{ from: string; to: string; color?: string }[]",
      "Handoffs from the end of segment from to the start of segment to, drawn as dashed connectors.",
    ],
    ["duration", "number", "Length of the run in seconds."],
    [
      "title? / description?",
      "React.ReactNode",
      "Heading and supporting text at the top left.",
    ],
    [
      "time? / defaultTime? / onTimeChange?",
      "number / (time: number) => void",
      "Playhead position in seconds. Uncontrolled it starts at duration, or at 0 when defaultPlaying.",
    ],
    [
      "playing? / defaultPlaying? / onPlayingChange?",
      "boolean / (playing: boolean) => void",
      "Whether playback is running. Playback stops itself at duration.",
    ],
    [
      "speed? / defaultSpeed? / onSpeedChange?",
      "number / (speed: number) => void",
      "Playback rate. Defaults to 1.",
    ],
    [
      "speeds?",
      "number[]",
      "Rates in the speed control. Defaults to [0.5, 1, 2].",
    ],
    [
      "onRetry?",
      "(segment: AgentSegment) => void",
      "Called from the popover's Retry action, or R on a focused retryable segment.",
    ],
    [
      "onSelect?",
      "(segment: AgentSegment) => void",
      "Called when a segment is clicked or activated with Enter or Space.",
    ],
    [
      "renderTooltip?",
      "(segment: AgentSegment, context: { lane: AgentLane; color: string; retry?: () => void }) => React.ReactNode",
      "Replaces the popover content; the popover chrome and positioning are kept.",
    ],
    [
      "tickFormatter? / timeFormatter?",
      "(seconds: number) => string",
      'Format axis ticks ("5s") and the playhead badge ("26.4s").',
    ],
    [
      "toolbar?",
      "React.ReactNode",
      "Extra controls placed before the restart, play, and speed controls.",
    ],
    [
      "showLaneLabels? / showLegend?",
      "boolean",
      "Show the pinned agent name column and the kind legend. Both default to true.",
    ],
  ],
} as const;
