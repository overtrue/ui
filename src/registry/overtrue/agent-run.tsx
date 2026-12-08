"use client";

import * as React from "react";
import {
  IconAlertTriangleFilled,
  IconArrowBackUp,
  IconArrowsMinimize,
  IconBrandSentry,
  IconCheck,
  IconCircleCheckFilled,
  IconCircleXFilled,
  IconClock,
  IconCode,
  IconCoins,
  IconCopy,
  IconDatabase,
  IconDots,
  IconDownload,
  IconHash,
  IconLoader2,
  IconPencil,
  IconPlayerPlay,
  IconRoute,
  IconShare2,
  IconSparkles,
  IconUsers,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import {
  AgentTimeline,
  type AgentLane,
  type AgentLink,
  type AgentSegment,
} from "./agent-timeline";
import {
  ContextWindow,
  formatTokens,
  type ContextWindowSegment,
} from "./context-window";
import { InferenceStats, type InferenceStat, type InferenceUsage } from "./inference-stats";
import { RunSteps, type RunStep } from "./run-steps";

export type AgentRunStatus = "completed" | "running" | "failed";

export interface AgentRunStep extends Omit<RunStep, "detail"> {
  /** Code shown when the step is expanded, e.g. the SQL a tool ran. */
  code?: string;
  /** Any other content for the expanded step. Drawn under `code`. */
  detail?: React.ReactNode;
}

export interface AgentRunMessage {
  id: string;
  role: "user" | "assistant" | "tool";
  /** Who sent it, e.g. "Planner" or "query_postgres". */
  author?: string;
  content: string;
  /** e.g. "14:02:11". */
  time?: string;
}

export interface AgentRunData {
  title: string;
  status: AgentRunStatus;
  runId: string;
  /** When the run started, preformatted, e.g. "Today, 14:02:11". */
  startedAt: string;
  /** Total tokens across every agent. */
  tokens: number;
  timeline: {
    lanes: AgentLane[];
    segments: AgentSegment[];
    links?: AgentLink[];
    /** Length of the run in seconds. */
    duration: number;
    /** Where the playhead rests before any replay. Defaults to the end. */
    time?: number;
  };
  steps: {
    title?: string;
    /** The agent's plan, shown above the steps. */
    summary?: string;
    items: AgentRunStep[];
    /** Ask for a decision under the steps. Defaults to true. */
    approval?: boolean;
    messages?: AgentRunMessage[];
  };
  model: {
    name: string;
    icon?: React.ReactNode;
    caption?: string;
    stats: InferenceStat[];
    usage: InferenceUsage[];
  };
  context: {
    limit: number;
    threshold?: number;
    segments: ContextWindowSegment[];
    /** Segments after compaction. Shows the Compact now action when set. */
    compacted?: ContextWindowSegment[];
  };
}

export type AgentRunDecision = "approved" | "denied";

export interface AgentRunProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: AgentRunData;
  /** Called after Replay rewinds the timeline. */
  onReplay?: () => void;
  /** Called by Share. Defaults to copying the page URL. */
  onShare?: () => void;
  /** Called when the proposed fix is approved, denied, or the choice is undone (null). */
  onDecision?: (decision: AgentRunDecision | null) => void;
  /** Called after the context window is compacted. */
  onCompact?: () => void;
}

const STATUS: Record<
  AgentRunStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  completed: {
    label: "Completed",
    className: "bg-success/10 text-success",
    icon: <IconCheck aria-hidden="true" size={13} stroke={2.25} />,
  },
  running: {
    label: "Running",
    className: "bg-info/10 text-info",
    icon: (
      <IconLoader2
        aria-hidden="true"
        size={13}
        stroke={2.25}
        className="animate-spin motion-reduce:animate-none"
      />
    ),
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/10 text-destructive",
    icon: <IconAlertTriangleFilled aria-hidden="true" size={12} />,
  },
};

const PILL =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none dark:hover:bg-white/[0.06]";

