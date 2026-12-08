import { ServiceStatus as ServiceStatusBlock } from "@/registry/overtrue/service-status";
import { DetailList } from "@/registry/overtrue/detail-list";
import { useState } from "react";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { FileBrowser } from "@/registry/overtrue/file-browser";
import { AuditTrail } from "@/registry/overtrue/audit-trail";
import { projectActivity } from "@/data/workspace/operations";
import { useWorkData } from "../workspace/work-data";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { Sparkline } from "@/registry/overtrue/sparkline";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { StatRow } from "@/registry/overtrue/stat-row";
import {
  IconActivityHeartbeat,
  IconAlertTriangle,
  IconArrowDown,
  IconArrowUp,
  IconArrowsSort,
  IconCalendarDue,
  IconChecklist,
  IconChevronRight,
  IconClock,
  IconCurrencyDollar,
  IconFolder,
  IconProgress,
  IconRefresh,
} from "@tabler/icons-react";

import {
  Scene,
  SceneCard,
  SearchField,
  Pill,
  Person,
  Progress,
  Action,
  DownloadButton,
  Go,
} from "./shared";
type RegisterSortKey = "name" | "budget" | "due" | "progress";
type RegisterSort = { key: RegisterSortKey; dir: "asc" | "desc" };
const REPORT_DAY = Date.parse("Sep 21, 2026");
/** Turns a short delivery date like "Sep 18" into a sortable timestamp; unscheduled work sorts last. */
const dueTime = (due: string) => {
  const time = Date.parse(`${due}, 2026`);
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
};
const money = (value: number) => "$" + value.toLocaleString("en-US");

function SortHeader({
  label,
  column,
  sort,
  onSort,
  numeric = false,
}: {
  label: string;
  column: RegisterSortKey;
  sort: RegisterSort;
  onSort: (column: RegisterSortKey) => void;
  numeric?: boolean;
}) {
  const active = sort.key === column;
  const Icon = !active
    ? IconArrowsSort
    : sort.dir === "asc"
      ? IconArrowUp
      : IconArrowDown;
  return (
    <th
      className={numeric ? "scene-number" : undefined}
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        type="button"
        className="di-sort"
        data-active={active || undefined}
        onClick={() => onSort(column)}
      >
        {label}
        <Icon aria-hidden="true" size={13} stroke={2} />
      </button>
    </th>
  );
}

