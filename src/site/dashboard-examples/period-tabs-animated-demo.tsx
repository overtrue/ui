/** Adapted from dashboardcn (MIT), copyright 2026 dashboardcn contributors.
 * Source: https://github.com/NoahGdev/dashboardcn/tree/b1ffacbca0f7a0be60135c8665b9e8c267205c48
 * License: https://ui.overtrue.xyz/THIRD_PARTY_NOTICES.txt
 */
"use client";

import * as React from "react";

import { NumberTicker } from "@/registry/overtrue/number-ticker";
import { PeriodTabs } from "@/registry/overtrue/period-tabs";

const traffic: Record<string, { visitors: number; signups: number }> = {
  week: { visitors: 4280, signups: 312 },
  month: { visitors: 18940, signups: 1206 },
  year: { visitors: 214500, signups: 13870 },
};

export default function PeriodTabsAnimatedDemo() {
  const [period, setPeriod] = React.useState("month");
  const { visitors, signups } = traffic[period];
  const metrics = [
    { label: "Visitors", value: visitors },
    { label: "Sign-ups", value: signups },
    { label: "Conversion", value: signups / visitors, percent: true },
  ];
  return (
    <div className="@container w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.10)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_1px_2px_rgb(0_0_0/0.5)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold tracking-tight">Studio traffic</p>
        <PeriodTabs
          animated
          aria-label="Traffic period"
          value={period}
          onValueChange={setPeriod}
        />
      </div>
      <dl className="mt-4 grid divide-y divide-border/60 rounded-xl bg-muted/40 ring-1 ring-border/60 ring-inset @xs:grid-cols-3 @xs:divide-x @xs:divide-y-0">
        {metrics.map(({ label, value, percent }) => (
          <div
            key={label}
            className="flex min-w-0 items-center justify-between px-3 py-2 @xs:block"
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tracking-tight tabular-nums">
              <NumberTicker
                value={value}
                format={percent ? "percent" : "number"}
                formatOptions={
                  percent ? { maximumFractionDigits: 1 } : undefined
                }
                duration={360}
              />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
