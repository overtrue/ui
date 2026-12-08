import { useState } from "react";
import {
  IconArrowsMinimize,
  IconBrandSentry,
  IconCheck,
  IconCircleCheckFilled,
  IconClock,
  IconCode,
  IconCoins,
  IconDatabase,
  IconDots,
  IconHash,
  IconPencil,
  IconPlayerPlay,
  IconRoute,
  IconShare2,
  IconSparkles,
  IconUsers,
} from "@tabler/icons-react";
import {
  AgentTimeline,
  type AgentLane,
  type AgentLink,
  type AgentSegment,
} from "@/registry/overtrue/agent-timeline";
import { ContextWindow } from "@/registry/overtrue/context-window";
import { InferenceStats } from "@/registry/overtrue/inference-stats";
import { RunSteps, type RunStep } from "@/registry/overtrue/run-steps";
import { Scene } from "./shared";

// One run of the studio's on-call assistant. The planner fans out to three
// investigators, correlates their findings and hands the write-up to a writer.
const lanes: AgentLane[] = [
  { id: "planner", label: "Planner", color: "var(--color-muted-foreground)", icon: <IconRoute /> },
  { id: "sentry", label: "Sentry", color: "var(--color-chart-1)", icon: <IconBrandSentry /> },
  { id: "code", label: "Code", color: "var(--color-chart-4)", icon: <IconCode /> },
  { id: "db", label: "Database", color: "var(--color-chart-3)", icon: <IconDatabase /> },
  { id: "writer", label: "Writer", color: "var(--color-chart-2)", icon: <IconPencil /> },
];