/** A full agent run: header, multi-agent timeline, steps with approval, inference stats and context window. */
export function AgentRun({
  data,
  onReplay,
  onShare,
  onDecision,
  onCompact,
  className,
  ...props
}: AgentRunProps) {
  const { timeline } = data;
  const [time, setTime] = React.useState(timeline.time ?? timeline.duration);
  const [playing, setPlaying] = React.useState(false);
  const [decision, setDecision] = React.useState<AgentRunDecision | null>(null);
  const [compacted, setCompacted] = React.useState(false);
  const [shared, setShared] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const status = STATUS[data.status];

  React.useEffect(() => {
    if (!shared) return;
    const timer = window.setTimeout(() => setShared(false), 1800);
    return () => window.clearTimeout(timer);
  }, [shared]);

  React.useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 1800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuRef.current?.querySelector<HTMLElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    menuRef.current
      ?.querySelector<HTMLElement>("[role=menuitem]")
      ?.focus();
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const replay = () => {
    setTime(0);
    setPlaying(true);
    onReplay?.();
  };

  const share = () => {
    if (onShare) onShare();
    else void navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setShared(true);
  };

  const decide = (next: AgentRunDecision | null) => {
    setDecision(next);
    onDecision?.(next);
  };

  const context =
    compacted && data.context.compacted ? data.context.compacted : data.context.segments;
  const usedBefore = data.context.segments.reduce((sum, s) => sum + s.value, 0);
  const used = context.reduce((sum, s) => sum + s.value, 0);

  const steps: RunStep[] = data.steps.items.map(({ code, detail, ...step }) => ({
    ...step,
    detail:
      code || detail ? (
        <div className="flex flex-col gap-3">
          {code ? (
            <pre className="m-0 overflow-x-auto rounded-xl border bg-muted/40 p-4 font-mono text-[12.5px] leading-6 text-foreground/90 dark:bg-black/20">
              <code>{code}</code>
            </pre>
          ) : null}
          {detail}
        </div>
      ) : undefined,
  }));

  const raw = React.useMemo(
    () =>
      JSON.stringify(
        {
          id: data.runId,
          title: data.title,
          status: data.status,
          tokens: data.tokens,
          duration_s: timeline.duration,
          agents: timeline.lanes.map((l) => l.id),
          steps: data.steps.items.map((s) => ({
            id: s.id,
            status: s.status,
            ...(typeof s.title === "string" ? { title: s.title } : {}),
            ...(typeof s.meta === "string" ? { meta: s.meta } : {}),
          })),
        },
        null,
        2,
      ),
    [data, timeline],
  );

  const renderTab = (tab: string) => {
    if (tab === "Raw")
      return (
        <pre className="m-0 max-h-[26rem] overflow-auto rounded-xl border bg-muted/40 p-4 font-mono text-[12px] leading-5 text-foreground/90 dark:bg-black/20">
          {raw}
        </pre>
      );
    if (tab === "Messages") {
      const messages = data.steps.messages ?? [];
      if (messages.length === 0)
        return <p className="text-[13px] text-muted-foreground">No messages recorded.</p>;
      return (
        <ol className="flex flex-col gap-3">
          {messages.map((m) => (
            <li key={m.id} className="flex flex-col gap-1">
              <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
                <span
                  className={cn(
                    "rounded-md px-1.5 py-px font-medium",
                    m.role === "user" && "bg-muted text-foreground",
                    m.role === "assistant" && "bg-info/10 text-info",
                    m.role === "tool" && "bg-warning/10 text-warning",
                  )}
                >
                  {m.author ?? m.role}
                </span>
                {m.time ? <span className="tabular-nums">{m.time}</span> : null}
              </span>
              <p
                className={cn(
                  "text-[13px] leading-[21px] text-pretty",
                  m.role === "tool" ? "font-mono text-[12px] text-muted-foreground" : "text-foreground/90",
                )}
              >
                {m.content}
              </p>
            </li>
          ))}
        </ol>
      );
    }
    return undefined;
  };

  return (
    <section
      data-slot="agent-run"
      aria-label={data.title}
      className={cn("@container/run flex min-w-0 flex-col gap-4 text-foreground", className)}
      {...props}
    >
      <header data-slot="agent-run-header" className="flex flex-col gap-3 @3xl/run:flex-row @3xl/run:items-start @3xl/run:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 className="min-w-0 text-[22px] leading-8 font-medium tracking-tight @xl/run:text-[26px]">
              {data.title}
            </h2>
            <span
              data-slot="agent-run-status"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium",
                status.className,
              )}
            >
              {status.icon}
              {status.label}
            </span>
          </div>
          <ul
            data-slot="agent-run-meta"
            aria-label="Run details"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground [&_svg]:shrink-0"
          >
            <li className="inline-flex items-center gap-1.5 tabular-nums">
              <IconHash aria-hidden="true" size={15} stroke={1.75} />
              <span className="sr-only">Run </span>
              {data.runId}
            </li>
            <li className="inline-flex items-center gap-1.5 tabular-nums">
              <IconClock aria-hidden="true" size={15} stroke={1.75} />
              {data.startedAt}
            </li>
            <li className="inline-flex items-center gap-1.5 tabular-nums">
              <IconUsers aria-hidden="true" size={15} stroke={1.75} />
              {timeline.lanes.length} agents
            </li>
            <li className="inline-flex items-center gap-1.5 tabular-nums">
              <IconCoins aria-hidden="true" size={15} stroke={1.75} />
              {formatTokens(data.tokens)} tokens
            </li>
          </ul>
        </div>
        <div data-slot="agent-run-actions" className="flex items-center gap-2">
          <button type="button" className={PILL} onClick={replay}>
            <IconPlayerPlay aria-hidden="true" size={15} stroke={1.75} />
            Replay
          </button>
          <button type="button" className={PILL} onClick={share} aria-live="polite">
            {shared ? (
              <IconCheck aria-hidden="true" size={15} stroke={2} className="text-success" />
            ) : (
              <IconShare2 aria-hidden="true" size={15} stroke={1.75} />
            )}
            {shared ? "Link copied" : "Share"}
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              className={cn(PILL, "w-8 justify-center px-0")}
              aria-label="More actions"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <IconDots aria-hidden="true" size={16} stroke={1.75} />
            </button>
            {menuOpen ? (
              <div
                role="menu"
                aria-label="Run actions"
                className="absolute end-0 top-full z-20 mt-1.5 flex w-48 flex-col rounded-xl border bg-popover p-1 text-popover-foreground shadow-[0_8px_24px_-8px_rgb(0_0_0/0.2)]"
              >
                {[
                  {
                    label: "Copy run ID",
                    icon: IconCopy,
                    run: () => {
                      void navigator.clipboard?.writeText(data.runId).catch(() => {});
                      setNotice(`Copied ${data.runId}`);
                    },
                  },
                  {
                    label: "Download trace",
                    icon: IconDownload,
                    run: () => {
                      const blob = new Blob([raw], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `${data.runId.toLowerCase()}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    },
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      item.run();
                      setMenuOpen(false);
                    }}
                    className="flex h-8 items-center gap-2 rounded-lg px-2 text-start text-[13px] outline-none hover:bg-muted focus-visible:bg-muted"
                  >
                    <item.icon aria-hidden="true" size={15} stroke={1.75} className="text-muted-foreground" />
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
            {notice ? (
              <span
                role="status"
                className="absolute end-0 top-full z-20 mt-1.5 rounded-lg bg-foreground px-2 py-1 text-[12px] whitespace-nowrap text-background"
              >
                {notice}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <AgentTimeline
        lanes={timeline.lanes}
        segments={timeline.segments}
        links={timeline.links}
        duration={timeline.duration}
        time={time}
        onTimeChange={setTime}
        playing={playing}
        onPlayingChange={setPlaying}
      />

      <div className="grid min-w-0 items-start gap-4 @4xl/run:grid-cols-2">
        <RunSteps
          title={data.steps.title}
          tabs={["Steps", "Messages", "Raw"]}
          renderTab={renderTab}
          summary={data.steps.summary}
          steps={steps}
          actions={
            data.steps.approval === false ? undefined : decision ? (
              <div role="status" className="flex w-full items-center justify-between gap-3">
                <span
                  className={cn(
                    "inline-flex min-w-0 items-center gap-1.5 text-[13px] font-medium",
                    decision === "approved" ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {decision === "approved" ? (
                    <IconCircleCheckFilled aria-hidden="true" size={16} className="shrink-0" />
                  ) : (
                    <IconCircleXFilled aria-hidden="true" size={16} className="shrink-0" />
                  )}
                  <span className="truncate">
                    {decision === "approved"
                      ? "Fix approved · opening a pull request"
                      : "Fix denied · the run stops here"}
                  </span>
                </span>
                <button type="button" className={PILL} onClick={() => decide(null)}>
                  <IconArrowBackUp aria-hidden="true" size={15} stroke={1.75} />
                  Undo
                </button>
              </div>
            ) : (
              <>
                <button type="button" className={PILL} onClick={() => decide("denied")}>
                  Deny
                </button>
                <button
                  type="button"
                  className={cn(
                    PILL,
                    "border-transparent bg-foreground text-background hover:bg-foreground/90 dark:hover:bg-foreground/90",
                  )}
                  onClick={() => decide("approved")}
                >
                  <IconCheck aria-hidden="true" size={15} stroke={2} />
                  Approve
                </button>
              </>
            )
          }
        />
        <div className="flex min-w-0 flex-col gap-4">
          <InferenceStats
            icon={data.model.icon}
            model={data.model.name}
            caption={data.model.caption}
            stats={data.model.stats}
            usage={data.model.usage}
          />
          <ContextWindow
            limit={data.context.limit}
            threshold={data.context.threshold}
            segments={context}
            footer={
              compacted ? (
                <span className="text-success">
                  Compacted · freed {formatTokens(usedBefore - used)} tokens
                </span>
              ) : undefined
            }
            action={
              data.context.compacted ? (
                <button
                  type="button"
                  className={PILL}
                  disabled={compacted}
                  onClick={() => {
                    setCompacted(true);
                    onCompact?.();
                  }}
                >
                  {compacted ? (
                    <IconCheck aria-hidden="true" size={15} stroke={2} />
                  ) : (
                    <IconArrowsMinimize aria-hidden="true" size={15} stroke={1.75} />
                  )}
                  {compacted ? "Compacted" : "Compact now"}
                </button>
              ) : undefined
            }
          />
        </div>
      </div>
    </section>
  );
}

/* Sample data --------------------------------------------------------------- */

const query = `SELECT region,
       percentile_cont(0.95) WITHIN GROUP (ORDER BY ms) AS p95
  FROM request_latency
 WHERE route = '/api/checkout'
   AND at > now() - interval '2 hours'
 GROUP BY region
 ORDER BY p95 DESC;`;

/**
 * Fictional run of Acme Studio's on-call assistant: the planner fans out to three
 * investigators, correlates their findings and hands the write-up to a writer.
 * Tokens reconcile: 26.9k input + 22.1k cached + 9.2k output = 58.2k.
 */
export const sampleAgentRun: AgentRunData = {
  title: "Investigate p95 latency spike",
  status: "completed",
  runId: "RUN-4291",
  startedAt: "Today, 14:02:11",
  tokens: 58_200,
  timeline: {
    duration: 28,
    time: 26.4,
    lanes: [
      { id: "planner", label: "Planner", color: "var(--color-muted-foreground)", icon: <IconRoute /> },
      { id: "sentry", label: "Sentry", color: "var(--color-chart-1)", icon: <IconBrandSentry /> },
      { id: "code", label: "Code", color: "var(--color-chart-4)", icon: <IconCode /> },
      { id: "db", label: "Database", color: "var(--color-chart-3)", icon: <IconDatabase /> },
      { id: "writer", label: "Writer", color: "var(--color-chart-2)", icon: <IconPencil /> },
    ],
    segments: [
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
    ],
    links: [
      { from: "p-plan", to: "s-scope" },
      { from: "p-plan", to: "c-scope" },
      { from: "p-plan", to: "d-scope" },
      { from: "s-sum", to: "p-correlate" },
      { from: "c-compare", to: "p-correlate" },
      { from: "d-explain", to: "p-correlate" },
      { from: "p-correlate", to: "w-draft", color: "var(--color-chart-2)" },
      { from: "w-polish", to: "p-review" },
    ],
  },
  steps: {
    title: "Investigation",
    summary:
      "The p95 spike started after v2.41 changed the connection pool. I will check logs, query latency by region, then propose a fix.",
    items: [
      { id: "deploys", title: "Read deploy history for api-service", status: "done", meta: "2.6s · 3 commits" },
      { id: "sentry", title: "Search Sentry for pool exhaustion", status: "error", meta: "Timed out after 2.3s" },
      { id: "latency", title: "Query p95 latency by region", status: "done", meta: "2.8s · 24 rows", defaultOpen: true, code: query },
      { id: "fix", title: "Draft connection pool fix", status: "done", meta: "2.3s" },
    ],
    messages: [
      { id: "m1", role: "user", author: "Mira Chen", time: "14:02:11", content: "Checkout p95 jumped from 310ms to 1.4s around noon. Can you find out why?" },
      { id: "m2", role: "assistant", author: "Planner", time: "14:02:13", content: "Splitting this into errors (Sentry), recent changes (Code) and query latency (Database). I'll correlate once they report." },
      { id: "m3", role: "tool", author: "query_postgres", time: "14:02:22", content: "24 rows · eu-west p95 1,412ms · us-east p95 388ms · ap-south p95 342ms" },
      { id: "m4", role: "assistant", author: "Planner", time: "14:02:36", content: "#4821 lowered the pool from 40 to 12 connections. eu-west exhausts the pool at peak, which matches the spike. Proposing a revert plus a 10s statement timeout for the regional report." },
    ],
  },
  model: {
    name: "Claude Opus 5.5",
    icon: <IconSparkles className="text-[#d97757]" />,
    caption: "Final answer",
    stats: [
      { label: "First token", value: "420 ms" },
      { label: "Speed", value: "86 tok/s" },
      { label: "Output", value: "3,412" },
      { label: "Cost", value: "$0.16" },
    ],
    usage: [
      { id: "input", label: "Input", value: 26_900, color: "var(--color-chart-1)" },
      { id: "cached", label: "Cached", value: 22_100, color: "var(--color-chart-4)" },
      { id: "output", label: "Output", value: 9_200, color: "color-mix(in oklab, var(--color-muted-foreground) 60%, transparent)" },
    ],
  },
  context: {
    limit: 200_000,
    threshold: 160_000,
    segments: [
      { id: "system", label: "System", value: 6_000, color: "var(--color-chart-4)" },
      { id: "tools", label: "Tools", value: 14_000, color: "var(--color-chart-2)" },
      { id: "files", label: "Files", value: 18_000, color: "var(--color-chart-3)" },
      { id: "summary", label: "Summary", value: 8_000, color: "color-mix(in oklab, var(--color-chart-1) 55%, white)" },
      { id: "messages", label: "Messages", value: 78_800, color: "var(--color-chart-1)" },
    ],
    compacted: [
      { id: "system", label: "System", value: 6_000, color: "var(--color-chart-4)" },
      { id: "tools", label: "Tools", value: 14_000, color: "var(--color-chart-2)" },
      { id: "files", label: "Files", value: 18_000, color: "var(--color-chart-3)" },
      { id: "summary", label: "Summary", value: 15_200, color: "color-mix(in oklab, var(--color-chart-1) 55%, white)" },
      { id: "messages", label: "Messages", value: 12_400, color: "var(--color-chart-1)" },
    ],
  },
};
