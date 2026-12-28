export default {
  name: "run-steps",
  title: "Run steps",
  category: "AI",
  description:
    "An agent's plan and the steps it took, each with status and timing, expandable to its query or output, with an approval footer.",
  dependencies: [],
  imports: "RunSteps, RunApproval",
  usage: `<RunSteps
  title="Investigation"
  summary="Restore the previous connection limit after the v2.41 latency spike?"
  steps={[
    { id: "deploys", title: "Read deploy history", status: "done", meta: "2.6s · 3 commits" },
    { id: "timeout", title: "Query PostgreSQL", status: "error", meta: "Timed out after 2.3s" },
    {
      id: "latency",
      title: "Retry p95 by region",
      status: "done",
      meta: "2.8s · 24 rows",
      defaultOpen: true,
      detail: <pre>{"SELECT region, percentile_cont(0.95) WITHIN GROUP (ORDER BY ms) FROM request_latency GROUP BY region;"}</pre>,
    },
  ]}
  actions={<RunApproval />}
/>`,
  notes:
    "Each step shows a status icon (done, running, error, or pending), its title, and right-aligned `meta`, which turns destructive for errors. Steps with `detail` become disclosure buttons with `aria-expanded` and `aria-controls`, and open with an animated height; control them with `expanded` or seed them with `defaultExpanded` or a step's `defaultOpen`. `tabs` adds a segmented control (arrow keys move between tabs); the first tab shows the steps, and `renderTab` returns content for the others, or undefined to keep the steps. `actions` sits in a right-aligned footer. Use `RunApproval` for a local approve, deny and undo flow. Its optional `onDecision` receives `\"approved\"`, `\"denied\"` or `null` on undo. On narrow cards the meta drops under the title so titles do not truncate.",
  previewWidth: 600,
  examples: [
    {
      name: "run-steps-demo",
      title: "Latency investigation",
      description:
        "Four steps of an on-call agent, one timed out and one expanded to its SQL, waiting for approval of the fix.",
    },
  ],
  api: [
    [
      "steps",
      '{ id: string; title: React.ReactNode; status: "done" | "running" | "error" | "pending"; meta?: React.ReactNode; detail?: React.ReactNode; defaultOpen?: boolean }[]',
      "The steps, in order.",
    ],
    ["title?", "React.ReactNode", "Card heading."],
    ["summary?", "React.ReactNode", "Muted paragraph above the steps."],
    [
      "tabs?",
      "(string | { value: string; label: React.ReactNode })[]",
      "Segmented control in the header. The first tab shows the steps.",
    ],
    [
      "tab? / defaultTab? / onTabChange?",
      "string / (tab: string) => void",
      "Selected tab, controlled or not.",
    ],
    [
      "renderTab?",
      "(tab: string) => React.ReactNode",
      "Content for a tab; undefined keeps the steps.",
    ],
    ["actions?", "React.ReactNode", "Footer controls, aligned right."],
    [
      "expanded? / defaultExpanded? / onExpandedChange?",
      "string[] / (ids: string[]) => void",
      "Ids of open steps, controlled or not.",
    ],
    ["children?", "React.ReactNode", "Extra content under the steps."],
  ],
} as const;
