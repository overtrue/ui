import { useId } from "react";
import { IconAlertCircle } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export interface WorkloadMember {
  id: string;
  name: string;
  role?: string;
  image?: string;
  allocated: number;
  capacity: number;
  href?: string;
}

export function TeamWorkload({
  title = "Team workload",
  period = "This week",
  members,
  unit = "h",
  className,
}: {
  title?: string;
  period?: string;
  members: readonly WorkloadMember[];
  unit?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <section
      data-slot="team-workload"
      aria-labelledby={id}
      className={cn(
        "min-w-0 rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 px-5 pt-5 pb-1">
        <h2
          id={id}
          className="m-0 text-[15px] leading-6 font-medium tracking-[-0.01em]"
        >
          {title}
        </h2>
        <span className="text-[13px] text-muted-foreground">{period}</span>
      </header>
      <ul className="m-0 list-none divide-y px-5 pb-1">
        {members.map((member) => {
          const allocated = Number.isFinite(member.allocated)
            ? Math.max(0, member.allocated)
            : 0;
          const capacity = Number.isFinite(member.capacity)
            ? Math.max(0, member.capacity)
            : 0;
          const over = allocated > capacity;
          return (
            <li key={member.id} data-slot="workload-member" className="py-4">
              <div className="mb-2.5 flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-[11px] font-medium text-muted-foreground ring-1 ring-border/60 ring-inset">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    member.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((word) => word[0])
                      .join("")
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[13px] leading-5 font-medium">
                    {member.href ? (
                      <a
                        href={member.href}
                        className="rounded-sm text-inherit hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {member.name}
                      </a>
                    ) : (
                      member.name
                    )}
                  </p>
                  {member.role && (
                    <p className="m-0 text-xs leading-4 text-muted-foreground">
                      {member.role}
                    </p>
                  )}
                </div>
                <span
                  className={cn(
                    "shrink-0 text-[13px] font-medium tabular-nums",
                    over ? "text-destructive" : "text-foreground",
                  )}
                >
                  {allocated}
                  <span className="text-muted-foreground">
                    {" "}
                    / {capacity}
                    {unit}
                  </span>
                </span>
              </div>
              <div
                role="meter"
                aria-label={`${member.name} workload`}
                aria-valuenow={allocated}
                aria-valuemin={0}
                aria-valuemax={Math.max(capacity, allocated, 1)}
                aria-valuetext={`${allocated} of ${capacity} ${unit}${over ? ", over capacity" : ""}`}
                className="h-1.5 overflow-hidden rounded-full bg-muted dark:bg-white/[0.06]"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-200 ease-out motion-reduce:transition-none",
                    over ? "bg-destructive/80" : "bg-[var(--color-chart-1)]",
                  )}
                  style={{
                    width: `${capacity ? Math.min(100, (allocated / capacity) * 100) : allocated ? 100 : 0}%`,
                  }}
                />
              </div>
              {over && (
                <p className="mb-0 mt-2 flex items-center gap-1 text-xs tabular-nums text-destructive">
                  <IconAlertCircle size={13} stroke={1.75} aria-hidden="true" />
                  {allocated - capacity}
                  {unit} over capacity
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {!members.length && (
        <p className="m-0 px-5 py-8 text-center text-sm text-muted-foreground">
          No workload assigned.
        </p>
      )}
    </section>
  );
}
