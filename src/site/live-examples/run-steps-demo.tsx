import { useState } from "react";
import {
  IconArrowBackUp,
  IconCheck,
  IconCircleCheckFilled,
  IconCircleXFilled,
} from "@tabler/icons-react";

import { RunSteps, type RunStep } from "@/registry/overtrue/run-steps";

const query = `SELECT region,
       percentile_cont(0.95) WITHIN GROUP (ORDER BY ms) AS p95
  FROM api_requests
 WHERE service = 'api-service'
   AND started_at > now() - interval '2 hours'
 GROUP BY region
 ORDER BY p95 DESC;`;

const steps: RunStep[] = [
  {
    id: "deploys",
    title: "Read deploy history for api-service",
    status: "done",
    meta: "2.6s · 3 commits",
    detail: (
      <ul className="flex flex-col gap-1.5 rounded-xl border bg-muted/40 p-3 font-mono text-[12.5px] leading-5">
        <li>
          <span className="text-muted-foreground">a41f9c2</span> v2.41 pool: max
          connections 40 → 12
        </li>
        <li>
          <span className="text-muted-foreground">9be07d1</span> Bump pg driver
          to 8.13
        </li>
        <li>
          <span className="text-muted-foreground">3c55e80</span> Log slow
          queries above 500 ms
        </li>
      </ul>
    ),
  },
  {
    id: "sentry",
    title: "Search Sentry for pool exhaustion",
    status: "error",
    meta: "Timed out after 2.3s",
  },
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
  {
    id: "fix",
    title: "Draft connection pool fix",
    status: "done",
    meta: "2.3s",
  },
];

const pill =
  "inline-flex h-8 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";

export default function RunStepsDemo() {
  const [decision, setDecision] = useState<"approved" | "denied" | null>(null);
  return (
    <RunSteps
      className="max-w-xl"
      title="Investigation"
      tabs={["Steps", "Messages", "Raw"]}
      renderTab={(tab) => (
        <p className="rounded-xl border border-dashed p-6 text-center text-[13px] text-muted-foreground">
          {tab === "Messages"
            ? "12 messages in this run."
            : "Raw JSON is 18.4 KB."}
        </p>
      )}
      summary="The p95 spike started after v2.41 changed the connection pool. I will check logs, query latency, then propose a fix."
      steps={steps}
      actions={
        decision ? (
          <>
            <span
              role="status"
              className={
                decision === "approved"
                  ? "mr-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-success"
                  : "mr-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground"
              }
            >
              {decision === "approved" ? (
                <IconCircleCheckFilled size={16} />
              ) : (
                <IconCircleXFilled size={16} />
              )}
              {decision === "approved"
                ? "Fix approved · opening a pull request"
                : "Fix denied · the agent stopped here"}
            </span>
            <button
              type="button"
              className={pill}
              onClick={() => setDecision(null)}
            >
              <IconArrowBackUp size={15} stroke={1.75} />
              Undo
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={pill}
              onClick={() => setDecision("denied")}
            >
              Deny
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-foreground px-3 text-[13px] font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              onClick={() => setDecision("approved")}
            >
              <IconCheck size={15} stroke={2} />
              Approve
            </button>
          </>
        )
      }
    />
  );
}
