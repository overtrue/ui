"use client";

import * as React from "react";
import {
  IconAlertCircleFilled as AlertCircle,
  IconArrowBackUp,
  IconCheck,
  IconChevronRight as ChevronRight,
  IconCircleCheckFilled as CircleCheck,
  IconCircleXFilled,
  IconLoader2 as Loader,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";

export type RunStepStatus = "done" | "running" | "error" | "pending";

export interface RunStep {
  id: string;
  title: React.ReactNode;
  status: RunStepStatus;
  /** Right-aligned detail such as "2.6s · 3 commits". Drawn in the destructive color for errors. */
  meta?: React.ReactNode;
  /** Content revealed when the row is expanded, e.g. a query or tool output. */
  detail?: React.ReactNode;
  /** Start expanded when `expanded` and `defaultExpanded` are not set. */
  defaultOpen?: boolean;
}

export type RunStepsTab = string | { value: string; label: React.ReactNode };

export type RunDecision = "approved" | "denied";

const actionClass =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none pointer-coarse:h-11";

/** Optional local decision for the actions slot. The host handles any external work. */
export function RunApproval({
  onDecision,
}: {
  onDecision?: (decision: RunDecision | null) => void;
}) {
  const [decision, setDecision] = React.useState<RunDecision | null>(null);
  const primary = React.useRef<HTMLButtonElement>(null);
  const denied = decision === "denied";
  const Icon = denied ? IconCircleXFilled : CircleCheck;
  const decide = (next: RunDecision | null) => {
    setDecision(next);
    onDecision?.(next);
  };

  return (
    <div data-slot="run-approval" className="flex w-full items-center justify-end gap-2">
      <span role="status" className="mr-auto min-w-0">
        {decision && (
          <span
            className={cn(
              "flex items-center gap-1.5 text-[13px] font-medium transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none",
              denied ? "text-muted-foreground" : "text-success",
            )}
          >
            <Icon aria-hidden="true" size={16} className="shrink-0" />
            {denied ? "Fix denied" : "Fix approved"}
          </span>
        )}
      </span>
      {!decision && (
        <button
          type="button"
          className={actionClass}
          onClick={() => {
            primary.current?.focus({ preventScroll: true });
            decide("denied");
          }}
        >
          Deny
        </button>
      )}
      <button
        type="button"
        ref={primary}
        className={cn(
          actionClass,
          "min-w-24",
          !decision && "border-transparent bg-foreground text-background hover:bg-foreground/90",
        )}
        onClick={() => decide(decision ? null : "approved")}
      >
        {decision ? <IconArrowBackUp aria-hidden="true" size={15} /> : <IconCheck aria-hidden="true" size={15} />}
        {decision ? "Undo" : "Approve"}
      </button>
    </div>
  );
}

export interface RunStepsProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  title?: React.ReactNode;
  /** Muted paragraph above the steps, e.g. the agent's plan. */
  summary?: React.ReactNode;
  steps: RunStep[];
  /** Segmented control in the header. The first tab shows the steps. */
  tabs?: RunStepsTab[];
  tab?: string;
  defaultTab?: string;
  onTabChange?: (tab: string) => void;
  /** Content for a tab. Return undefined to show the steps. */
  renderTab?: (tab: string) => React.ReactNode;
  /** Extra content under the steps. */
  children?: React.ReactNode;
  /** Footer controls, aligned right, e.g. Deny and Approve. */
  actions?: React.ReactNode;
  /** Ids of expanded steps. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
}

const tabValue = (t: RunStepsTab) => (typeof t === "string" ? t : t.value);
const tabLabel = (t: RunStepsTab) => (typeof t === "string" ? t : t.label);

function StatusIcon({ status }: { status: RunStepStatus }) {
  const label = {
    done: "Done",
    running: "Running",
    error: "Failed",
    pending: "Pending",
  }[status];
  return (
    <span
      data-slot="run-steps-status"
      data-status={status}
      className="grid size-4 shrink-0 place-items-center"
    >
      {status === "done" ? (
        <CircleCheck size={16} className="text-success" aria-hidden="true" />
      ) : status === "error" ? (
        <AlertCircle
          size={16}
          className="text-destructive"
          aria-hidden="true"
        />
      ) : status === "running" ? (
        <Loader
          size={16}
          stroke={2}
          className="animate-spin text-muted-foreground motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <span
          aria-hidden="true"
          className="size-2 rounded-full border-[1.5px] border-muted-foreground/50"
        />
      )}
      <span className="sr-only">{label}</span>
    </span>
  );
}

function RunSteps({
  title,
  summary,
  steps,
  tabs,
  tab,
  defaultTab,
  onTabChange,
  renderTab,
  children,
  actions,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
  ...props
}: RunStepsProps) {
  const id = React.useId();
  const [innerTab, setInnerTab] = React.useState(
    defaultTab ?? (tabs?.length ? tabValue(tabs[0]) : ""),
  );
  const currentTab = tab ?? innerTab;
  const selectTab = (value: string) => {
    if (tab === undefined) setInnerTab(value);
    onTabChange?.(value);
  };
  const [innerExpanded, setInnerExpanded] = React.useState<string[]>(
    () =>
      defaultExpanded ?? steps.filter((s) => s.defaultOpen).map((s) => s.id),
  );
  const open = expanded ?? innerExpanded;
  const toggle = (stepId: string) => {
    const next = open.includes(stepId)
      ? open.filter((x) => x !== stepId)
      : [...open, stepId];
    if (expanded === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    if (!tabs) return;
    const delta =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!delta && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index + delta + tabs.length) % tabs.length;
    selectTab(tabValue(tabs[next]));
    tabRefs.current[next]?.focus();
  };

  const custom =
    tabs?.length && currentTab !== tabValue(tabs[0])
      ? renderTab?.(currentTab)
      : undefined;
  const panelId = `${id}-panel`;
  const selectedIndex = tabs?.findIndex((t) => tabValue(t) === currentTab);

  const body =
    custom !== undefined ? (
      <div data-slot="run-steps-custom" className="min-w-0 px-5 pb-5">
        {custom}
      </div>
    ) : (
      <>
        {summary ? (
          <p
            data-slot="run-steps-summary"
            className="px-5 pb-4 text-[14px] leading-6 text-pretty text-muted-foreground"
          >
            {summary}
          </p>
        ) : null}
        <ol data-slot="run-steps-list" className="flex flex-col">
          {steps.map((step) => {
            const isOpen = Boolean(step.detail) && open.includes(step.id);
            const detailId = `${id}-${step.id}`;
            const row = (
              <>
                <StatusIcon status={step.status} />
                <span className="flex min-w-0 flex-1 flex-col text-left @md:flex-row @md:items-center @md:gap-3">
                  <span className="min-w-0 flex-1 text-[14px] leading-5 [overflow-wrap:anywhere]">
                    {step.title}
                  </span>
                  {step.meta != null ? (
                    <span
                      data-slot="run-steps-meta"
                      className={cn(
                        "shrink-0 truncate text-[13px] leading-5 tabular-nums",
                        step.status === "error"
                          ? "text-destructive"
                          : "text-muted-foreground",
                      )}
                    >
                      {step.meta}
                    </span>
                  ) : null}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  size={16}
                  stroke={1.75}
                  className={cn(
                    "shrink-0 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none",
                    isOpen && "rotate-90",
                    !step.detail && "invisible",
                  )}
                />
              </>
            );
            return (
              <li
                key={step.id}
                data-slot="run-steps-step"
                data-status={step.status}
                data-open={isOpen || undefined}
                className="border-t"
              >
                {step.detail ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={detailId}
                    onClick={() => toggle(step.id)}
                    className="flex min-h-12 w-full items-center gap-3 px-5 py-2.5 outline-none transition-colors duration-150 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset dark:hover:bg-white/[0.03]"
                  >
                    {row}
                  </button>
                ) : (
                  <div className="flex min-h-12 items-center gap-3 px-5 py-2.5">
                    {row}
                  </div>
                )}
                {step.detail ? (
                  <div
                    id={detailId}
                    role="region"
                    aria-label={
                      typeof step.title === "string" ? step.title : undefined
                    }
                    inert={!isOpen}
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div
                        data-slot="run-steps-detail"
                        className="px-5 pb-4 text-[13px]"
                      >
                        {step.detail}
                      </div>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        {children}
      </>
    );

  return (
    <div
      data-slot="run-steps"
      className={cn(
        "@container flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      {title || tabs?.length ? (
        <div
          data-slot="run-steps-header"
          className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4"
        >
          {title ? (
            <h3 className="min-w-0 truncate text-[15px] leading-6 font-medium">
              {title}
            </h3>
          ) : (
            <span />
          )}
          {tabs?.length ? (
            <div
              role="tablist"
              aria-label={typeof title === "string" ? `${title} view` : "View"}
              data-slot="run-steps-tabs"
              className="inline-flex max-w-full overflow-x-auto rounded-xl bg-muted p-1"
            >
              {tabs.map((t, i) => {
                const value = tabValue(t);
                const selected = value === currentTab;
                return (
                  <button
                    key={value}
                    ref={(node) => {
                      tabRefs.current[i] = node;
                    }}
                    type="button"
                    id={`${id}-tab-${i}`}
                    role="tab"
                    aria-selected={selected}
                    aria-controls={panelId}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectTab(value)}
                    onKeyDown={(event) => onTabKey(event, i)}
                    className={cn(
                      "h-7 shrink-0 rounded-lg px-3 text-[13px] text-muted-foreground outline-none transition-[color,background-color,box-shadow] duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none pointer-coarse:h-9",
                      selected &&
                        "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-white/10",
                    )}
                  >
                    {tabLabel(t)}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        id={panelId}
        role={tabs?.length ? "tabpanel" : undefined}
        key={custom !== undefined ? currentTab : undefined}
        aria-labelledby={
          selectedIndex != null && selectedIndex >= 0 ? `${id}-tab-${selectedIndex}` : undefined
        }
        className={cn(
          "flex min-w-0 flex-col",
          !(title || tabs?.length) && "pt-5",
          tabs?.length && "transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-50 motion-reduce:transition-none",
        )}
      >
        {body}
      </div>
      {actions ? (
        <div
          data-slot="run-steps-actions"
          className="flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3"
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export { RunSteps };
