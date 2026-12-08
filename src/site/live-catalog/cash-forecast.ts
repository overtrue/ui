export default {
  name: "cash-forecast",
  title: "Cash forecast",
  category: "Blocks",
  description:
    "A six-month cash projection: recorded balances, a dashed forecast with a widening confidence band, runway, a minimum-balance floor, and the large items that drive it.",
  dependencies: [],
  imports: "CashForecast, sampleCashForecast",
  usage: "<CashForecast data={sampleCashForecast} />",
  notes:
    "Pass one `CashForecastData` object. `actuals` are recorded closing balances, oldest first; the last one is today and anchors the forecast. Each scenario supplies baseline monthly `inflow` and `outflow` for the forecast `months`, plus a `spread`, the half-width of the likely range one month out, which widens with the square root of the horizon. `events` are signed one-off items placed in a forecast month; every row toggles in or out and the chart, runway and warnings recompute. Runway is today's balance divided by the average monthly net burn over the horizon, and reads as cash-flow positive when there is no burn. When the projection drops below `minimumBalance` the crossing is marked and a warning explains when; when only the low end of the range touches it, a softer caution appears. Switching scenarios glides the forecast rather than redrawing it, and stays still under reduced motion. `projectCashForecast` is exported if you want the same numbers elsewhere. `sampleCashForecast` is fictional data whose runway works out to 14.2 months.",
  previewWidth: 1180,
  previewHeight: 640,
  examples: [
    {
      name: "cash-forecast-demo",
      title: "Acme Studio, Dec 7",
      description:
        "Switch to Conservative to watch the projection cross the floor in May, or switch the Northwind milestone off to see what it is holding up. Hover an item to point at its month.",
    },
  ],
  api: [
    [
      "data",
      "CashForecastData",
      "As-of date, recorded balances, forecast months, scenarios, one-off events and the minimum balance.",
    ],
    ["scenario", "string", "Controlled scenario id. Defaults to `data.defaultScenario`."],
    ["onScenarioChange", "(id: string) => void", "Called when a scenario is picked."],
    ["onEventsChange", "(included: string[]) => void", "Called with the ids of included events after each toggle."],
    ["height", "number", "Plot height in pixels. Defaults to 260."],
    ["locale", "string", "Locale for currency formatting. Defaults to en-US."],
  ],
} as const;
