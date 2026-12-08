import {
  RecurringPayments,
  sampleRecurringPayments,
} from "@/registry/overtrue/recurring-payments";

export default function RecurringPaymentsDemo() {
  return <RecurringPayments data={sampleRecurringPayments} />;
}
