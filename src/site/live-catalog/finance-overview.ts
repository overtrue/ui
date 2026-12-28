export default {
  name: "finance-overview",
  title: "Finance overview",
  category: "Blocks",
  description:
    "A studio finance dashboard: greeting with a Month / Quarter / Year switch and export, four headline KPIs, cash in and out, a spending breakdown and recent activity with row actions.",
  dependencies: [],
  imports: "FinanceOverview, sampleFinanceOverview",
  usage: "<FinanceOverview data={sampleFinanceOverview} />",
  notes:
    "Pass one `FinanceOverviewData` object. `availableFunds` and `pendingReceivables` are point-in-time figures; everything that depends on the period lives in `periods`: the covered `range`, `inflow` and `expenses`, an optional `plannedExpenses` and `previous` figures for the deltas, the `cashFlow` bars (values keyed `inflow` and `outflow`, optionally grouped so weeks sit under their month) and the `spending` categories, which should add up to `expenses`. Switching the period swaps every panel at once. Net cash position is `inflow − expenses`, and its delta is shown in currency because a percentage change of a net figure that crosses zero says nothing. Transactions carry a signed `amount`, a `kind` that picks the icon tile, and a status; the row menu downloads, copies the reference, marks a pending invoice as received or retries a failed one, and applies status changes locally while reporting them through `onTransactionAction`. The row shows whether copying succeeded. Composes KpiTile, NumberTicker, PairedBarChart, CategoryTicks, SegmentedControl and StatusBadge. `sampleFinanceOverview` is fictional Acme Studio data where the bars, categories and KPIs reconcile for every period.",
  previewWidth: 1180,
  previewHeight: 1260,
  examples: [
    {
      name: "finance-overview-demo",
      title: "Acme Studio, November",
      description:
        "Switch between Month, Quarter and Year to see every panel follow. Hover the bars and categories, or open a row's menu to mark Halcyon's invoice as received.",
    },
  ],
  api: [
    [
      "data",
      "FinanceOverviewData",
      "Greeting, funds, receivables, per-period figures with cash flow and spending, and recent transactions.",
    ],
    ["period", "string", "Controlled period id. Defaults to `data.defaultPeriod`."],
    ["onPeriodChange", "(id: string) => void", "Called when a period is picked."],
    ["onExport", "(period: FinancePeriod) => void", "Called by the Export report button with the current period."],
    ["onViewSpending", "() => void", "Shows a View spending details button under the breakdown."],
    [
      "onTransactionAction",
      "(action: FinanceTransactionAction, transaction: FinanceTransaction) => void",
      "Called when a row action is chosen: details, receipt, copy, mark-received or retry.",
    ],
    ["activityLimit", "number", "Rows shown in the activity table. Defaults to 6."],
    ["locale", "string", "Locale for currency formatting. Defaults to en-US."],
  ],
} as const;
