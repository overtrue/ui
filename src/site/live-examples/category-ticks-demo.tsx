import { IconChevronRight, IconDots } from "@tabler/icons-react";

import { CategoryTicks } from "@/registry/overtrue/category-ticks";

// Acme Studio's $12,480 of August spending; the dollar values add up to the total.
const items = [
  { id: "operations", label: "Operations", value: 6_989 },
  { id: "payroll", label: "Payroll", value: 2_246 },
  { id: "marketing", label: "Marketing", value: 1_747 },
  { id: "software", label: "Software", value: 874 },
  { id: "other", label: "Other", value: 624 },
];

const usd = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

export default function CategoryTicksDemo() {
  return (
    <CategoryTicks
      className="max-w-sm"
      title="Spending breakdown"
      description="Where the studio's money went this month."
      total="$12,480"
      totalLabel="Total spending"
      items={items}
      valueFormatter={usd}
      action={
        <button
          type="button"
          aria-label="More options"
          className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <IconDots size={16} stroke={1.75} />
        </button>
      }
      footer={
        <button
          type="button"
          className="flex h-9 w-full items-center justify-center gap-1 rounded-xl border bg-card text-[13px] font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          View spending details
          <IconChevronRight
            size={14}
            stroke={1.75}
            className="text-muted-foreground"
          />
        </button>
      }
    />
  );
}
