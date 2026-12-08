import {
  SpendingAnalysis,
  sampleSpendingAnalysis,
} from "@/registry/overtrue/spending-analysis";

export default function SpendingAnalysisDemo() {
  return <SpendingAnalysis data={sampleSpendingAnalysis} />;
}
