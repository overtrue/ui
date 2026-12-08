export default {
  name: "budget-tracker",
  title: "Budget tracker",
  category: "Blocks",
  description:
    "Monthly budgets by category: totals, one segmented bar for the whole budget, and a row per category with a pace tick, status colors and an inline limit editor.",
  dependencies: [],
  imports: "BudgetTracker, sampleBudgetTracker",
  usage: "<BudgetTracker data={sampleBudgetTracker} />",
  notes:
    "Pass one `BudgetTrackerData` object: the `period` label, `daysElapsed` and `daysInPeriod` (they place the pace ticks, the `Today` marker on the summary bar and the projected month-end total), and `categories`, each with `spent`, `limit`, an optional `icon` and a `tone` for its gradient tile and bar color. Totals, remaining, the daily allowance and the filter counts are all derived from the categories, so they always reconcile. A category is Over once spending passes its limit and At risk when it reaches `warnAt` of the limit (0.85 by default) or is projected to finish more than 10% over at the current pace; its bar turns amber or red to match and the over part is hatched. Click a limit to edit it: Enter or blur saves, Escape cancels. Edited limits live in local state and are reported through `onLimitChange`. Hovering a row, a summary segment or a legend item highlights that category everywhere. `getBudgetStatus` is exported for matching logic elsewhere. `sampleBudgetTracker` is fictional November data for Acme Studio.",
  previewWidth: 1080,
  previewHeight: 980,
  examples: [
    {
      name: "budget-tracker-demo",
      title: "Acme Studio, November",
      description:
        "Eight categories on day 21 of 30: two at risk and Travel over by $545. Filter by status, hover a category, or click a limit to change it.",
    },
  ],
  api: [
    [
      "data",
      "BudgetTrackerData",
      "Title, period, currency, days elapsed and in the period, and the categories with spent, limit, icon and tone.",
    ],
    ["warnAt", "number", "Share of the limit at which a category turns amber. Defaults to 0.85."],
    ["onLimitChange", "(id: string, limit: number) => void", "Called after a limit is edited inline."],
    ["locale", "string", "Locale for currency and percentage formatting. Defaults to en-US."],
  ],
} as const;
