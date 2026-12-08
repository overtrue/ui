import { ServiceStatus } from "@/registry/overtrue/service-status";
import { useSimulatedTelemetry } from "@/registry/overtrue/realtime-monitor";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { LiveChart } from "@/registry/overtrue/live-chart";
import { LogStream } from "@/registry/overtrue/log-stream";
import { ApprovalQueue } from "@/registry/overtrue/approval-queue";
import { TeamWorkload } from "@/registry/overtrue/team-workload";
import { AuditTrail } from "@/registry/overtrue/audit-trail";
import { workload, projectActivity } from "@/data/workspace/operations";
import { useWorkData } from "../workspace/work-data";
import { DeployPipeline } from "@/registry/overtrue/deploy-pipeline";
import { ResourceProgress } from "@/registry/overtrue/resource-progress";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  IconChecklist,
  IconChevronRight,
  IconCurrencyDollar,
  IconFolder,
  IconUsers,
} from "@tabler/icons-react";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
// Used by Customers and Operations (data-insights polish).
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import {
  IconActivityHeartbeat,
  IconBriefcase,
  IconClockHour4,
  IconDatabase,
  IconHeartHandshake,
  IconPlayerPause,
  IconPlayerPlay,
  IconRocket,
  IconTargetArrow,
} from "@tabler/icons-react";
import { PairedBarChart } from "@/registry/overtrue/paired-bar-chart";
import { CategoryTicks } from "@/registry/overtrue/category-ticks";
import { revenue } from "@/data/workspace/studio";
import {
  Scene,
  SceneCard,
  Action,
  SearchField,
  Pill,
  Progress,
  Person,
  Go,
  DownloadButton,
} from "./shared";
// Hours logged this month by discipline; Other folds in admin and internal time.
const hoursByDiscipline = [
  { id: "design", label: "Design", value: 173, color: "var(--color-chart-1)" },
  { id: "engineering", label: "Engineering", value: 107, color: "var(--color-chart-4)" },
  { id: "research", label: "Research", value: 58, color: "var(--color-chart-2)" },
  { id: "success", label: "Client success", value: 41, color: "var(--color-chart-3)" },
  { id: "other", label: "Other", value: 33 },
];
// Delivery cost runs at a steady share of booked work, a little higher in busy months.
const revenueVsCost = revenue.map((month, index) => ({
  label: month.label,
  values: {
    booked: month.value,
    cost: Math.round((month.value * (0.52 + ((index * 7) % 5) * 0.025)) / 10) * 10,
  },
}));

