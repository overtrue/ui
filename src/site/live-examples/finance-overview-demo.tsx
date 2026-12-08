import {
  FinanceOverview,
  sampleFinanceOverview,
} from "@/registry/overtrue/finance-overview";

export default function FinanceOverviewDemo() {
  return (
    <FinanceOverview
      data={sampleFinanceOverview}
      onExport={() => {}}
      onViewSpending={() => {}}
    />
  );
}
