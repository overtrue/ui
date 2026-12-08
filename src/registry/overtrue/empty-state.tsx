import type { ReactNode } from "react";
import { IconInbox as Inbox } from "@tabler/icons-react";
export function EmptyState({
  title = "A clean slate.",
  description = "Your projects will appear here. Create your first one to get started.",
  action,
  icon,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div
      data-slot="empty-state"
      className="flex flex-col items-center overflow-hidden rounded-2xl border border-dashed bg-card px-6 py-12 text-center"
    >
      <div
        data-slot="empty-state-icon"
        className="mb-4 flex size-11 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-1 ring-border ring-inset [&_svg]:size-5"
      >
        {icon ?? <Inbox className="size-5" stroke={1.75} />}
      </div>
      <h3 className="m-0 text-[15px] leading-6 font-medium tracking-[-0.01em] text-card-foreground">
        {title}
      </h3>
      <p className="m-0 mt-1 max-w-xs text-[13px] leading-5 text-pretty text-muted-foreground">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
