import { BudgetTracker, sampleBudgetTracker } from "@/registry/overtrue/budget-tracker";

export default function BudgetTrackerDemo() {
  return <BudgetTracker data={sampleBudgetTracker} />;
}