export default function Overview({
  title = "Good morning, Chris",
  pageId = "index",
}: {
  title?: string;
  pageId?: string;
}) {
  const {
    tasks: work,
    approvals,
    setApprovals,
    projects,
    clients,
  } = useWorkData();
  const open = work.filter((task) => task.status !== "Complete");
  const pending = approvals.filter(
    (request) => request.status === "pending",
  ).length;
  const allocated = workload.reduce((sum, member) => sum + member.allocated, 0);
  const capacity = workload.reduce((sum, member) => sum + member.capacity, 0);
  const september = revenue[8].value;
  const august = revenue[7].value;
  const booked = revenue.reduce((sum, month) => sum + month.value, 0);
  const hours = hoursByDiscipline.reduce((sum, item) => sum + item.value, 0);
  return (
    <Scene
      id={pageId}
      eyebrow="Monday, September 21"
      title={title}
      description="Here is how Acme Studio is tracking this week."
      actions={
        <>
          <DownloadButton
            name="studio-overview-2026"
            rows={[
              ["Month", "Booked (USD)", "Delivery cost (USD)"],
              ...revenueVsCost.map((month) => [
                month.label,
                String(month.values.booked),
                String(month.values.cost),
              ]),
            ]}
          />
          <Go to="/wizard" primary>
            New project
          </Go>
        </>
      }
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Overview</span>
        <Link to="/tasks-list">
          My work{" "}
          <small>
            {open.filter((task) => task.person === "Maya Okafor").length}
          </small>
        </Link>
        <Link to="/cards">Projects</Link>
        <Link to="/activity">Activity</Link>
        <span className="scene-tabs-context">September 21–25, 2026</span>
      </div>
      <KpiTileGroup className="mb-5">
        <KpiTile
          label="September revenue"
          value={"$" + september.toLocaleString("en-US")}
          icon={<IconCurrencyDollar stroke={2} />}
          tone="blue"
          change={(september - august) / august}
          note="Booked & planned · USD"
          href="#/revenue"
        />
        <KpiTile
          label="Active projects"
          value={String(
            projects.filter((project) => project.status !== "Complete").length,
          )}
          icon={<IconFolder stroke={2} />}
          tone="violet"
          delta="+1"
          sentiment="positive"
          note={`${clients.length} client relationships`}
          href="#/cards"
        />
        <KpiTile
          label="Open tasks"
          value={String(open.length)}
          icon={<IconChecklist stroke={2} />}
          tone="amber"
          delta={`${work.filter((task) => task.status === "In review").length} in review`}
          sentiment="neutral"
          note="Across every project"
          href="#/tasks-list"
        />
        <KpiTile
          label="Team allocation"
          value={`${Math.round((allocated / capacity) * 100)}%`}
          icon={<IconUsers stroke={2} />}
          tone="teal"
          delta={`${capacity - allocated}h free`}
          sentiment="positive"
          note="Across the core team this week"
          href="#/users"
        />
      </KpiTileGroup>
      <div className="scene-home-grid">
        <PairedBarChart
          className="scene-home-wide"
          title="Revenue outlook"
          description={`$${booked.toLocaleString("en-US")} booked and planned for 2026, against delivery cost.`}
          actions={<Go to="/revenue">Report</Go>}
          series={[
            { key: "booked", label: "Booked revenue" },
            { key: "cost", label: "Delivery cost" },
          ]}
          data={revenueVsCost}
          valueFormatter={(value) =>
            value >= 1000 ? `$${(value / 1000).toFixed(value % 1000 ? 1 : 0)}k` : `$${value}`
          }
          height={248}
        />
        <CategoryTicks
          title="Where the hours went"
          description="Logged time this month, by discipline."
          total={`${hours} h`}
          totalLabel="Logged in September"
          items={hoursByDiscipline}
          footer={
            <Link to="/tracking" className="scene-ticks-footer">
              Open timesheets
              <IconChevronRight size={14} />
            </Link>
          }
        />
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <ApprovalQueue
            description={`${pending} decisions to keep delivery moving`}
            requests={approvals}
            onDecision={(id, status) =>
              setApprovals((current) =>
                current.map((request) =>
                  request.id === id ? { ...request, status } : request,
                ),
              )
            }
          />
          <SceneCard
            title="Projects in motion"
            description="Upcoming milestones, ordered by delivery date"
            action={<Go to="/cards">All projects</Go>}
            className="scene-table-card"
          >
            <div className="scene-table-wrap">
              <table className="scene-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Owner</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  {[projects[2], projects[0], projects[1], projects[3]].map(
                    (project) => (
                      <tr key={project.id}>
                        <td>
                          <Link to={`/datagrid?project=${project.id}`}>
                            <strong>{project.name}</strong>
                          </Link>
                          <small>{project.client}</small>
                        </td>
                        <td>
                          <Person name={project.owner} />
                        </td>
                        <td>
                          <Pill>{project.status}</Pill>
                        </td>
                        <td>
                          <div className="scene-progress-cell">
                            <Progress value={project.progress} />
                            <small>{project.progress}%</small>
                          </div>
                        </td>
                        <td>{project.due}</td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <TeamWorkload period="This week" members={workload.slice(0, 4)} />
          <SceneCard
            title="Next on the calendar"
            action={<Link to="/fullcalendar">View all</Link>}
          >
            <div className="scene-meeting">
              <span className="scene-date-tile">
                <b>23</b>SEP
              </span>
              <div>
                <strong>Visitor concept review</strong>
                <p>Wednesday · 10:30–11:15</p>
                <small>Maya, Ines + 2 guests</small>
              </div>
            </div>
          </SceneCard>
          <SceneCard
            title="Recent activity"
            action={<Link to="/activity">View all</Link>}
          >
            <AuditTrail events={projectActivity.slice(0, 3)} />
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
export function Customers() {
  const { clients, tasks, setTasks } = useWorkData();
  const [stage, setStage] = useState("All clients");
  const [query, setQuery] = useState("");
  const shown = clients.filter(
    (client) =>
      (stage === "All clients" || client.stage === stage) &&
      `${client.name} ${client.contact} ${client.email}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const value = clients.reduce((sum, client) => sum + client.value, 0);
  return (
    <Scene
      id="client-overview"
      eyebrow="Clients"
      title="Client relationships"
      description="The people behind the work, with a clear next step for every relationship."
      actions={
        <Go to="/form-layout" primary>
          Add a client
        </Go>
      }
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Directory</span>
        <Link to="/datatables">Engagements</Link>
        <Link to="/invoice">Invoices</Link>
        <span className="scene-tabs-context">{clients.length} clients</span>
      </div>
      <KpiTileGroup className="mb-5">
        <KpiTile
          label="Client relationships"
          value={String(clients.length)}
          icon={<IconHeartHandshake stroke={2} />}
          tone="violet"
          delta={`${clients.filter((client) => client.stage === "Partner").length} partners`}
          sentiment="positive"
          note="Long-term relationships"
        />
        <KpiTile
          label="Contracted work"
          value={`$${value.toLocaleString("en-US")}`}
          icon={<IconBriefcase stroke={2} />}
          tone="blue"
          change={0.124}
          note="Across current engagements"
        />
        <KpiTile
          label="Average engagement"
          value={`$${Math.round(value / (clients.length || 1)).toLocaleString("en-US")}`}
          icon={<IconTargetArrow stroke={2} />}
          tone="teal"
          change={0.046}
          note="Agreed project budgets"
        />
        <KpiTile
          label="In the pipeline"
          value={String(
            clients.filter((client) =>
              ["Prospect", "Onboarding"].includes(client.stage),
            ).length,
          )}
          icon={<IconRocket stroke={2} />}
          tone="amber"
          delta="1 onboarding"
          sentiment="neutral"
          note="Prospects & onboarding"
        />
      </KpiTileGroup>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <section className="di-grid-card" aria-label="Client directory">
            <div className="di-grid-toolbar">
              <SegmentedControl
                aria-label="Filter by stage"
                value={stage}
                onValueChange={setStage}
                options={["All clients", "Active", "Partner", "Prospect"].map(
                  (item) => ({
                    value: item,
                    label: (
                      <>
                        {item === "All clients" ? "All" : item}
                        <span className="di-seg-count">
                          {item === "All clients"
                            ? clients.length
                            : clients.filter((client) => client.stage === item)
                                .length}
                        </span>
                      </>
                    ),
                  }),
                )}
              />
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder="Find a client…"
              />
            </div>
            <div
              className="scene-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Client directory"
            >
              <table className="scene-table di-grid di-client-grid">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Relationship owner</th>
                    <th>Stage</th>
                    <th className="scene-number">Contract value</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((client) => (
                    <tr key={client.id}>
                      <td>
                        <span className="di-client-cell">
                          <span className="di-client-mark" aria-hidden="true">
                            {client.name
                              .split(" ")
                              .map((word) => word[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                          <span>
                            <Link
                              to={`/datatables?q=${encodeURIComponent(client.name)}`}
                            >
                              <strong>{client.name}</strong>
                            </Link>
                            <small>{client.email}</small>
                          </span>
                        </span>
                      </td>
                      <td>
                        <Person name={client.contact} />
                      </td>
                      <td>
                        <Pill>{client.stage}</Pill>
                      </td>
                      <td className="scene-number">
                        <span className="di-value-cell">
                          ${client.value.toLocaleString("en-US")}
                          <i aria-hidden="true">
                            <b
                              style={{
                                width: `${(client.value / Math.max(...clients.map((item) => item.value), 1)) * 100}%`,
                              }}
                            />
                          </i>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!shown.length && (
                <p className="scene-empty di-empty-row">No clients in this view.</p>
              )}
            </div>
            <footer className="di-grid-footer">
              <span>
                Showing <strong>{shown.length}</strong> of {clients.length}{" "}
                relationships
              </span>
              <span>
                Value in view{" "}
                <strong>
                  $
                  {shown
                    .reduce((sum, client) => sum + client.value, 0)
                    .toLocaleString("en-US")}
                </strong>
              </span>
            </footer>
          </section>
        </div>
        <aside className="scene-product-aside">
          <TaskChecklist
            title="Follow-ups this week"
            description="Keep each conversation moving"
            items={tasks.slice(0, 3).map((task) => ({
              id: task.id,
              title: task.title,
              description: task.project,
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
          <SceneCard title="Next client review">
            <div className="scene-meeting">
              <span className="scene-date-tile">
                <b>23</b>SEP
              </span>
              <div>
                <strong>Culture venue</strong>
                <p>Visitor experience · 10:30</p>
                <small>Maya Okafor · Relationship owner</small>
              </div>
            </div>
            <Go to="/fullcalendar">Open calendar</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
export function Operations() {
  const [region, setRegion] = useState("All regions");
  const [paused, setPaused] = useState(false);
  const telemetry = useSimulatedTelemetry({ paused });
  const services = [
    { name: "Workspace API", regions: ["Europe", "Asia"], uptime: "99.99%" },
    { name: "Asset delivery", regions: ["Europe", "Asia"], uptime: "99.98%" },
    { name: "Preview builds", regions: ["Europe"], uptime: "99.96%" },
    { name: "Email delivery", regions: ["Europe"], uptime: "99.97%" },
  ].filter(
    (service) => region === "All regions" || service.regions.includes(region),
  );
  return (
    <Scene
      id="operations-overview"
      eyebrow="Workspace"
      title="Operations"
      description="Service health, recent deployments, and resource usage."
      actions={<Go to="/logs">Open event log</Go>}
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Overview</span>
        <Link to="/uptime">Service status</Link>
        <Link to="/logs">Events</Link>
        <Link to="/ai-usage">AI usage</Link>
        <span className="scene-tabs-context">Sample environment</span>
      </div>
      <KpiTileGroup className="mb-5">
        <KpiTile
          label="Availability"
          value="99.98%"
          icon={<IconActivityHeartbeat stroke={2} />}
          tone="teal"
          delta="SLO 99.9%"
          sentiment="positive"
          note="Last 30 days"
          href="#/uptime"
        />
        <KpiTile
          label="Completed builds"
          value="248"
          icon={<IconRocket stroke={2} />}
          tone="violet"
          change={0.18}
          note="Across all projects this month"
        />
        <KpiTile
          label="Median response"
          value="142 ms"
          icon={<IconClockHour4 stroke={2} />}
          tone="blue"
          change={-0.064}
          invert
          note="Workspace API · 24 hours"
        />
        <KpiTile
          label="Storage used"
          value="42.8 GB"
          icon={<IconDatabase stroke={2} />}
          tone="amber"
          delta="43%"
          sentiment="positive"
          note="of 100 GB on this plan"
        />
      </KpiTileGroup>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <div className="scene-telemetry-panel">
            <div className="scene-toolbar di-telemetry-bar">
              <span className="di-live" data-paused={paused || undefined}>
                <i aria-hidden="true" />
                Workspace API · Simulated telemetry
              </span>
              <Action onClick={() => setPaused(!paused)}>
                {paused ? (
                  <IconPlayerPlay size={15} />
                ) : (
                  <IconPlayerPause size={15} />
                )}
                {paused ? "Resume stream" : "Pause stream"}
              </Action>
            </div>
            <LiveChart
              data={telemetry.requests}
              label="API throughput"
              description="Requests per second, last 2 minutes"
              unit="req/s"
              threshold={1600}
              thresholdLabel="Autoscale"
              height={220}
            />
          </div>
          <ServiceStatus
            title="Service health"
            actions={
              <SegmentedControl
                aria-label="Region"
                size="sm"
                value={region}
                onValueChange={setRegion}
                options={["All regions", "Europe", "Asia"].map((item) => ({
                  value: item,
                  label: item,
                }))}
              />
            }
            services={services.map((service, index) => ({
              id: service.name,
              name: service.name,
              status: "operational",
              samples: Array.from({ length: 30 }, (_, day) => ({
                id: String(day),
                label: `September ${day + 1}`,
                status: (day + index) % 29 === 0 ? "degraded" : "operational",
              })),
              startLabel: service.regions.join(" & "),
              endLabel: `${service.uptime} uptime`,
            }))}
          />
          <LogStream
            entries={telemetry.events}
            title="Recent events"
            height={220}
            maxEntries={80}
            live={!paused}
          />
        </div>
        <aside className="scene-product-aside">
          <DeployPipeline
            orientation="vertical"
            title="Latest deployment"
            meta="web #1284 · main · 4f9c2ab"
            stages={[
              {
                id: "build",
                label: "Build",
                jobs: [
                  {
                    id: "compile",
                    label: "Compile",
                    status: "success",
                    duration: 72000,
                    detail:
                      "Application and static assets compiled successfully.",
                  },
                ],
              },
              {
                id: "test",
                label: "Test",
                jobs: [
                  {
                    id: "unit",
                    label: "Unit tests",
                    status: "success",
                    duration: 48000,
                  },
                  {
                    id: "e2e",
                    label: "Browser checks",
                    status: "success",
                    duration: 161000,
                  },
                ],
              },
              {
                id: "scan",
                label: "Security scan",
                jobs: [
                  {
                    id: "audit",
                    label: "Dependency audit",
                    status: "success",
                    duration: 38000,
                  },
                ],
              },
              {
                id: "deploy",
                label: "Production",
                jobs: [
                  {
                    id: "production",
                    label: "Deployment",
                    status: "success",
                    duration: 54000,
                  },
                ],
              },
            ]}
          />
          <SceneCard title="Storage breakdown">
            {[
              ["Project files", 24.8],
              ["Preview environments", 11.6],
              ["Media exports", 6.4],
            ].map(([name, value]) => (
              <ResourceProgress
                key={name}
                label={String(name)}
                value={Number(value)}
                max={100}
                valueLabel={`${value} GB`}
                className="mb-6"
              />
            ))}
            <Go to="/settings-plan">Manage storage</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
