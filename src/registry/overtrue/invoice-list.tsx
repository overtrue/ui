"use client";
import { useState } from "react";
import { IconArrowDown, IconFileInvoice } from "@tabler/icons-react";
import { SectionCard } from "./section-card";
import { StatusBadge } from "./status-badge";
import { cn } from "@/lib/utils";

export interface Invoice {
  id: string;
  description: string;
  date: string;
  amount: string;
  status: "Paid" | "Open" | "Overdue";
  href?: string;
}
const filters = ["All", "Paid", "Open", "Overdue"] as const;
export function InvoiceList({
  invoices,
  className,
}: {
  invoices: readonly Invoice[];
  className?: string;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const visible = invoices.filter(
    (invoice) => filter === "All" || invoice.status === filter,
  );
  return (
    <SectionCard
      title="Billing history"
      description="Invoices and receipts for your workspace."
      className={className}
      contentClassName="p-0"
    >
      <div
        aria-label="Filter invoices"
        className="border-b border-border px-5 py-3"
      >
        <div className="inline-flex flex-wrap gap-0.5 rounded-xl bg-muted p-1"
      >
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={cn(
              "h-7 rounded-lg px-3 text-[13px] font-medium transition-[color,background-color,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              filter === value
                ? "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-white/10"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {value}
          </button>
        ))}
        </div>
      </div>
      <ul
        aria-label="Invoices"
        className="m-0 list-none divide-y divide-border p-0"
      >
        {visible.map((invoice) => (
          <li
            key={invoice.id}
            className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
          >
            <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground ring-1 ring-border ring-inset sm:flex">
              <IconFileInvoice aria-hidden="true" className="size-4" stroke={1.75} />
            </span>
            <div className="min-w-0 flex-1 basis-36">
              <p className="m-0 text-[13px] leading-5 font-medium [overflow-wrap:anywhere]">
                {invoice.id}
              </p>
              <p className="m-0 mt-0.5 text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]">
                {invoice.description} · {invoice.date}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-medium tracking-tight tabular-nums">
                {invoice.amount}
              </span>
              <StatusBadge
                variant={
                  invoice.status === "Paid"
                    ? "success"
                    : invoice.status === "Overdue"
                      ? "error"
                      : "neutral"
                }
              >
                {invoice.status}
              </StatusBadge>
              {invoice.href && (
                <a
                  href={invoice.href}
                  aria-label={`Download invoice ${invoice.id}`}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <IconArrowDown aria-hidden="true" className="size-4" stroke={1.75} />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p
          role="status"
          className="m-0 px-5 py-10 text-center text-sm text-muted-foreground"
        >
          {invoices.length
            ? "No invoices with this status."
            : "Your invoices will appear here."}
        </p>
      )}
      <p
        aria-live="polite"
        className="m-0 border-t border-border px-5 py-3 text-xs tabular-nums text-muted-foreground"
      >
        {visible.length} {visible.length === 1 ? "invoice" : "invoices"}
        {filter !== "All" && ` · ${filter.toLowerCase()}`}
      </p>
    </SectionCard>
  );
}