export function Records({ id = "datatables" }: { id?: string }) {
  const { projects } = useWorkData();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<RegisterSort>({ key: "budget", dir: "asc" });
  const [status, setStatus] = useState("All projects");
  const [selected, setSelected] = useState<string[]>([]);
  const statuses = ["All projects", "In progress", "In review", "Complete"];
  const rows = projects
    .filter(
      (project) =>
        (status === "All projects" || project.status === status) &&
        (project.name + project.client)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const order =
        sort.key === "name"
          ? a.name.localeCompare(b.name)
          : sort.key === "due"
            ? dueTime(a.due) - dueTime(b.due)
            : a[sort.key] - b[sort.key];
      return sort.dir === "asc" ? order : -order;
    });
  const onSort = (key: RegisterSortKey) =>
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  const contracted = projects.reduce((sum, project) => sum + project.budget, 0);
  const active = projects.filter((project) => project.status !== "Complete");
  const nextDelivery = [...active].sort(
    (a, b) => dueTime(a.due) - dueTime(b.due),
  )[0];
  const averageProgress = Math.round(
    active.reduce((sum, project) => sum + project.progress, 0) /
      (active.length || 1),
  );
  const visibleIds = rows.map((project) => project.id);
  const selectedRows = rows.filter((project) => selected.includes(project.id));
  const allSelected =
    rows.length > 0 && rows.every((project) => selected.includes(project.id));
  const csv = (list: typeof rows) => [
    ["Project", "Client", "Budget", "Status", "Delivery"],
    ...list.map((project) => [
      project.name,
      project.client,
      String(project.budget),
      project.status,
      project.due,
    ]),
  ];
  return (
    <Scene
      id={id}
      eyebrow="Projects"
      title="Project register"
      description="Agreed budgets, accountable owners, and upcoming delivery dates."
      actions={
        <>
          <DownloadButton name="project-register" rows={csv(rows)} />
          <Go to="/wizard" primary>
            New project
          </Go>
        </>
      }
    >
      <div className="scene-page-tabs">
        <Link to="/cards">Portfolio</Link>
        <span aria-current="page">Register</span>
        <Link to="/tasks-list">Work queue</Link>
        <span className="scene-tabs-context">
          {projects.length} engagements
        </span>
      </div>
      <KpiTileGroup className="mb-5">
        <KpiTile
          label="Contracted budget"
          value={money(contracted)}
          icon={<IconCurrencyDollar stroke={2} />}
          tone="blue"
          change={0.124}
          note="vs. last quarter"
        />
        <KpiTile
          label="In delivery"
          value={String(
            projects.filter((project) => project.status === "In progress")
              .length,
          )}
          icon={<IconFolder stroke={2} />}
          tone="violet"
          delta={`${projects.filter((project) => project.status === "In review").length} in review`}
          sentiment="neutral"
          note="Awaiting client sign-off"
        />
        <KpiTile
          label="Average progress"
          value={`${averageProgress}%`}
          icon={<IconProgress stroke={2} />}
          tone="teal"
          delta={`${active.length} active`}
          sentiment="positive"
          note="Open engagements only"
        />
        <KpiTile
          label="Next delivery"
          value={nextDelivery?.due ?? "—"}
          icon={<IconCalendarDue stroke={2} />}
          tone="amber"
          delta={
            nextDelivery
              ? `${Math.round((dueTime(nextDelivery.due) - REPORT_DAY) / 86400000)} days`
              : undefined
          }
          sentiment="neutral"
          note={nextDelivery?.name}
        />
      </KpiTileGroup>
      <section className="di-grid-card" aria-label="Project register">
        <div className="di-grid-toolbar">
          {selected.length > 0 ? (
            <div className="di-grid-bulk" role="status">
              <strong>{selected.length} selected</strong>
              <span>
                {money(
                  selectedRows.reduce(
                    (sum, project) => sum + project.budget,
                    0,
                  ),
                )}{" "}
                in budget
              </span>
              <DownloadButton
                name="project-register-selection"
                rows={csv(selectedRows)}
              />
              <Action onClick={() => setSelected([])}>Clear</Action>
            </div>
          ) : (
            <SegmentedControl
              aria-label="Filter by status"
              value={status}
              onValueChange={setStatus}
              options={statuses.map((value) => ({
                value,
                label: (
                  <>
                    {value === "All projects" ? "All" : value}
                    <span className="di-seg-count">
                      {value === "All projects"
                        ? projects.length
                        : projects.filter((project) => project.status === value)
                            .length}
                    </span>
                  </>
                ),
              }))}
            />
          )}
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search projects or clients…"
          />
        </div>
        <div
          className="scene-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Project register, scroll to see all columns"
        >
          <table className="scene-table di-grid">
            <thead>
              <tr>
                <th className="di-check">
                  <input
                    type="checkbox"
                    aria-label="Select all projects in this view"
                    checked={allSelected}
                    ref={(node) => {
                      if (node)
                        node.indeterminate =
                          !allSelected && selectedRows.length > 0;
                    }}
                    onChange={(event) =>
                      setSelected(event.target.checked ? visibleIds : [])
                    }
                  />
                </th>
                <SortHeader
                  label="Project"
                  column="name"
                  sort={sort}
                  onSort={onSort}
                />
                <th>Owner</th>
                <th>Status</th>
                <SortHeader
                  label="Budget"
                  column="budget"
                  sort={sort}
                  onSort={onSort}
                  numeric
                />
                <SortHeader
                  label="Delivery"
                  column="due"
                  sort={sort}
                  onSort={onSort}
                />
                <SortHeader
                  label="Progress"
                  column="progress"
                  sort={sort}
                  onSort={onSort}
                />
                <th className="di-row-action">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((project) => {
                const checked = selected.includes(project.id);
                return (
                  <tr key={project.id} data-selected={checked || undefined}>
                    <td className="di-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${project.name}`}
                        checked={checked}
                        onChange={(event) =>
                          setSelected((current) =>
                            event.target.checked
                              ? [...current, project.id]
                              : current.filter((item) => item !== project.id),
                          )
                        }
                      />
                    </td>
                    <td>
                      <span className="di-project-cell">
                        <img src={project.image} alt="" loading="lazy" />
                        <span>
                          <Link to={`/datagrid?project=${project.id}`}>
                            <strong>{project.name}</strong>
                          </Link>
                          <small>
                            {project.id} · {project.client}
                          </small>
                        </span>
                      </span>
                    </td>
                    <td>
                      <Person name={project.owner} />
                    </td>
                    <td>
                      <Pill>{project.status}</Pill>
                    </td>
                    <td className="scene-number">{money(project.budget)}</td>
                    <td>
                      <span className="di-due">{project.due}</span>
                    </td>
                    <td>
                      <div className="scene-progress-cell">
                        <Progress value={project.progress} />
                        <small>{project.progress}%</small>
                      </div>
                    </td>
                    <td className="di-row-action">
                      <Link
                        to={`/datagrid?project=${project.id}`}
                        aria-label={`Open ${project.name}`}
                      >
                        <IconChevronRight size={16} stroke={1.75} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && (
            <div className="scene-empty-search">
              <h3>No projects match this search</h3>
              <Action
                onClick={() => {
                  setQuery("");
                  setStatus("All projects");
                }}
              >
                Clear filters
              </Action>
            </div>
          )}
        </div>
        <footer className="di-grid-footer" role="status">
          <span>
            Showing <strong>{rows.length}</strong> of {projects.length} projects
          </span>
          <dl>
            <div>
              <dt>Budget in view</dt>
              <dd>
                {money(rows.reduce((sum, project) => sum + project.budget, 0))}
              </dd>
            </div>
            <div>
              <dt>Avg. progress</dt>
              <dd>
                {Math.round(
                  rows.reduce((sum, project) => sum + project.progress, 0) /
                    (rows.length || 1),
                )}
                %
              </dd>
            </div>
          </dl>
        </footer>
      </section>
    </Scene>
  );
}
const projectBriefs: Record<string, string> = {
  "PRJ-241":
    "Help visitors feel welcome from the moment they arrive. Connect physical wayfinding with clear digital guidance, and make the next step obvious at every touchpoint.",
  "PRJ-242":
    "Give members one reliable place to manage their profile, discover resources, and participate in their community. Keep permissions clear for members, editors, and reviewers.",
  "PRJ-243":
    "Create a consistent identity for the studio’s next chapter. Deliver a flexible logo system, a concise brand guide, and production-ready print and digital assets.",
  "PRJ-244":
    "Understand where new customers need help. Test an onboarding journey that gets each customer to their first useful outcome with fewer hand-offs.",
  "PRJ-245":
    "Give the editorial team reusable templates for a consistent publication. Document the system so editors can publish without waiting for a designer.",
  "PRJ-246":
    "Introduce the community with a clear story and a focused launch campaign. Align the landing page, invitation, and first member experience.",
};
export function ProjectDetails() {
  const [params] = useSearchParams();
  const { projects, tasks, setTasks } = useWorkData();
  const project =
    projects.find((item) => item.id === params.get("project")) ?? projects[0];
  const [tab, setTab] = useState("Overview");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const work = tasks.filter((task) => task.project === project.client);
  const files = [
    {
      id: project.id + "-visual",
      name: `${project.name} — visual direction`,
      kind: "image" as const,
      preview: project.image,
      downloadUrl: project.image,
      updated: "Sep 21, 2026",
      owner: project.owner,
    },
    {
      id: project.id + "-brief",
      name: `${project.name} — project brief.txt`,
      owner: project.owner,
      updated: "Sep 18, 2026",
      downloadUrl: `data:text/plain;charset=utf-8,${encodeURIComponent(project.name + "\n\n" + (project.brief || projectBriefs[project.id] || "Brief to be confirmed with the project team."))}`,
    },
  ];
  const checklist = (
    <TaskChecklist
      title="Deliverables"
      description="Work assigned to this project"
      items={work.map((task) => ({
        id: task.id,
        title: task.title,
        description: task.person,
        checked: task.status === "Complete",
        meta: task.due,
      }))}
      onCheckedChange={(id, checked) =>
        setTasks((current) =>
          current.map((task) =>
            task.id === id
              ? { ...task, status: checked ? "Complete" : "In progress" }
              : task,
          ),
        )
      }
    />
  );
  const doneCount = work.filter((task) => task.status === "Complete").length;
  const daysLeft = Math.round((dueTime(project.due) - REPORT_DAY) / 86400000);
  const phases = [
    "Discovery",
    "Design & delivery",
    "Client review",
    "Handover",
  ];
  const phase =
    project.status === "Complete"
      ? 4
      : project.status === "In review"
        ? 2
        : project.status === "Planned"
          ? 0
          : 1;
  const activity = projectActivity.filter(
    (event) => event.actor === project.owner,
  );
  return (
    <Scene
      id="datagrid"
      eyebrow={project.id}
      title={project.name}
      badge={<Pill>{project.status}</Pill>}
      meta={
        <>
          <span>
            <IconFolder size={15} stroke={1.75} />
            {project.client}
          </span>
          <span>
            <IconCalendarDue size={15} stroke={1.75} />
            Due {project.due}
          </span>
          <span>
            <IconChecklist size={15} stroke={1.75} />
            {doneCount} of {work.length} deliverables
          </span>
        </>
      }
      actions={
        <Go to={`/tasks-list?q=${encodeURIComponent(project.client)}`}>
          Open work queue
        </Go>
      }
    >
      <div className="scene-page-tabs">
        {["Overview", "Deliverables", "Files", "Activity"].map((label) => (
          <button
            key={label}
            aria-current={tab === label ? "page" : undefined}
            onClick={() => setTab(label)}
          >
            {label}
            {label === "Deliverables" && <small>{work.length}</small>}
            {label === "Files" && <small>{files.length}</small>}
          </button>
        ))}
        <span className="scene-tabs-context">Updated Sep 21, 2026</span>
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          {tab === "Overview" && (
            <>
              <SceneCard
                title="Project brief"
                description={`${project.category} · Owned by ${project.owner}`}
              >
                <p className="scene-project-brief">
                  {project.brief ||
                    projectBriefs[project.id] ||
                    "The project has been created. Agree the scope with the team before starting delivery."}
                </p>
                <ol className="di-phases" aria-label="Project phases">
                  {phases.map((label, index) => (
                    <li
                      key={label}
                      data-state={
                        index < phase
                          ? "done"
                          : index === phase
                            ? "current"
                            : "upcoming"
                      }
                      aria-current={index === phase ? "step" : undefined}
                    >
                      <i aria-hidden="true" />
                      <span>{label}</span>
                      <small>
                        {index < phase
                          ? "Complete"
                          : index === phase
                            ? "In progress"
                            : index === 3
                              ? project.due
                              : "Up next"}
                      </small>
                    </li>
                  ))}
                </ol>
              </SceneCard>
              {checklist}
              <SceneCard
                title="Recent decisions"
                action={
                  <button
                    type="button"
                    className="di-link-button"
                    onClick={() => setTab("Activity")}
                  >
                    View all
                  </button>
                }
              >
                <AuditTrail events={activity} />
              </SceneCard>
            </>
          )}
          {tab === "Deliverables" && checklist}
          {tab === "Files" && (
            <FileBrowser
              files={files}
              selectedIds={selectedFiles}
              onSelectionChange={setSelectedFiles}
            />
          )}
          {tab === "Activity" && (
            <SceneCard title="Project activity">
              <AuditTrail events={activity} />
            </SceneCard>
          )}
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Delivery progress" className="di-progress-card">
            <div className="di-progress-figure">
              <strong>
                {project.progress}
                <span>%</span>
              </strong>
              <small>
                {project.status === "Complete"
                  ? "Delivered"
                  : daysLeft >= 0
                    ? `${daysLeft} days to delivery`
                    : "Delivery date to be scheduled"}
              </small>
            </div>
            <Progress value={project.progress} />
            <StatRow
              size="sm"
              items={[
                { label: "Budget", value: money(project.budget) },
                {
                  label: "Used",
                  value: money(
                    Math.round((project.budget * project.progress) / 100),
                  ),
                },
                {
                  label: "Deliverables",
                  value: `${doneCount}/${work.length}`,
                },
              ]}
            />
          </SceneCard>
          <SceneCard title="Project details">
            <DetailList
              items={[
                {
                  id: "owner",
                  label: "Owner",
                  value: <Person name={project.owner} />,
                },
                { id: "client", label: "Client", value: project.client },
                {
                  id: "discipline",
                  label: "Discipline",
                  value: project.category,
                },
                {
                  id: "budget",
                  label: "Budget",
                  value: money(project.budget),
                },
                { id: "due", label: "Delivery", value: project.due + ", 2026" },
                {
                  id: "visibility",
                  label: "Visibility",
                  value: "Project team & guests",
                },
              ]}
            />
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
const events = [
  ["10:42:18", "INFO", "workspace-api", "Project brief saved", "142 ms"],
  ["10:41:55", "INFO", "asset-delivery", "Identity package published", "86 ms"],
  [
    "10:40:31",
    "WARN",
    "preview-builds",
    "Build queue approaching capacity",
    "840 ms",
  ],
  ["10:39:07", "INFO", "workspace-api", "Member permissions updated", "118 ms"],
  [
    "10:37:44",
    "ERROR",
    "email-delivery",
    "Delivery deferred; retry scheduled",
    "2.1 s",
  ],
  ["10:36:12", "INFO", "preview-builds", "Preview environment ready", "12.4 s"],
  ["10:35:08", "INFO", "asset-delivery", "Image variants generated", "326 ms"],
];
const durationMs = (value: string) =>
  value.endsWith(" s") ? parseFloat(value) * 1000 : parseFloat(value);
const levelTone: Record<string, string> = {
  INFO: "info",
  WARN: "warning",
  ERROR: "danger",
};
const eventNotes: Record<string, string> = {
  ERROR:
    "The request was deferred and a retry is scheduled. Check the next delivery event before taking action.",
  WARN: "The build queue is nearing capacity. Review active jobs and worker availability.",
  INFO: "The service completed the operation successfully.",
};
function LevelBadge({ level }: { level: string }) {
  return (
    <span className="di-level" data-tone={levelTone[level] ?? "info"}>
      <i aria-hidden="true" />
      {level}
    </span>
  );
}
export function EventLog() {
  const [filter, setFilter] = useState("All events");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(events[0]);
  const rows = events.filter(
    (event) =>
      (filter === "All events" || event[1] === filter) &&
      event.join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const slowest = Math.max(...events.map((event) => durationMs(event[4])));
  const sorted = events
    .map((event) => durationMs(event[4]))
    .sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const count = (level: string) =>
    events.filter((event) => event[1] === level).length;
  return (
    <Scene
      id="logs"
      eyebrow="Operations"
      title="Event log"
      description="Structured service events for the studio workspace."
      meta={
        <>
          <span>
            <IconCalendarDue size={15} stroke={1.75} />
            September 21, 2026
          </span>
          <span>
            <IconClock size={15} stroke={1.75} />
            10:35–10:42 UTC
          </span>
          <span>
            <IconActivityHeartbeat size={15} stroke={1.75} />4 services
          </span>
        </>
      }
      actions={
        <DownloadButton
          name="workspace-events"
          rows={[["Time", "Level", "Service", "Event", "Duration"], ...rows]}
        />
      }
    >
      <nav className="scene-page-tabs">
        <NavLink end to="/operations-overview">
          Operations
        </NavLink>
        <NavLink end to="/uptime">
          Availability
        </NavLink>
        <span aria-current="page">Event log</span>
        <span className="scene-tabs-context">Sample service records</span>
      </nav>
      <div className="di-stat-card">
        <StatRow
          items={[
            {
              label: "Events",
              value: String(events.length),
              hint: "Last 7 minutes",
            },
            {
              label: "Errors",
              value: String(count("ERROR")),
              delta: "1 retrying",
              trend: "up",
              positiveTrend: "down",
            },
            {
              label: "Warnings",
              value: String(count("WARN")),
              hint: "preview-builds",
            },
            {
              label: "Median duration",
              value: String(median),
              unit: "ms",
              hint: "All services",
            },
            {
              label: "Slowest",
              value: String(slowest / 1000),
              unit: "s",
              hint: "Preview environment",
            },
          ]}
        />
      </div>
      <div className="scene-product-grid">
        <section className="di-grid-card" aria-label="Service events">
          <div className="di-grid-toolbar">
            <SegmentedControl
              aria-label="Filter by level"
              value={filter}
              onValueChange={setFilter}
              options={["All events", "INFO", "WARN", "ERROR"].map((value) => ({
                value,
                label: (
                  <>
                    {value === "All events" ? (
                      "All"
                    ) : (
                      <i
                        className="di-level-dot"
                        data-tone={levelTone[value]}
                        aria-hidden="true"
                      />
                    )}
                    {value === "All events"
                      ? ""
                      : value.charAt(0) + value.slice(1).toLowerCase()}
                    <span className="di-seg-count">
                      {value === "All events" ? events.length : count(value)}
                    </span>
                  </>
                ),
              }))}
            />
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search events or services"
            />
          </div>
          <div
            className="scene-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Scrollable records"
          >
            <table className="scene-table di-grid di-log">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Level</th>
                  <th>Event</th>
                  <th className="scene-number">Duration</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((event) => {
                  const ms = durationMs(event[4]);
                  return (
                    <tr
                      key={event[0]}
                      data-selected={selected[0] === event[0] || undefined}
                      data-level={event[1]}
                    >
                      <td>
                        <code>{event[0]}</code>
                      </td>
                      <td>
                        <LevelBadge level={event[1]} />
                      </td>
                      <td>
                        <button
                          className="scene-text-button"
                          aria-pressed={selected[0] === event[0]}
                          onClick={() => setSelected(event)}
                        >
                          {event[3]}
                        </button>
                        <small>
                          <code>{event[2]}</code>
                        </small>
                      </td>
                      <td className="scene-number">
                        <span className="di-duration">
                          <span
                            aria-hidden="true"
                            style={{
                              width: `${Math.max(6, Math.sqrt(ms / slowest) * 100)}%`,
                            }}
                            data-slow={ms >= 1000 || undefined}
                          />
                          {event[4]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {!rows.length && (
                  <tr>
                    <td colSpan={4} className="di-empty-row">
                      No events match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <footer className="di-grid-footer">
            <span>
              Showing <strong>{rows.length}</strong> of {events.length} events
            </span>
            <span className="di-live">
              <i aria-hidden="true" />
              Retained for 30 days
            </span>
          </footer>
        </section>
        <aside className="scene-product-aside">
          <SceneCard
            title="Event details"
            action={<LevelBadge level={selected[1]} />}
            className="di-event-card"
          >
            <h3>{selected[3]}</h3>
            <p>{eventNotes[selected[1]] ?? eventNotes.INFO}</p>
            <DetailList
              items={[
                { id: "service", label: "Service", value: selected[2] },
                {
                  id: "time",
                  label: "Recorded at",
                  value: `${selected[0]} UTC`,
                },
                { id: "duration", label: "Duration", value: selected[4] },
                { id: "level", label: "Level", value: selected[1] },
              ]}
            />
            <pre className="di-payload" aria-label="Event payload">
              {`{
  "service": "${selected[2]}",
  "level": "${selected[1].toLowerCase()}",
  "duration_ms": ${durationMs(selected[4])},
  "region": "eu-west-2"
}`}
            </pre>
          </SceneCard>
          <SceneCard title="Related views">
            <div className="di-related">
              <Link to="/tracking">
                <IconRefresh size={16} stroke={1.75} />
                <span>
                  <strong>Scheduled job history</strong>
                  <small>Retries and cron runs</small>
                </span>
                <IconChevronRight size={15} stroke={1.75} />
              </Link>
              <Link to="/uptime">
                <IconActivityHeartbeat size={16} stroke={1.75} />
                <span>
                  <strong>Service availability</strong>
                  <small>Uptime over the last 30 days</small>
                </span>
                <IconChevronRight size={15} stroke={1.75} />
              </Link>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
export function ServiceStatus({ id = "uptime" }: { id?: string }) {
  const [period, setPeriod] = useState("30 days");
  const days = parseInt(period);
  return (
    <Scene
      id={id}
      eyebrow="Operations"
      title={id === "uptime" ? "Service availability" : "Delivery history"}
      description="Current service state, uptime history, and incident notes."
      actions={
        <SegmentedControl
          aria-label="Reporting period"
          value={period}
          onValueChange={setPeriod}
          options={["7 days", "30 days", "90 days"].map((value) => ({
            value,
            label: value,
          }))}
        />
      }
    >
      <nav className="scene-page-tabs">
        <NavLink end to="/operations-overview">
          Operations
        </NavLink>
        <span aria-current="page">Availability</span>
        <NavLink end to="/logs">
          Event log
        </NavLink>
        <span className="scene-tabs-context">Illustrative records</span>
      </nav>
      <div className="scene-status-banner">
        <span className="scene-status-dot" />
        <div>
          <strong>Everything is working as expected</strong>
          <p>No active incidents · Updated September 21, 2026 at 10:45 UTC</p>
        </div>
        <Pill>Healthy</Pill>
      </div>
      <KpiTileGroup className="mb-5">
        <KpiTile
          label="Availability"
          value={days >= 9 ? "99.99%" : "100%"}
          icon={<IconActivityHeartbeat stroke={2} />}
          tone="teal"
          delta="SLO 99.9%"
          sentiment="positive"
          note={`Last ${period}`}
        />
        <KpiTile
          label="Median response"
          value="142 ms"
          icon={<IconClock stroke={2} />}
          tone="blue"
          change={-0.064}
          invert
          note="Workspace API"
        />
        <KpiTile
          label="Incidents"
          value={days >= 9 ? "1" : "0"}
          icon={<IconAlertTriangle stroke={2} />}
          tone="amber"
          delta={days >= 9 ? "Resolved" : "None"}
          sentiment="positive"
          note="Minor degradation only"
        />
        <KpiTile
          label="Time to recover"
          value="18 min"
          icon={<IconRefresh stroke={2} />}
          tone="violet"
          delta="−7 min"
          sentiment="positive"
          note="vs. previous incident"
        />
      </KpiTileGroup>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <ServiceStatusBlock
            description={"Observed over the last " + period}
            services={[
              "Workspace & projects",
              "Asset delivery",
              "Preview environments",
              "Notifications",
            ].map((name, i) => ({
              id: name,
              name,
              status: "operational",
              samples: Array.from({ length: days }, (_, j) => ({
                id: String(j),
                label: `${days - j} days ago`,
                status: i === 2 && j === days - 9 ? "degraded" : "operational",
              })),
              startLabel: `${period} ago`,
              endLabel: `Today · ${i === 2 && days >= 9 ? (100 - (18 / (days * 24 * 60)) * 100).toFixed(2) : "100"}%`,
            }))}
          />
          <SceneCard
            title="Recent incident notes"
            description="Post-incident summaries shared with clients"
          >
            <ol className="di-incidents">
              <li>
                <span className="di-incident-icon" data-tone="warning">
                  <IconAlertTriangle size={15} stroke={1.75} />
                </span>
                <div>
                  <header>
                    <h3>Preview builds took longer than usual</h3>
                    <Pill>Resolved</Pill>
                  </header>
                  <p>
                    A busy build queue increased waiting time for 18 minutes.
                    Additional workers cleared the queue and normal processing
                    resumed.
                  </p>
                  <small>
                    September 12 · 14:20 UTC · 18 min · Preview environments
                  </small>
                </div>
              </li>
              <li>
                <span className="di-incident-icon" data-tone="info">
                  <IconRefresh size={15} stroke={1.75} />
                </span>
                <div>
                  <header>
                    <h3>Scheduled storage maintenance</h3>
                    <Pill>Complete</Pill>
                  </header>
                  <p>
                    Routine maintenance completed without interruption to
                    project files or asset delivery.
                  </p>
                  <small>September 08 · 09:00 UTC · Planned · Storage</small>
                </div>
              </li>
            </ol>
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard
            title="Response time"
            description="Workspace API · last 24 hours"
            className="di-response-card"
          >
            <div className="di-progress-figure">
              <strong>
                142<span>ms</span>
              </strong>
              <small>Median across workspace requests</small>
            </div>
            <Sparkline
              className="di-response-spark"
              data={[
                151, 148, 146, 149, 155, 162, 158, 147, 141, 139, 144, 150, 146,
                141, 138, 136, 140, 145, 143, 139, 137, 140, 143, 142,
              ]}
              label="Median response time, hourly"
              filled
              endpoint
            />
            <StatRow
              size="sm"
              items={[
                { label: "p50", value: "142", unit: "ms" },
                { label: "p95", value: "386", unit: "ms" },
                { label: "p99", value: "712", unit: "ms" },
              ]}
            />
            <p className="di-footnote">
              Asset downloads and preview builds are reported separately. These
              are illustrative records for the overtrue/ui demo, not a live
              status feed.
            </p>
            <Go to="/logs">Inspect event stream</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
