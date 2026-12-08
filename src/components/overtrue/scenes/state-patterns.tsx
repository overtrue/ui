import { useEffect, useRef, useState } from "react";
import * as Toast from "@radix-ui/react-toast";
import {
  IconAlertTriangle,
  IconCalendarEvent,
  IconChartBar,
  IconCheck,
  IconCircleCheck,
  IconClock,
  IconCookie,
  IconCurrencyDollar,
  IconFolder,
  IconInfoCircle,
  IconLayoutKanban,
  IconListCheck,
  IconLock,
  IconPlayerPlay,
  IconProgressCheck,
  IconRefresh,
  IconSettings,
  IconShieldCheck,
  IconSparkles,
  IconTable,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailList } from "@/registry/overtrue/detail-list";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { ApprovalQueue } from "@/registry/overtrue/approval-queue";
import { Steps } from "@/registry/overtrue/steps";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { kickoffChecklist } from "@/data/workspace/operations";
import { useWorkData } from "../workspace/work-data";
import { WorkflowDialog } from "./workflows";
import { Brand, Face } from "./auth";
import {
  Scene,
  SceneCard,
  Action,
  Go,
  Person,
  Pill,
  SearchField,
} from "./shared";
import "driver.js/dist/driver.css";

const money = (value: number) =>
  "$" + value.toLocaleString("en-US", { maximumFractionDigits: 0 });