const segments: AgentSegment[] = [
  { id: "p-plan", lane: "planner", start: 0, end: 1.6, kind: "thinking", label: "Plan", description: "Split the investigation into errors, recent changes and query latency.", stats: [{ label: "Duration", value: "1.6s" }, { label: "Tokens", value: "412 tokens" }] },
  { id: "p-wait-1", lane: "planner", start: 1.6, end: 14.6, kind: "waiting", title: "Waiting on investigators", description: "Blocked until Sentry, Code and Database report back." },
  { id: "p-correlate", lane: "planner", start: 14.6, end: 17, kind: "thinking", label: "Correlate", description: "The pool size dropped from 40 to 12 in #4821; slow queries line up with pool exhaustion in eu-west.", stats: [{ label: "Duration", value: "2.4s" }, { label: "Tokens", value: "2,180 tokens" }, { label: "Cost", value: "$0.007" }] },
  { id: "p-wait-2", lane: "planner", start: 17, end: 22.4, kind: "waiting", title: "Waiting on writer" },
  { id: "p-review", lane: "planner", start: 22.4, end: 24, kind: "tool", label: "Review", title: "Review draft", description: "Checked every claim in the draft against the collected evidence.", stats: [{ label: "Duration", value: "1.6s" }, { label: "Tokens", value: "960 tokens" }] },
  { id: "p-answer", lane: "planner", start: 24, end: 27.4, kind: "done", label: "Answer", title: "Final answer", description: "Revert the pool change and raise the statement timeout for the regional report.", stats: [{ label: "Duration", value: "3.4s" }, { label: "Tokens", value: "1,530 tokens" }, { label: "Cost", value: "$0.011" }] },
  { id: "s-scope", lane: "sentry", start: 1.7, end: 4.6, kind: "thinking", label: "Scope" },
  { id: "s-search", lane: "sentry", start: 4.6, end: 8.4, label: "Search Sentry", description: "Transactions on /api/checkout above 800ms since 12:00.", stats: [{ label: "Duration", value: "3.8s" }, { label: "Events", value: "1,284 events" }] },
  { id: "s-group", lane: "sentry", start: 8.4, end: 10.8, label: "Group", description: "Grouped slow transactions by region and release.", stats: [{ label: "Duration", value: "2.4s" }, { label: "Groups", value: "6 groups" }] },
  { id: "s-sum", lane: "sentry", start: 10.8, end: 12.3, kind: "thinking", label: "Summarize" },
  { id: "c-scope", lane: "code", start: 1.7, end: 4, kind: "thinking" },
  { id: "c-search", lane: "code", start: 4, end: 7.4, label: "Search", description: "Commits touching the checkout service in the last 24 hours.", stats: [{ label: "Duration", value: "3.4s" }, { label: "Commits", value: "3 commits" }] },
  { id: "c-diff", lane: "code", start: 7.4, end: 10.4, label: "Read diff", title: "Read diff #4821", description: "db/pool.ts: max connections lowered from 40 to 12.", stats: [{ label: "Duration", value: "3.0s" }, { label: "Lines", value: "+18 −42" }] },
  { id: "c-compare", lane: "code", start: 10.4, end: 13.8, kind: "thinking", label: "Compare" },
  { id: "d-scope", lane: "db", start: 1.7, end: 3.4, kind: "thinking" },
  { id: "d-failed", lane: "db", start: 3.4, end: 5.7, kind: "failed", label: "Failed", title: "Query PostgreSQL", description: "Timed out after 2.3s against the default 2s statement timeout.", stats: [{ label: "Duration", value: "2.3s" }, { label: "Error", value: "57014 query_canceled" }], retryable: true },
  { id: "d-retry", lane: "db", start: 5.7, end: 8.3, kind: "waiting", title: "Backing off", description: "Waiting before retrying with a longer timeout." },
  { id: "d-query", lane: "db", start: 8.3, end: 11.1, label: "Query", title: "Query PostgreSQL", description: "p95 latency by region, last 2 hours. Succeeded with a 10s timeout after the first call timed out.", stats: [{ label: "Duration", value: "2.8s" }, { label: "Tokens", value: "1,240 tokens" }, { label: "Cost", value: "$0.004" }], retryable: true },
  { id: "d-explain", lane: "db", start: 11.1, end: 13.4, kind: "thinking", label: "Explain" },
  { id: "w-wait", lane: "writer", start: 1.7, end: 17.1, kind: "waiting", title: "Waiting on planner" },
  { id: "w-draft", lane: "writer", start: 17.1, end: 21.4, label: "Draft", title: "Draft incident summary", description: "Wrote the timeline, root cause and two remediation options.", stats: [{ label: "Duration", value: "4.3s" }, { label: "Tokens", value: "3,920 tokens" }, { label: "Cost", value: "$0.021" }] },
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

const query = `SELECT region,
       percentile_cont(0.95) WITHIN GROUP (ORDER BY ms) AS p95
  FROM request_latency
 WHERE route = '/api/checkout'
   AND at > now() - interval '2 hours'
 GROUP BY region
 ORDER BY p95 DESC;`;

const steps: RunStep[] = [
  { id: "deploys", title: "Read deploy history for api-service", status: "done", meta: "2.6s · 3 commits" },
  { id: "sentry", title: "Search Sentry for pool exhaustion", status: "error", meta: "Timed out after 2.3s" },
  {
    id: "latency",
    title: "Query p95 latency by region",
    status: "done",
    meta: "2.8s · 24 rows",
    defaultOpen: true,
    detail: (
      <pre className="m-0 overflow-x-auto rounded-xl border bg-muted/40 p-4 font-mono text-[12.5px] leading-6 text-foreground/90">
        {query}
      </pre>
    ),
  },
  { id: "fix", title: "Draft connection pool fix", status: "done", meta: "2.3s" },
];

const contextSegments = [
  { id: "system", label: "System", value: 6_000, color: "var(--color-chart-4)" },
  { id: "tools", label: "Tools", value: 14_000, color: "var(--color-chart-2)" },
  { id: "files", label: "Files", value: 18_000, color: "var(--color-chart-3)" },
  { id: "summary", label: "Summary", value: 8_000, color: "color-mix(in oklab, var(--color-chart-1) 55%, white)" },
  { id: "messages", label: "Messages", value: 78_800, color: "var(--color-chart-1)" },
];

function PillButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      className="scene-button"
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default function AgentRun() {
  const [time, setTime] = useState(26.4);
  const [playing, setPlaying] = useState(false);
  const [decision, setDecision] = useState<"approved" | "denied" | null>(null);
  const [compacted, setCompacted] = useState(false);
  const context = compacted
    ? contextSegments.map((segment) =>
        segment.id === "messages"
          ? { ...segment, value: 12_400 }
          : segment.id === "summary"
            ? { ...segment, value: 15_200 }
            : segment,
      )
    : contextSegments;
  const used = context.reduce((sum, segment) => sum + segment.value, 0);
  return (
    <Scene
      id="agent-run"
      eyebrow="Agent runs · On-call assistant"
      title="Investigate p95 latency spike"
      badge={
        <span className="scene-status-pill is-success">
          <IconCheck size={13} stroke={2.25} />
          Completed
        </span>
      }
      meta={
        <>
          <span>
            <IconHash size={15} stroke={1.75} />
            RUN-4291
          </span>
          <span>
            <IconClock size={15} stroke={1.75} />
            Today, 14:02:11
          </span>
          <span>
            <IconUsers size={15} stroke={1.75} />5 agents
          </span>
          <span>
            <IconCoins size={15} stroke={1.75} />
            58.2k tokens
          </span>
        </>
      }
      actions={
        <>
          <PillButton
            onClick={() => {
              setTime(0);
              setPlaying(true);
            }}
          >
            <IconPlayerPlay size={15} stroke={1.75} />
            Replay
          </PillButton>
          <PillButton>
            <IconShare2 size={15} stroke={1.75} />
            Share
          </PillButton>
          <PillButton label="More actions">
            <IconDots size={16} stroke={1.75} />
          </PillButton>
        </>
      }
    >
      <div className="scene-run">
        <AgentTimeline
          className="scene-run-timeline"
          title="Timeline"
          description="Hover a step for its input, timing and cost."
          lanes={lanes}
          segments={segments}
          links={links}
          duration={28}
          time={time}
          onTimeChange={setTime}
          playing={playing}
          onPlayingChange={setPlaying}
        />
        <div className="scene-run-grid">
          <RunSteps
            title="Investigation"
            tabs={["Steps", "Messages", "Raw"]}
            summary="The p95 spike started after v2.41 changed the connection pool. I will check logs, query latency by region, then propose a fix."
            steps={steps}
            actions={
              decision ? (
                <span className="scene-run-decision" role="status">
                  <IconCircleCheckFilled size={16} />
                  {decision === "approved"
                    ? "Fix approved · opening pull request"
                    : "Fix denied · the assistant will stop here"}
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    className="scene-button"
                    onClick={() => setDecision("denied")}
                  >
                    Deny
                  </button>
                  <button
                    type="button"
                    className="scene-button is-primary"
                    onClick={() => setDecision("approved")}
                  >
                    <IconCheck size={15} stroke={2} />
                    Approve
                  </button>
                </>
              )
            }
          />
          <div className="scene-run-aside">
            <InferenceStats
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
                { id: "input", label: "Input", value: 26_900, color: "var(--color-chart-1)" },
                { id: "cached", label: "Cached", value: 22_100, color: "var(--color-chart-4)" },
                { id: "output", label: "Output", value: 9_200, color: "color-mix(in oklab, var(--color-muted-foreground) 60%, transparent)" },
              ]}
            />
            <ContextWindow
              limit={200_000}
              threshold={160_000}
              segments={context}
              action={
                <button
                  type="button"
                  className="scene-button"
                  disabled={compacted}
                  onClick={() => setCompacted(true)}
                >
                  <IconArrowsMinimize size={15} stroke={1.75} />
                  {compacted ? "Compacted" : "Compact now"}
                </button>
              }
              aria-label={`Context window, ${Math.round(used / 100) / 10}k of 200k tokens used`}
            />
          </div>
        </div>
      </div>
    </Scene>
  );
}
