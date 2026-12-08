import { PairedBarChart } from "@/registry/overtrue/paired-bar-chart";

// Four weekly buckets per month, labelled once under each month.
const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const data = monthNames.flatMap((month, m) =>
  [0, 1, 2, 3].map((week) => {
    const i = m * 4 + week;
    // Invoices land at month start, so inflow peaks in week one.
    const inflow = 8 + ((i * 37) % 11) + (week === 0 ? 9 : 0) + m * 0.4;
    const outflow = 14 + ((i * 53) % 13) + (week === 3 ? 6 : 0);
    return {
      label: `${month}, week ${week + 1}`,
      group: month,
      values: { inflow: +inflow.toFixed(1), outflow: +outflow.toFixed(1) },
    };
  }),
);

export default function PairedBarChartWeeklyDemo() {
  return (
    <PairedBarChart
      title="Weekly cash flow"
      description="Inflow and outflow per week, in thousands."
      series={[
        { key: "inflow", label: "Cash inflow" },
        { key: "outflow", label: "Cash outflow" },
      ]}
      data={data}
      barWidth={4}
      valueFormatter={(v) => (v === 0 ? "$0" : `$${+v.toFixed(1)}K`)}
    />
  );
}
