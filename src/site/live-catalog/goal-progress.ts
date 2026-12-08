export default {
  name: "goal-progress",
  title: "Goal progress",
  category: "Blocks",
  description:
    "Savings goals with progress rings, projected completion, a contribution sparkline and an Add contribution action, under a summary of the totals.",
  dependencies: [],
  imports: "GoalProgress, sampleGoalProgress",
  usage: "<GoalProgress data={sampleGoalProgress} />",
  notes:
    "Pass one `GoalProgressData` object with `asOf` (the month projections count from) and `goals`, each with `saved`, `target`, a `targetDate` as `YYYY-MM` or an ISO date, the planned `monthlyContribution`, and an optional `history` of monthly contributions ending with the current month. Each goal is projected forward at its monthly contribution: it reads On track (with how many months early) when it lands by the target month, or N months behind with the contribution per month that would still make it. The summary tiles (total saved, total target, goals on track and monthly contributions) are derived from the goals; hide them with `hideSummary`. Add contribution opens an amount field prefilled with the monthly figure; adding rolls the saved figure, grows the ring, updates this month's contribution and the projection, and reports through `onContribute`. `projectGoal` is exported for matching logic elsewhere. `sampleGoalProgress` is fictional Acme Studio data as of December 2026.",
  previewWidth: 1080,
  previewHeight: 900,
  examples: [
    {
      name: "goal-progress-demo",
      title: "Acme Studio goals",
      description:
        "Four studio funds, two of them behind schedule. Add a contribution to the hiring buffer and watch it catch up.",
    },
  ],
  api: [
    [
      "data",
      "GoalProgressData",
      "Title, as-of month, currency and the goals with saved, target, target date, monthly contribution, history, icon and tone.",
    ],
    ["onContribute", "(goalId: string, amount: number) => void", "Called after a contribution is added."],
    ["hideSummary", "boolean", "Hide the summary tiles above the goals."],
    ["locale", "string", "Locale for currency and month formatting. Defaults to en-US."],
  ],
} as const;
