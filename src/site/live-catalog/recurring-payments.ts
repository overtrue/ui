export default {
  name: "recurring-payments",
  title: "Recurring payments",
  category: "Blocks",
  description:
    "Subscriptions and recurring bills on one page: run-rate totals, a two-week charge strip, the full list with pause and resume, and savings found.",
  dependencies: [],
  imports: "RecurringPayments, sampleRecurringPayments",
  usage: "<RecurringPayments data={sampleRecurringPayments} />",
  notes:
    "Pass one `RecurringPaymentsData` object. Each payment has a `cadence` of `monthly` or `annual`, an `amount` per cycle in whole currency units, an ISO `nextCharge` date and a `status` of `active`, `paused` or `price-change` (add `previousAmount` to show the rise). The monthly total is every unpaused monthly amount plus one twelfth of every unpaused annual amount, and the annualised total is that run-rate × 12, so the figures always reconcile with the list. The strip starts at `today` and covers `days` days (14 by default); days with charges show a dot per payment (hollow when paused) and the amount due, and pressing one filters the list to that day. Pause and resume are local state and roll the totals; `onStatusChange` reports them. `savings` opportunities point at a payment and a `monthlySaving`; applying one lowers that payment's amount (× 12 for annual plans) and can be undone, reported through `onSavingsChange`. Columns drop away by container width, down to vendor, amount and action at 360px. `sampleRecurringPayments` is fictional data for Acme Studio.",
  previewWidth: 1180,
  previewHeight: 1180,
  examples: [
    {
      name: "recurring-payments-demo",
      title: "Acme Studio, December",
      description:
        "Pick a day in the strip to filter, pause a subscription to watch the totals move, or apply a savings suggestion.",
    },
  ],
  api: [
    [
      "data",
      "RecurringPaymentsData",
      "Title, description, currency, the first day of the strip (`today`), payments and savings opportunities.",
    ],
    ["days", "number", "Days in the upcoming strip. Defaults to 14."],
    ["actions", "ReactNode", "Controls for the header, such as an add button."],
    ["locale", "string", "Locale for currency and date formatting. Defaults to en-US."],
    [
      "onStatusChange",
      "(payment, status) => void",
      "Called when a payment is paused or resumed.",
    ],
    [
      "onSavingsChange",
      "(opportunity, applied) => void",
      "Called when a savings opportunity is applied or undone.",
    ],
  ],
} as const;
