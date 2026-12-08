import { CashForecast, sampleCashForecast } from "@/registry/overtrue/cash-forecast";

export default function CashForecastDemo() {
  return <CashForecast data={sampleCashForecast} />;
}
