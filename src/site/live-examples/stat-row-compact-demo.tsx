import { StatRow } from "@/registry/overtrue/stat-row";

// Acme Studio's November storefront: 48,210 sessions, 1,446 orders (3.0%),
// $186,540 revenue, so $129.00 average order value; 212 refunds.
export default function StatRowCompactDemo() {
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="November storefront"
        className="rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]"
      >
        <StatRow
          items={[
            { label: "Sessions", value: "48,210", delta: "+12.4%", trend: "up" },
            { label: "Orders", value: "1,446", delta: "+8.1%", trend: "up" },
            { label: "Conversion", value: "3.0", unit: "%", delta: "−0.1 pt", trend: "down" },
            { label: "Revenue", value: "$186.5k", delta: "+15.2%", trend: "up" },
            { label: "Avg. order", value: "$129.00", delta: "0%", trend: "neutral" },
          ]}
        />
      </section>
      <section
        aria-label="Deploy health"
        className="max-w-md rounded-xl border bg-muted/40 px-4 py-3.5"
      >
        <StatRow
          size="sm"
          items={[
            { label: "p95 latency", value: "184", unit: "ms" },
            { label: "Error rate", value: "0.21", unit: "%" },
            { label: "Uptime", value: "99.98", unit: "%" },
          ]}
        />
      </section>
    </div>
  );
}
