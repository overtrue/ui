import { RunApproval, RunSteps, type RunStep } from "@/registry/overtrue/run-steps";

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
    id: "timeout",
    title: "Query PostgreSQL",
    status: "error",
    meta: "Timed out after 2.3s",
  },
  {
    id: "latency",
    title: "Retry p95 by region",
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

export default function RunStepsDemo() {
  return (
    <RunSteps
      className="max-w-xl"
      title="Investigation"
      tabs={["Steps", "Messages", "Raw"]}
      renderTab={(tab) =>
        tab === "Messages" ? (
          <dl className="grid gap-1 text-sm">
            <dt className="font-medium">Mira Chen</dt>
            <dd className="text-muted-foreground">Why did checkout latency jump after v2.41?</dd>
            <dt className="mt-3 font-medium">On-call assistant</dt>
            <dd className="text-muted-foreground">
              The release cut the pool from 40 to 12 connections. The retry showed p95 at 1.4 s in eu-west.
              I recommend restoring the previous limit.
            </dd>
          </dl>
        ) : (
          <pre className="max-h-80 overflow-auto rounded-xl bg-muted/50 p-4 font-mono text-xs leading-5" tabIndex={0}>
            {JSON.stringify(steps.map(({ id, title, status, meta }) => ({ id, title, status, meta })), null, 2)}
          </pre>
        )
      }
      summary="Checkout p95 rose after v2.41 cut the pool from 40 to 12 connections. Restore the previous limit?"
      steps={steps}
      actions={<RunApproval />}
    />
  );
}
