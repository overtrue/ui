import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export interface ActivityItem {
  id: string;
  initials: string;
  content: ReactNode;
  time: string;
}
export function ActivityFeed({
  items,
  title = "Recent activity",
  className,
}: {
  items: ActivityItem[];
  title?: string;
  className?: string;
}) {
  return (
    <Card
      data-slot="activity-feed"
      className={cn(
        "gap-0 py-0 rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]",
        className,
      )}
    >
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="m-0 text-[15px] leading-6 font-medium tracking-[-0.01em]">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pt-0 pb-1">
        <ol className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 py-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground ring-1 ring-border/60 ring-inset">
                {item.initials}
              </span>
              <div className="min-w-0 text-[13px] leading-5">
                <div className="text-card-foreground">{item.content}</div>
                <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                  {item.time}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {!items.length && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No activity yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
