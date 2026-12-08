export default {
  name: "account-balances",
  title: "Account balances",
  category: "Blocks",
  description:
    "Connected bank, card and processor accounts: the total with its 30-day trend, the split by account type, and each account's balance, trend and sync state.",
  dependencies: [],
  imports: "AccountBalances, sampleAccountBalances",
  usage: "<AccountBalances data={sampleAccountBalances} />",
  notes:
    "Pass one `AccountBalancesData` object whose `accounts` each carry a `type` (operating, savings, credit or processor), the last four digits as `mask`, a signed `balance` (credit owed is negative), an optional 30-day `history` ending at that balance, and a sync `status` with `syncedAgo` or an `issue`. The total, its change against 30 days ago and its trend line are summed from the accounts, and the donut shows how assets split by type, with credit owed listed underneath. Accounts are grouped by type under collapsible headers with subtotals; hovering a type highlights its donut slice. Reconnect on an account that needs attention shows a pending state and then marks it synced: pass `onReconnect` returning a promise to drive it from your own connection flow, otherwise a short delay is simulated. `sampleAccountBalances` is fictional Acme Studio data; its Tax savings balance matches the Tax reserve in `sampleGoalProgress`.",
  previewWidth: 1080,
  previewHeight: 1000,
  examples: [
    {
      name: "account-balances-demo",
      title: "Acme Studio accounts",
      description:
        "Eight accounts across four types, two of them needing attention. Reconnect one, collapse a group, or hover the allocation.",
    },
  ],
  api: [
    ["data", "AccountBalancesData", "Title, currency and the connected accounts."],
    [
      "onReconnect",
      "(id: string) => Promise<void> | void",
      "Runs when Reconnect is pressed; the row shows a pending state until it resolves. Simulated when omitted.",
    ],
    ["locale", "string", "Locale for currency and percentage formatting. Defaults to en-US."],
  ],
} as const;
