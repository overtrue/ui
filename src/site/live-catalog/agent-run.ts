export default {
  name: "agent-run",
  title: "Agent run",
  category: "Blocks",
  description:
    "The full page for one multi-agent run: header with status and actions, the agent timeline, steps awaiting approval, inference stats and the context window.",
  dependencies: [],
  imports: "AgentRun, sampleAgentRun",
  usage: "<AgentRun data={sampleAgentRun} />",
  notes:
    "Pass one `AgentRunData` object. `timeline` feeds `AgentTimeline` (lanes, segments, links, duration and the resting playhead `time`); the header counts agents from its lanes. Replay starts at 0. Select a segment to pause at its start. Share copies the page URL and reports the clipboard result, or delegates to `onShare`. The ⋯ menu copies the run ID or downloads the run as JSON. `steps.items` are `RunSteps` rows; give one a `code` string to show it in a monospaced block when expanded. The Steps / Messages / Raw tabs show the steps, the `steps.messages` transcript and a JSON summary of the run. Deny and Approve are local state with an Undo, reported through `onDecision`; set `steps.approval: false` to hide them. `model` feeds `InferenceStats`, and `context` feeds `ContextWindow`; when `context.compacted` is set, Compact now swaps in those segments, reports the tokens freed and calls `onCompact`. Below 896px the two columns stack. `sampleAgentRun` is the fictional “Investigate p95 latency spike” run for Acme Studio's on-call assistant; its token totals reconcile (26.9k input + 22.1k cached + 9.2k output = 58.2k).",
  previewWidth: 1180,
  previewHeight: 1080,
  examples: [
    {
      name: "agent-run-demo",
      title: "Investigate p95 latency spike",
      description:
        "Replay the run, hover any step on the timeline, approve the proposed fix, or compact the context window.",
    },
  ],
  api: [
    [
      "data",
      "AgentRunData",
      "Title, status, run ID, start time, total tokens, the timeline, steps and messages, model stats and the context window.",
    ],
    ["headingAs?", '"h1" | "h2" | "h3"', "Heading element for the run title. Defaults to h2."],
    ["onReplay", "() => void", "Called after Replay rewinds and starts the timeline."],
    ["onShare", "() => void", "Replaces the default Share behaviour of copying the page URL."],
    [
      "onDecision",
      "(decision: \"approved\" | \"denied\" | null) => void",
      "Called when the proposed fix is approved, denied, or the choice is undone.",
    ],
    ["onCompact", "() => void", "Called after the context window is compacted."],
  ],
} as const;