function Meter({ value, label }: { value: number; label?: string }) {
  return (
    <span className="asx-meter" data-complete={value >= 100 || undefined}>
      <span
        className="asx-meter-track"
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${value}%` }} />
      </span>
      <small>{value}%</small>
    </span>
  );
}

function Switch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  label: string;
}) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="asx-switch"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.checked)}
    />
  );
}

/* ------------------------------------------------------------------------ */
/* Cookie banner                                                            */
/* ------------------------------------------------------------------------ */

export function PrivacyPreferences() {
  const [values, setValues] = useState({ analytics: false, preferences: true });
  const [saved, setSaved] = useState(values);
  const [status, setStatus] = useState("");
  useEffect(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem("workspace-demo-consent") ?? "null",
      );
      if (
        data &&
        typeof data.analytics === "boolean" &&
        typeof data.preferences === "boolean"
      ) {
        setValues(data);
        setSaved(data);
      }
    } catch {
      /* Use the conservative default if browser storage is unavailable. */
    }
  }, []);
  function save(next = values) {
    setValues(next);
    setSaved(next);
    try {
      localStorage.setItem("workspace-demo-consent", JSON.stringify(next));
      setStatus("Preferences saved on this device.");
    } catch {
      setStatus(
        "Preferences applied for this visit. Browser storage is unavailable.",
      );
    }
  }
  const dirty =
    values.analytics !== saved.analytics ||
    values.preferences !== saved.preferences;
  const rows = [
    {
      key: "essential",
      icon: IconLock,
      title: "Essential",
      copy: "Required for workspace navigation, sign-in and security.",
      label: "Always enabled",
      checked: true,
      disabled: true,
    },
    {
      key: "preferences",
      icon: IconSettings,
      title: "Preferences",
      copy: "Remember interface choices such as theme and layout on this device.",
      label: "Save preferences",
      checked: values.preferences,
    },
    {
      key: "analytics",
      icon: IconChartBar,
      title: "Analytics",
      copy: "Allow anonymous usage measurement when an analytics service is connected.",
      label: "Allow analytics",
      checked: values.analytics,
    },
  ] as const;
  return (
    <Scene
      id="cookie-banner"
      eyebrow="Privacy"
      title="Privacy preferences"
      description="Control optional storage used by this workspace preview."
      badge={
        <span className="asx-soft-pill" data-tone="success">
          <IconShieldCheck size={13} stroke={1.75} />
          No trackers loaded
        </span>
      }
    >
      <div className="scene-product-grid">
        <SceneCard
          title="Cookie choices"
          action={
            <span className="asx-count">
              {1 + Number(saved.preferences) + Number(saved.analytics)} of 3
              allowed
            </span>
          }
        >
          <form
            className="asx-pref-form"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <ul className="asx-pref-list">
              {rows.map((row) => {
                const Icon = row.icon;
                return (
                  <li key={row.key}>
                    <span className="asx-icon-tile">
                      <Icon size={16} stroke={1.75} />
                    </span>
                    <span className="asx-pref-copy">
                      <strong>
                        {row.title}
                        {"disabled" in row && (
                          <span className="asx-tag">Required</span>
                        )}
                      </strong>
                      <small>{row.copy}</small>
                    </span>
                    <Switch
                      label={row.label}
                      checked={row.checked}
                      disabled={"disabled" in row}
                      onChange={(checked) => {
                        setValues({ ...values, [row.key]: checked });
                        setStatus("");
                      }}
                    />
                  </li>
                );
              })}
            </ul>
            <div className="asx-form-footer">
              <p role="status" className="asx-form-status">
                {status ||
                  (dirty ? "You have unsaved changes." : "All changes saved.")}
              </p>
              <div className="asx-form-actions">
                <Action
                  onClick={() => {
                    setValues(saved);
                    setStatus("");
                  }}
                  disabled={!dirty}
                >
                  Discard
                </Action>
                <Action
                  onClick={() => save({ analytics: false, preferences: false })}
                >
                  Essential only
                </Action>
                <Action type="submit" primary>
                  Save preferences
                </Action>
              </div>
            </div>
          </form>
        </SceneCard>
        <div className="scene-product-aside asx-stack-col">
          <SceneCard title="Banner preview">
            <div className="asx-banner-stage">
              <div className="asx-banner-page" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div
                className="asx-banner"
                role="group"
                aria-label="Cookie banner preview"
              >
                <span className="asx-banner-head">
                  <IconCookie size={16} stroke={1.75} />
                  <strong>We value your privacy</strong>
                </span>
                <p>
                  We use essential storage to run the workspace. Optional
                  storage is off until you allow it.
                </p>
                <div className="asx-banner-actions">
                  <button
                    type="button"
                    className="asx-btn is-sm"
                    onClick={() =>
                      save({ analytics: false, preferences: false })
                    }
                  >
                    Reject optional
                  </button>
                  <button
                    type="button"
                    className="asx-btn is-sm is-primary"
                    onClick={() => save({ analytics: true, preferences: true })}
                  >
                    Accept all
                  </button>
                </div>
              </div>
            </div>
          </SceneCard>
          <SceneCard title="About this preview" className="asx-flow">
            <p className="asx-muted-copy">
              This page stores your consent choice locally. It does not connect
              an analytics service or load advertising trackers.
            </p>
            <DetailList
              items={[
                { id: "essential", label: "Essential", allowed: true },
                {
                  id: "preferences",
                  label: "Preferences",
                  allowed: saved.preferences,
                },
                { id: "analytics", label: "Analytics", allowed: saved.analytics },
              ].map(({ id, label, allowed }) => ({
                id,
                label,
                value: (
                  <span
                    className="asx-soft-pill"
                    data-tone={allowed ? "success" : undefined}
                  >
                    {id === "essential"
                      ? "Enabled"
                      : allowed
                        ? "Allowed"
                        : "Disabled"}
                  </span>
                ),
              }))}
            />
            <Go to="/terms-of-service">Workspace terms</Go>
          </SceneCard>
        </div>
      </div>
    </Scene>
  );
}

/* ------------------------------------------------------------------------ */
/* Toasts                                                                   */
/* ------------------------------------------------------------------------ */

const VIEW_META: Record<
  string,
  { icon: typeof IconTable; tone: string; filters: string; count: number }
> = {
  "Visitor journey": {
    icon: IconLayoutKanban,
    tone: "blue",
    filters: "Board · Visitor experience",
    count: 14,
  },
  "Identity handover": {
    icon: IconListCheck,
    tone: "violet",
    filters: "List · In review",
    count: 6,
  },
  "Member permissions": {
    icon: IconUsers,
    tone: "teal",
    filters: "Table · Member portal",
    count: 9,
  },
  "Publication templates": {
    icon: IconTable,
    tone: "amber",
    filters: "Table · Editorial system",
    count: 21,
  },
};

export function SavedViews() {
  const [views, setViews] = useState([
    "Visitor journey",
    "Identity handover",
    "Member permissions",
    "Publication templates",
  ]);
  const [removed, setRemoved] = useState<{
    name: string;
    index: number;
  } | null>(null);
  const [open, setOpen] = useState(false);
  const [generation, setGeneration] = useState(0);
  return (
    <Scene
      id="toasts"
      eyebrow="Tasks"
      title="Saved work views"
      description="Keep useful filters close, and remove views you no longer need."
      actions={<Go to="/tasks-list">Task list</Go>}
    >
      <Toast.Provider duration={7000}>
        <div className="scene-product-grid">
          <SceneCard
            title="Your views"
            action={
              <span className="asx-count">
                {views.length} saved
              </span>
            }
          >
            <div className="asx-rows">
              {views.map((view, index) => {
                const meta = VIEW_META[view];
                const Icon = meta?.icon ?? IconTable;
                return (
                  <div key={view} className="asx-row">
                    <span className="asx-icon-tile" data-tone={meta?.tone}>
                      <Icon size={16} stroke={1.75} />
                    </span>
                    <span className="asx-row-copy">
                      <strong>{view}</strong>
                      <small>
                        {meta?.filters ?? "Task workspace"} · Private
                      </small>
                    </span>
                    <span className="asx-row-num" data-hide-sm>
                      {meta?.count ?? 0} tasks
                    </span>
                    <span className="asx-row-actions">
                      <Go
                        to={`/tasks-list?q=${encodeURIComponent(view.toLowerCase().split(" ")[0])}`}
                      >
                        Open
                      </Go>
                      <Action
                        onClick={() => {
                          setRemoved({ name: view, index });
                          setViews((items) =>
                            items.filter((item) => item !== view),
                          );
                          setGeneration((value) => value + 1);
                          setOpen(true);
                        }}
                      >
                        Remove
                      </Action>
                    </span>
                  </div>
                );
              })}
              {!views.length && (
                <div className="asx-inline-empty">
                  <span className="asx-icon-tile">
                    <IconFolder size={16} stroke={1.75} />
                  </span>
                  <strong>No saved views</strong>
                  <small>Open the task list to save a filter as a view.</small>
                </div>
              )}
            </div>
          </SceneCard>
          <div className="scene-product-aside asx-stack-col">
            <SceneCard title="Notification styles">
              <div className="asx-toast-samples" aria-hidden="true">
                {[
                  ["success", IconCircleCheck, "View saved", "Visitor journey is pinned to your sidebar."],
                  ["info", IconInfoCircle, "Filters synced", "Your views are up to date on all devices."],
                  ["danger", IconAlertTriangle, "Couldn’t remove view", "Check your connection and try again."],
                ].map(([tone, Icon, title, copy]) => {
                  const SampleIcon = Icon as typeof IconCircleCheck;
                  return (
                    <div key={tone as string} className="asx-toast-sample" data-tone={tone as string}>
                      <SampleIcon size={16} stroke={1.75} />
                      <span>
                        <strong>{title as string}</strong>
                        <small>{copy as string}</small>
                      </span>
                    </div>
                  );
                })}
              </div>
            </SceneCard>
            <SceneCard title="View settings" className="asx-flow">
              <p className="asx-muted-copy">
                Removing a saved view does not remove its tasks. Use Undo in the
                notification to restore the most recently removed view.
              </p>
              <DetailList
                items={[
                  { id: "owner", label: "Owner", value: "Maya Okafor" },
                  { id: "visibility", label: "Visibility", value: "Only you" },
                  { id: "undo", label: "Undo window", value: "7 seconds" },
                ]}
              />
            </SceneCard>
          </div>
        </div>
        <Toast.Root
          key={generation}
          className="showcase-toast asx-toast"
          open={open}
          onOpenChange={setOpen}
        >
          <span className="asx-toast-icon" aria-hidden="true">
            <IconCheck size={14} stroke={2.25} />
          </span>
          <div>
            <Toast.Title className="showcase-toast-title">
              View removed
            </Toast.Title>
            <Toast.Description>
              {removed?.name} was removed from your saved views.
            </Toast.Description>
          </div>
          <Toast.Action asChild altText="Restore the removed saved view">
            <button
              className="asx-toast-action"
              onClick={() => {
                if (removed)
                  setViews((items) => {
                    const next = [...items];
                    next.splice(removed.index, 0, removed.name);
                    return next;
                  });
                setRemoved(null);
              }}
            >
              Undo
            </button>
          </Toast.Action>
          <Toast.Close
            aria-label="Dismiss notification"
            className="asx-toast-close"
          >
            <IconX size={14} />
          </Toast.Close>
        </Toast.Root>
        <Toast.Viewport className="showcase-toast-viewport asx-toast-viewport" />
      </Toast.Provider>
    </Scene>
  );
}

/* ------------------------------------------------------------------------ */
/* Placeholder and page loader                                              */
/* ------------------------------------------------------------------------ */

export function DataLoading({ id = "placeholder" }: { id?: string }) {
  const { projects } = useWorkData();
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [simulateError, setSimulateError] = useState(false);
  useEffect(() => {
    setState("loading");
    const timer = window.setTimeout(
      () => setState(simulateError ? "error" : "ready"),
      900,
    );
    return () => window.clearTimeout(timer);
  }, [attempt, simulateError]);
  const startup = id === "page-loader";
  const loading = state === "loading";
  const active = projects.filter((p) => p.status !== "Complete");
  const budget = projects.reduce((sum, p) => sum + p.budget, 0);
  const avg = Math.round(
    projects.reduce((sum, p) => sum + p.progress, 0) / Math.max(projects.length, 1),
  );
  const retry = () => {
    setSimulateError(false);
    setAttempt((value) => value + 1);
  };
  const statusLabel =
    state === "loading" ? "Loading" : state === "error" ? "Error" : "Ready";

  const simulate = (
    <label className="asx-toggle-row">
      <span>
        <strong>Simulate a failed request</strong>
        <small>Preview the error and retry states.</small>
      </span>
      <Switch
        label="Simulate a failed request"
        checked={simulateError}
        onChange={setSimulateError}
      />
    </label>
  );

  if (startup) {
    const stepState = (index: number) =>
      state === "ready"
        ? "done"
        : state === "error"
          ? index === 0
            ? "done"
            : index === 1
              ? "error"
              : "idle"
          : index === 0
            ? "done"
            : index === 1
              ? "active"
              : "idle";
    return (
      <main data-workspace-page={id} className="asx-state asx-loader" data-status={state}>
        <div className="asx-backdrop" aria-hidden="true" />
        <header className="asx-auth-top">
          <Brand />
          <button
            type="button"
            className="asx-top-link"
            disabled={loading}
            onClick={() => setAttempt((value) => value + 1)}
          >
            <IconRefresh size={14} stroke={1.75} />
            Refresh data
          </button>
        </header>
        <div className="asx-loader-body" aria-busy={loading} aria-live="polite">
          <span className="asx-loader-mark" aria-hidden="true">
            <b>A</b>
          </span>
          <h1>
            {state === "ready"
              ? "Your workspace is ready"
              : state === "error"
                ? "We couldn’t open your workspace"
                : "Opening your workspace"}
          </h1>
          <p className="asx-state-copy">
            {state === "error"
              ? "The example connection failed. Turn off the failure simulation and retry."
              : state === "ready"
                ? `${projects.length} projects and recent activity are loaded.`
                : "Preparing the project index and recent activity."}
          </p>
          <div className="asx-loader-card">
            <span className="asx-loader-bar" data-status={state}>
              <i />
            </span>
            <ol className="asx-loader-steps">
              {[
                "Connect to workspace",
                "Load project records",
                "Prepare recent activity",
              ].map((step, index) => (
                <li key={step} data-state={stepState(index)}>
                  <span className="asx-loader-step-icon" aria-hidden="true">
                    {stepState(index) === "done" ? (
                      <IconCheck size={11} stroke={3} />
                    ) : stepState(index) === "error" ? (
                      <IconX size={11} stroke={3} />
                    ) : null}
                  </span>
                  <span>{step}</span>
                  <small>
                    {stepState(index) === "done"
                      ? index === 0
                        ? "120 ms"
                        : index === 1
                          ? `${projects.length} records`
                          : "Ready"
                      : stepState(index) === "active"
                        ? "Working…"
                        : stepState(index) === "error"
                          ? "Failed"
                          : "Waiting"}
                  </small>
                </li>
              ))}
            </ol>
            {state === "ready" && (
              <div className="asx-loader-recent">
                <span className="asx-loader-recent-label">Recent projects</span>
                {projects.slice(0, 3).map((project) => (
                  <div key={project.id} className="asx-loader-recent-row">
                    <img src={project.image} alt="" />
                    <span>
                      <strong>{project.name}</strong>
                      <small>
                        {project.owner} · {project.client}
                      </small>
                    </span>
                    <Pill>{project.status}</Pill>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="asx-actions">
            {state === "error" ? (
              <button type="button" className="asx-btn is-primary" onClick={retry}>
                <IconRefresh size={15} stroke={1.75} />
                Retry connection
              </button>
            ) : (
              <Go to="/" primary>
                Open workspace
              </Go>
            )}
          </div>
          <div className="asx-loader-sim">{simulate}</div>
          <span className="sr-only" role="status">
            {statusLabel}
          </span>
        </div>
      </main>
    );
  }

  return (
    <Scene
      id={id}
      eyebrow="Projects"
      title="Project data"
      description="Review the loaded project register, including retry and loading states."
      actions={
        <Action
          disabled={loading}
          onClick={() => setAttempt((value) => value + 1)}
        >
          Refresh data
        </Action>
      }
    >
      <KpiTileGroup className="asx-kpis">
        {[
          ["Active projects", String(active.length), <IconFolder key="i" />, "blue", "of " + projects.length + " total"],
          ["Total budget", money(budget), <IconCurrencyDollar key="i" />, "teal", "Across all clients"],
          ["Average progress", avg + "%", <IconProgressCheck key="i" />, "violet", "Weighted equally"],
          ["Next milestone", "Sep 18", <IconCalendarEvent key="i" />, "amber", "Editorial system"],
        ].map(([label, value, icon, tone, note]) => (
          <KpiTile
            key={label as string}
            label={label}
            icon={icon}
            tone={tone as "blue"}
            value={
              loading ? (
                <Skeleton className="mt-1 h-6 w-20 rounded-md" />
              ) : state === "error" ? (
                "—"
              ) : (
                value
              )
            }
            note={state === "error" ? "Unavailable" : note}
          />
        ))}
      </KpiTileGroup>
      <div className="scene-product-grid">
        <SceneCard
          title="Project register"
          action={
            <span
              className="asx-soft-pill"
              data-tone={
                state === "ready" ? "success" : state === "error" ? "danger" : "info"
              }
            >
              {loading && <i className="asx-spinner" aria-hidden="true" />}
              {statusLabel}
            </span>
          }
        >
          <div aria-busy={loading} aria-live="polite">
            {loading ? (
              <div className="asx-rows" role="status">
                <span className="sr-only">Loading projects</span>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="asx-row" aria-hidden="true">
                    <Skeleton className="size-10 rounded-[10px]" />
                    <span className="asx-row-copy">
                      <Skeleton className="h-3.5 w-40 max-w-full rounded" />
                      <Skeleton className="mt-2 h-3 w-28 max-w-full rounded" />
                    </span>
                    <Skeleton className="h-2 w-28 rounded-full" data-hide-sm />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                ))}
              </div>
            ) : state === "error" ? (
              <div className="asx-inline-empty" data-tone="danger">
                <span className="asx-icon-tile">
                  <IconAlertTriangle size={16} stroke={1.75} />
                </span>
                <h3>Project data couldn’t load</h3>
                <small>
                  The example connection failed. Turn off the failure
                  simulation and retry.
                </small>
                <Action onClick={retry}>Retry connection</Action>
              </div>
            ) : (
              <div className="asx-rows">
                {projects.slice(0, 5).map((project) => (
                  <div key={project.id} className="asx-row">
                    <img className="asx-thumb" src={project.image} alt="" />
                    <span className="asx-row-copy">
                      <strong>{project.name}</strong>
                      <small>
                        {project.owner} · {project.client}
                      </small>
                    </span>
                    <span data-hide-sm>
                      <Meter
                        value={project.progress}
                        label={`${project.name} progress`}
                      />
                    </span>
                    <span className="asx-row-status">
                      <Pill>{project.status}</Pill>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </SceneCard>
        <SceneCard title="Connection preview" className="asx-flow">
          {simulate}
          <p className="asx-muted-copy">
            This example loads local records after a short delay. No remote
            request is made.
          </p>
          <Steps
            orientation="vertical"
            steps={[
              "Connect to workspace",
              "Load project records",
              "Ready to continue",
            ]}
            current={state === "ready" ? 3 : state === "loading" ? 1 : 0}
          />
          <DetailList
            items={[
              { id: "source", label: "Source", value: "Local fixture" },
              { id: "latency", label: "Simulated delay", value: "900 ms" },
              {
                id: "records",
                label: "Records",
                value: state === "ready" ? String(projects.length) : "—",
              },
            ]}
          />
        </SceneCard>
      </div>
    </Scene>
  );
}

/* ------------------------------------------------------------------------ */
/* Offcanvas                                                                */
/* ------------------------------------------------------------------------ */

export function ProjectInspector() {
  const { projects } = useWorkData();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const project = projects.find((item) => item.id === selected);
  const visible = projects.filter((item) =>
    `${item.name} ${item.client}`.toLowerCase().includes(query.toLowerCase()),
  );
  const budget = projects.reduce((sum, p) => sum + p.budget, 0);
  const avg = Math.round(
    projects.reduce((sum, p) => sum + p.progress, 0) / Math.max(projects.length, 1),
  );
  return (
    <Scene
      id="offcanvas"
      eyebrow="Projects"
      title="Project quick review"
      description="Inspect a project while keeping your place in the register."
    >
      <KpiTileGroup className="asx-kpis">
        <KpiTile
          label="Active projects"
          value={projects.filter((p) => p.status !== "Complete").length}
          icon={<IconFolder />}
          tone="blue"
          note={`${projects.length} in the register`}
        />
        <KpiTile
          label="Total budget"
          value={money(budget)}
          icon={<IconCurrencyDollar />}
          tone="teal"
          change={0.084}
          note="vs last quarter"
        />
        <KpiTile
          label="Average progress"
          value={`${avg}%`}
          icon={<IconProgressCheck />}
          tone="violet"
          change={0.052}
          note="since last week"
        />
        <KpiTile
          label="Awaiting review"
          value={projects.filter((p) => /review/i.test(p.status)).length}
          icon={<IconClock />}
          tone="amber"
          delta="Due Sep 28"
          sentiment="neutral"
        />
      </KpiTileGroup>
      <SceneCard
        title="Active projects"
        action={
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search projects"
          />
        }
      >
        <div className="asx-rows">
          {visible.map((item) => (
            <div key={item.id} className="asx-row is-project">
              <img className="asx-thumb" src={item.image} alt="" />
              <span className="asx-row-copy">
                <strong>{item.name}</strong>
                <small>
                  {item.client} · <span className="asx-mono">{item.id}</span>
                </small>
              </span>
              <span className="asx-row-owner" data-hide-sm>
                <Face name={item.owner} size={22} />
                {item.owner}
              </span>
              <span data-hide-sm>
                <Meter value={item.progress} label={`${item.name} progress`} />
              </span>
              <span className="asx-row-num" data-hide-sm>
                {item.due}
              </span>
              <span className="asx-row-status">
                <Pill>{item.status}</Pill>
              </span>
              <Action onClick={() => setSelected(item.id)}>Inspect</Action>
            </div>
          ))}
          {!visible.length && (
            <div className="asx-inline-empty">
              <span className="asx-icon-tile">
                <IconFolder size={16} stroke={1.75} />
              </span>
              <strong>No projects match “{query}”</strong>
              <small>Try a client name or clear the search.</small>
              <Action onClick={() => setQuery("")}>Clear search</Action>
            </div>
          )}
        </div>
      </SceneCard>
      <WorkflowDialog
        open={!!project}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        className="scene-inspector-drawer asx-drawer"
        title={project?.name ?? "Project details"}
        description="Project summary and next milestone."
      >
        {project && (
          <div className="asx-drawer-body">
            <div className="asx-drawer-cover">
              <img src={project.image} alt="" />
              <span className="asx-drawer-tags">
                <Pill>{project.status}</Pill>
                <span className="asx-tag">{project.category}</span>
              </span>
            </div>
            <div className="asx-drawer-stats">
              <span>
                <small>Budget</small>
                <strong>{money(project.budget)}</strong>
              </span>
              <span>
                <small>Progress</small>
                <strong>{project.progress}%</strong>
              </span>
              <span>
                <small>Next milestone</small>
                <strong>{project.due}</strong>
              </span>
            </div>
            <Meter value={project.progress} label="Project progress" />
            <Person name={project.owner} subtitle="Project owner" />
            <DetailList
              items={[
                { id: "client", label: "Client", value: project.client },
                { id: "id", label: "Project ID", value: project.id },
                { id: "category", label: "Discipline", value: project.category },
              ]}
            />
            <p className="asx-muted-copy">
              {(project as { brief?: string }).brief ??
                "Confirm the scope, review the next deliverable, and keep the client informed of progress."}
            </p>
            <Go to={`/datagrid?project=${project.id}`} primary>
              Open full project
            </Go>
          </div>
        )}
      </WorkflowDialog>
    </Scene>
  );
}

/* ------------------------------------------------------------------------ */
/* Tour / all elements                                                      */
/* ------------------------------------------------------------------------ */

export function GuidedWorkspace({ id = "tour" }: { id?: string }) {
  const { approvals, setApprovals } = useWorkData();
  const [checks, setChecks] = useState(kickoffChecklist);
  const driverRef = useRef<import("driver.js").Driver | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      driverRef.current?.destroy();
    };
  }, []);
  async function startTour() {
    const { driver } = await import("driver.js");
    if (!mounted.current) return;
    driverRef.current?.destroy();
    driverRef.current = driver({
      showProgress: true,
      animate: false,
      popoverClass: "workspace-tour-popover",
      steps: [
        {
          element: "#tour-project-brief",
          popover: {
            title: "Start with the project",
            description: "Keep the owner, scope, and next review date visible.",
          },
        },
        {
          element: "#tour-project-checklist",
          popover: {
            title: "Track the prerequisites",
            description: "Check off each item as the project gets ready.",
          },
        },
        {
          element: "#tour-project-approvals",
          popover: {
            title: "Resolve open decisions",
            description:
              "Approve the handover or ask for changes from the review queue.",
          },
        },
      ],
    });
    driverRef.current.drive();
  }
  const done = checks.filter((item) => item.checked).length;
  const pending = approvals.filter((item) => item.status === "pending").length;
  return (
    <Scene
      id={id}
      eyebrow="Visitor experience"
      title={
        id === "tour"
          ? "Get to know your workspace"
          : "Project delivery workspace"
      }
      description="A complete workspace for brief, readiness, and review."
      actions={
        <Action primary onClick={startTour}>
          Take a quick tour
        </Action>
      }
    >
      {id === "tour" && (
        <section className="asx-tour-banner" aria-label="Product tour">
          <span className="asx-icon-tile" data-tone="violet">
            <IconSparkles size={16} stroke={1.75} />
          </span>
          <span className="asx-tour-copy">
            <strong>New here? Take the two-minute tour.</strong>
            <small>
              We’ll walk through the brief, the readiness checklist and the
              review queue.
            </small>
          </span>
          <ol className="asx-tour-steps" aria-label="Tour stops">
            {["Brief", "Readiness", "Approvals"].map((step, index) => (
              <li key={step}>
                <b>{index + 1}</b>
                {step}
              </li>
            ))}
          </ol>
          <button type="button" className="asx-btn" onClick={startTour}>
            <IconPlayerPlay size={14} stroke={1.75} />
            Start
          </button>
        </section>
      )}
      <KpiTileGroup className="asx-kpis">
        <KpiTile
          label="Readiness"
          value={
            <>
              {done}
              <span className="asx-kpi-of">/{checks.length}</span>
            </>
          }
          icon={<IconListCheck />}
          tone="blue"
          note={done === checks.length ? "Ready to kick off" : `${checks.length - done} items left`}
        />
        <KpiTile
          label="Pending approvals"
          value={pending}
          icon={<IconClock />}
          tone="amber"
          note={pending ? "Waiting on you" : "All decisions made"}
        />
        <KpiTile
          label="Next review"
          value="Sep 25"
          icon={<IconCalendarEvent />}
          tone="violet"
          note="Concept review"
        />
        <KpiTile
          label="Budget used"
          value="62%"
          icon={<IconCurrencyDollar />}
          tone="teal"
          note="$11,400 of $18,400"
        />
      </KpiTileGroup>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <section id="tour-project-checklist">
            <TaskChecklist
              title="Project readiness"
              items={checks}
              onCheckedChange={(key, checked) =>
                setChecks((items) =>
                  items.map((item) =>
                    item.id === key ? { ...item, checked } : item,
                  ),
                )
              }
            />
          </section>
          <section id="tour-project-approvals">
            <ApprovalQueue
              requests={approvals}
              onDecision={(key, decision) =>
                setApprovals((items) =>
                  items.map((item) =>
                    item.id === key ? { ...item, status: decision } : item,
                  ),
                )
              }
            />
          </section>
        </div>
        <aside id="tour-project-brief" className="scene-product-aside asx-stack-col">
          <SceneCard title="Project brief" className="asx-flow">
            <img
              className="asx-brief-cover"
              src="/assets/overtrue/coastal-center.png"
              alt="Coastal culture venue, the project site"
            />
            <Person name="Maya Okafor" subtitle="Project owner" />
            <p className="asx-muted-copy">
              Create a welcoming arrival journey that helps first-time visitors
              find the right exhibition.
            </p>
            <DetailList
              items={[
                { id: "client", label: "Client", value: "Culture venue" },
                { id: "review", label: "Next review", value: "September 25" },
                { id: "deadline", label: "Delivery", value: "October 09" },
              ]}
            />
            <Go to="/datagrid">Full project details</Go>
          </SceneCard>
          <SceneCard
            title="Project team"
            action={<span className="asx-count">4 people</span>}
          >
            <ul className="asx-team">
              {[
                ["Maya Okafor", "Owner · Product design"],
                ["Leo Nakamura", "Interaction design"],
                ["Ines Duarte", "Research"],
                ["June Park", "Visual design"],
              ].map(([name, role]) => (
                <li key={name}>
                  <Face name={name} size={28} />
                  <span>
                    <strong>{name}</strong>
                    <small>{role}</small>
                  </span>
                </li>
              ))}
            </ul>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
