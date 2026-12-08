export default {
  name: "spending-analysis",
  title: "Spending analysis",
  category: "Blocks",
  description:
    "A spending deep-dive: monthly spend by category against plan, ranked vendors, budget variance per category and written insights, linked so hovering a category follows it across the page.",
  dependencies: [],
  imports: "SpendingAnalysis, sampleSpendingAnalysis",
  usage: "<SpendingAnalysis data={sampleSpendingAnalysis} />",
  notes:
    "Pass one `SpendingAnalysisData` object. `months` labels the monthly arrays; each category has `monthly` spend and a `monthlyBudget`, and each vendor has `monthly` spend and the `categoryId` it rolls up into. `periods` choose how many of the latest months to analyse; totals, the chart, vendor ranking, the table and the comparison with the previous period of equal length all follow the selected period. `insights` are short written findings tagged with a period and, optionally, a category, so they highlight that category on hover. Hover or focus a legend item, bar segment, vendor, insight or table row and every other category dims. Variance badges treat overspend as bad. `sampleSpendingAnalysis` is fictional Acme Studio data where every insight is true of the numbers, including the 18% software rise.",
  previewWidth: 1180,
  previewHeight: 1220,
  examples: [
    {
      name: "spending-analysis-demo",
      title: "Acme Studio operating spend",
      description:
        "Switch between 3, 6 and 12 months, then hover Software to follow the Figma seat expansion from chart to vendor list to budget table.",
    },
  ],
  api: [
    [
      "data",
      "SpendingAnalysisData",
      "Months, categories with monthly spend and budget, vendors, periods and optional insights.",
    ],
    ["period", "string", "Controlled period id. Defaults to `data.defaultPeriod`."],
    ["onPeriodChange", "(id: string) => void", "Called when a period is picked."],
    ["vendorLimit", "number", "How many vendors to rank. Defaults to 6."],
    ["locale", "string", "Locale for currency and percentage formatting. Defaults to en-US."],
  ],
} as const;
