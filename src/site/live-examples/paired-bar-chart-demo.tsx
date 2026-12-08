import { IconChevronDown } from "@tabler/icons-react";

import { PairedBarChart } from "@/registry/overtrue/paired-bar-chart";

// Acme Studio cash flow in $K. Inflow follows client milestones, so it is
// lumpier than outflow, which is mostly payroll and rent.
const months = [
  ["Jan", 24.6, 19.8],
  ["Feb", 31.2, 21.4],
  ["Mar", 27.9, 22.1],
  ["Apr", 22.4, 20.6],
  ["May", 35.8, 23.9],
  ["Jun", 29.3, 22.7],
  ["Jul", 26.1, 24.2],
  ["Aug", 33.4, 23.5],
  ["Sep", 37.2, 25.8],
  ["Oct", 28.7, 24.9],
  ["Nov", 32.5, 25.1],
  ["Dec", 30.4, 27.3],
] as const;

const data = months.map(([label, inflow, outflow]) => ({
  label,
  values: { inflow, outflow },
}));

export default function PairedBarChartDemo() {
  return (
    <PairedBarChart
      title="Cash position"
      description="Track how available cash moves through the year."
      actions={
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Monthly
          <IconChevronDown
            size={14}
            stroke={1.75}
            className="text-muted-foreground"
          />
        </button>
      }
      series={[
        { key: "inflow", label: "Cash inflow" },
        { key: "outflow", label: "Cash outflow" },
      ]}
      data={data}
      valueFormatter={(v) => (v === 0 ? "$0" : `$${+v.toFixed(1)}K`)}
    />
  );
}
