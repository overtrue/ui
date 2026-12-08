import { useState } from "react";
import {
  IconBrandSentry,
  IconCode,
  IconDatabase,
  IconPencil,
  IconRoute,
} from "@tabler/icons-react";
import {
  AgentTimeline,
  type AgentLane,
  type AgentLink,
  type AgentSegment,
} from "@/registry/overtrue/agent-timeline";

// Acme Studio's on-call assistant investigating a checkout latency regression:
// the planner fans out to three investigators, correlates their findings, and
// hands the write-up to a writer before reviewing the final answer.
const lanes: AgentLane[] = [
  {
    id: "planner",
    label: "Planner",
    color: "var(--color-muted-foreground)",
    icon: <IconRoute />,
  },
  {
    id: "sentry",
    label: "Sentry",
    color: "var(--color-chart-1)",
    icon: <IconBrandSentry />,
  },
  {
    id: "code",
    label: "Code",
    color: "var(--color-chart-4)",
    icon: <IconCode />,
  },
  {
    id: "db",
    label: "Database",
    color: "var(--color-chart-3)",
    icon: <IconDatabase />,
  },
  {
    id: "writer",
    label: "Writer",
    color: "var(--color-chart-2)",
    icon: <IconPencil />,
  },
];

const segments: AgentSegment[] = [
  // Planner
  { id: "p-plan", lane: "planner", start: 0, end: 1.6, kind: "thinking", label: "Plan", description: "Split the investigation into errors, recent changes, and query latency.", stats: [{ label: "Duration", value: "1.6s" }, { label: "Tokens", value: "412 tokens" }] },
  { id: "p-wait-1", lane: "planner", start: 1.6, end: 14.6, kind: "waiting", title: "Waiting on investigators", description: "Blocked until Sentry, Code, and Database report back." },
  { id: "p-correlate", lane: "planner", start: 14.6, end: 17, kind: "thinking", label: "Correlate", description: "The pool size dropped from 40 to 12 in #4821; slow queries line up with pool exhaustion in eu-west.", stats: [{ label: "Duration", value: "2.4s" }, { label: "Tokens", value: "2,180 tokens" }, { label: "Cost", value: "$0.007" }] },
  { id: "p-wait-2", lane: "planner", start: 17, end: 22.4, kind: "waiting", title: "Waiting on writer" },
  { id: "p-review", lane: "planner", start: 22.4, end: 24, kind: "tool", label: "Review", title: "Review draft", description: "Checked every claim in the draft against the collected evidence.", stats: [{ label: "Duration", value: "1.6s" }, { label: "Tokens", value: "960 tokens" }] },
  { id: "p-answer", lane: "planner", start: 24, end: 27.4, kind: "done", label: "Answer", title: "Final answer", description: "Revert the pool change and raise the statement timeout for the regional report.", stats: [{ label: "Duration", value: "3.4s" }, { label: "Tokens", value: "1,530 tokens" }, { label: "Cost", value: "$0.011" }] },

  // Sentry
  { id: "s-scope", lane: "sentry", start: 1.7, end: 4.6, kind: "thinking", label: "Scope" },
  { id: "s-search", lane: "sentry", start: 4.6, end: 8.4, label: "Search Sentry", description: "Transactions on /api/checkout above 800ms since 12:00.", stats: [{ label: "Duration", value: "3.8s" }, { label: "Events", value: "1,284 events" }] },
  { id: "s-group", lane: "sentry", start: 8.4, end: 10.8, label: "Group", description: "Grouped slow transactions by region and release.", stats: [{ label: "Duration", value: "2.4s" }, { label: "Groups", value: "6 groups" }] },
  { id: "s-sum", lane: "sentry", start: 10.8, end: 12.3, kind: "thinking", label: "Summarize" },

  // Code
  { id: "c-scope", lane: "code", start: 1.7, end: 4, kind: "thinking" },
  { id: "c-search", lane: "code", start: 4, end: 7.4, label: "Search", description: "Commits touching the checkout service in the last 24 hours.", stats: [{ label: "Duration", value: "3.4s" }, { label: "Commits", value: "3 commits" }] },
  { id: "c-diff", lane: "code", start: 7.4, end: 10.4, label: "Read diff", title: "Read diff #4821", description: "db/pool.ts: max connections lowered from 40 to 12.", stats: [{ label: "Duration", value: "3.0s" }, { label: "Lines", value: "+18 −42" }] },
  { id: "c-compare", lane: "code", start: 10.4, end: 13.8, kind: "thinking", label: "Compare" },

  // Database
  { id: "d-scope", lane: "db", start: 1.7, end: 3.4, kind: "thinking" },
  { id: "d-failed", lane: "db", start: 3.4, end: 5.7, kind: "failed", label: "Failed", title: "Query PostgreSQL", description: "Timed out after 2.3s against the default 2s statement timeout.", stats: [{ label: "Duration", value: "2.3s" }, { label: "Error", value: "57014 query_canceled" }], retryable: true },
  { id: "d-retry", lane: "db", start: 5.7, end: 8.3, kind: "waiting", title: "Backing off", description: "Waiting before retrying with a longer timeout." },
  { id: "d-query", lane: "db", start: 8.3, end: 11.1, label: "Query", title: "Query PostgreSQL", description: "p95 latency by region, last 2 hours. Succeeded with a 10s timeout after the first call timed out.", stats: [{ label: "Duration", value: "2.8s" }, { label: "Tokens", value: "1,240 tokens" }, { label: "Cost", value: "$0.004" }], retryable: true },
  { id: "d-explain", lane: "db", start: 11.1, end: 13.4, kind: "thinking", label: "Explain" },

  // Writer
  { id: "w-wait", lane: "writer", start: 1.7, end: 17.1, kind: "waiting", title: "Waiting on planner" },
  { id: "w-draft", lane: "writer", start: 17.1, end: 21.4, label: "Draft", title: "Draft incident summary", description: "Wrote the timeline, root cause, and two remediation options.", stats: [{ label: "Duration", value: "4.3s" }, { label: "Tokens", value: "3,920 tokens" }, { label: "Cost", value: "$0.021" }] },
  { id: "w-polish", lane: "writer", start: 21.4, end: 22.3, kind: "thinking" },
];

const links: AgentLink[] = [
  { from: "p-plan", to: "s-scope" },
  { from: "p-plan", to: "c-scope" },
  { from: "p-plan", to: "d-scope" },
  { from: "s-sum", to: "p-correlate" },
  { from: "c-compare", to: "p-correlate" },
  { from: "d-explain", to: "p-correlate" },
  { from: "p-correlate", to: "w-draft", color: "var(--color-chart-2)" },
  { from: "w-polish", to: "p-review" },
];

export default function AgentTimelineDemo() {
  const [retried, setRetried] = useState<string | null>(null);
  return (
    <AgentTimeline
      title="Investigate p95 latency spike"
      description={
        retried
          ? `Retry queued for ${retried}.`
          : "5 agents · 58.2k tokens · Today, 14:02"
      }
      lanes={lanes}
      segments={segments}
      links={links}
      duration={28}
      defaultTime={26.4}
      onRetry={(segment) => setRetried(segment.title ?? segment.id)}
    />
  );
}
