import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  IconAlertTriangle,
  IconBriefcase,
  IconCalendarEvent,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconCloudUpload,
  IconFileInvoice,
  IconFlask,
  IconGauge,
  IconHourglass,
  IconMail,
  IconMapPin,
  IconMessageCircle,
  IconRocket,
  IconSend,
  IconUserCheck,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";
import { TeamWorkload } from "@/registry/overtrue/team-workload";
import { DetailList } from "@/registry/overtrue/detail-list";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { DistributionBar } from "@/registry/overtrue/distribution-bar";
import { BarList } from "@/registry/overtrue/bar-list";
import { workload } from "@/data/workspace/operations";
import { useWorkData } from "../workspace/work-data";
import { team, updates } from "@/data/workspace/studio";
import {
  Scene,
  SceneCard,
  Avatar,
  Invite,
  SearchField,
  Pill,
  Go,
  Progress,
  Action,
  Person,
  FilterTabs,
} from "./shared";

type Member = (typeof team)[number];

/** Presence and local time for each member, as seen at 10:42 in London. */
const presence: Record<
  string,
  { state: "Active" | "Away" | "Offline"; seen: string; local: string }
> = {
  maya: { state: "Active", seen: "Now", local: "10:42" },
  leo: { state: "Active", seen: "Now", local: "18:42" },
  ines: { state: "Away", seen: "12 min ago", local: "10:42" },
  samir: { state: "Active", seen: "Now", local: "11:42" },
  june: { state: "Active", seen: "Now", local: "18:42" },
  alina: { state: "Offline", seen: "Yesterday", local: "11:42" },
  tomas: { state: "Away", seen: "1 hour ago", local: "10:42" },
  nora: { state: "Offline", seen: "2 hours ago", local: "11:42" },
};

function RoleBadge({ role }: { role: string }) {
  return (
    <span className="cp-role" data-role={role.split(" ").at(-1)?.toLowerCase()}>
      {role === "Workspace owner" ? "Owner" : role}
    </span>
  );
}

function Presence({ state }: { state: string }) {
  return (
    <span className="cp-state" data-state={state.toLowerCase()}>
      <i aria-hidden="true" />
      {state}
    </span>
  );
}

function Load({ allocated, capacity }: { allocated: number; capacity: number }) {
  const over = allocated > capacity;
  return (
    <span className="cp-load" data-over={over || undefined}>
      <span
        className="cp-load-bar"
        role="meter"
        aria-label="Hours allocated this week"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={allocated}
      >
        <i style={{ width: `${Math.min(100, (allocated / capacity) * 100)}%` }} />
      </span>
      <span>
        {allocated}
        <small>/{capacity}h</small>
      </span>
    </span>
  );
}

export function People() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("Directory");
  const [role, setRole] = useState("All members");
  const [resent, setResent] = useState<string[]>([]);
  const shown = team.filter(
    (person) =>
      (role === "All members" || person.role === role) &&
      `${person.name} ${person.discipline} ${person.location}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const allocated = workload.reduce((sum, m) => sum + m.allocated, 0);
  const capacity = workload.reduce((sum, m) => sum + m.capacity, 0);
  const over = workload.filter((m) => m.allocated > m.capacity);
  const roleCount = (name: string) =>
    team.filter((person) => person.role === name).length;
  const invites = [
    { email: "ana@acme.example", role: "Editor", sent: "Sep 19" },
    { email: "kai.lindqvist@client.example", role: "Viewer", sent: "Sep 20" },
  ];
  return (
    <Scene
      id="users"
      title="People"
      description="Find the right person, understand their role, and plan work around capacity."
      actions={<Invite />}
    >
      <div className="scene-page-tabs">
        <button
          aria-current={tab === "Directory" ? "page" : undefined}
          onClick={() => setTab("Directory")}
        >
          Directory
        </button>
        <button
          aria-current={tab === "Capacity" ? "page" : undefined}
          onClick={() => setTab("Capacity")}
        >
          Capacity
        </button>
        <Link to="/open-positions">Hiring</Link>
        <span className="scene-tabs-context">8 members · Europe & Asia</span>
      </div>
      <KpiTileGroup className="cp-section">
        <KpiTile
          label="Members"
          value={String(team.length)}
          icon={<IconUsers />}
          tone="blue"
          delta="+2"
          sentiment="positive"
          note="joined this quarter"
        />
        <KpiTile
          label="Team utilisation"
          value={`${Math.round((allocated / capacity) * 100)}%`}
          icon={<IconGauge />}
          tone="teal"
          change={0.06}
          note={`${allocated} of ${capacity} hours booked`}
        />
        <KpiTile
          label="Over capacity"
          value={String(over.length)}
          icon={<IconAlertTriangle />}
          tone="rose"
          delta={over.map((m) => m.name.split(" ")[0]).join(", ")}
          sentiment="negative"
          note="needs a lighter week"
        />
        <KpiTile
          label="Pending invites"
          value={String(invites.length)}
          icon={<IconUserPlus />}
          tone="violet"
          delta="1 editor"
          sentiment="neutral"
          note="and 1 client viewer"
        />
      </KpiTileGroup>
      <div className="scene-toolbar">
        <FilterTabs
          items={["All members", "Editor", "Member", "Viewer"]}
          value={role}
          onChange={setRole}
        />
        <SearchField
          ref={searchRef}
          value={query}
          onChange={setQuery}
          placeholder="Search people or disciplines…"
        />
      </div>
      {tab === "Directory" ? (
        <>
          <SceneCard className="scene-table-card cp-section">
            <div
              className="scene-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Team directory"
            >
              <table className="scene-table cp-table cp-people-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Discipline</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>This week</th>
                    <th>
                      <span className="sr-only">Open profile</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((person) => {
                    const allocation = workload.find(
                      (member) => member.id === person.id,
                    )!;
                    const p = presence[person.id];
                    return (
                      <tr key={person.id}>
                        <td>
                          <Link
                            to={`/profile?member=${person.id}`}
                            className="cp-member"
                          >
                            <span
                              className="cp-avatar-presence"
                              data-state={p.state.toLowerCase()}
                            >
                              <Avatar name={person.name} size={34} />
                            </span>
                            <span>
                              <strong>{person.name}</strong>
                              <small>{person.email}</small>
                            </span>
                          </Link>
                        </td>
                        <td>
                          <RoleBadge role={person.role} />
                        </td>
                        <td>{person.discipline}</td>
                        <td>
                          {person.location}
                          <small>{p.local} local time</small>
                        </td>
                        <td>
                          <Presence state={p.state} />
                          <small>
                            {p.state === "Active" ? "Online now" : `Seen ${p.seen}`}
                          </small>
                        </td>
                        <td>
                          <Load
                            allocated={allocation.allocated}
                            capacity={allocation.capacity}
                          />
                        </td>
                        <td className="cp-row-end">
                          <Link
                            to={`/profile?member=${person.id}`}
                            className="cp-icon-button"
                            aria-label={`Open ${person.name}`}
                          >
                            <IconChevronRight size={16} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!shown.length && (
                <div className="cp-empty">
                  <span className="cp-icon-tile is-quiet is-lg">
                    <IconUsers />
                  </span>
                  <h3>No members found</h3>
                  <p>Try a name, discipline, or city.</p>
                  <Action
                    onClick={() => {
                      setQuery("");
                      setRole("All members");
                      searchRef.current?.focus();
                    }}
                  >
                    Clear search
                  </Action>
                </div>
              )}
            </div>
            <div className="scene-table-summary">
              <span>
                {shown.length} of {team.length} members
              </span>
              <Link to="/settings">Manage access</Link>
            </div>
          </SceneCard>
          <div className="cp-split is-even">
            <SceneCard
              title="Pending invitations"
              description="Invites expire after 14 days"
            >
              <ul className="cp-rows">
                {invites.map((invite) => (
                  <li key={invite.email}>
                    <span className="cp-icon-tile is-quiet" aria-hidden="true">
                      <IconMail />
                    </span>
                    <span>
                      <strong>{invite.email}</strong>
                      <small>
                        {invite.role} · sent {invite.sent}
                      </small>
                    </span>
                    <Action
                      onClick={() =>
                        setResent((current) => [...current, invite.email])
                      }
                      disabled={resent.includes(invite.email)}
                    >
                      {resent.includes(invite.email) ? (
                        <>
                          <IconCheck size={15} />
                          Resent
                        </>
                      ) : (
                        <>
                          <IconSend size={15} />
                          Resend
                        </>
                      )}
                    </Action>
                  </li>
                ))}
              </ul>
              {resent.length > 0 && (
                <p className="cp-footnote" role="status">
                  Demo only; no email was sent.
                </p>
              )}
            </SceneCard>
            <SceneCard
              title="Access by role"
              description="Who can create, edit and review work"
              action={<Link to="/settings">Permissions</Link>}
            >
              <DistributionBar
                showValues
                valueFormatter={(value) => `${value}`}
                segments={[
                  { name: "Owner", value: roleCount("Workspace owner"), color: "var(--color-chart-4)" },
                  { name: "Editor", value: roleCount("Editor"), color: "var(--color-chart-1)" },
                  { name: "Member", value: roleCount("Member"), color: "var(--color-chart-2)" },
                  { name: "Viewer", value: roleCount("Viewer"), color: "color-mix(in oklab, var(--color-muted-foreground) 45%, transparent)" },
                ]}
              />
            </SceneCard>
          </div>
        </>
      ) : (
        <div className="scene-team-capacity">
          <TeamWorkload
            title="Team allocation"
            period="September 21–25"
            members={workload.filter((member) =>
              shown.some((person) => person.id === member.id),
            )}
          />
          <SceneCard title="Capacity planning">
            <Pill>1 over capacity</Pill>
            <h3>Make room before adding work</h3>
            <p>
              Leo is allocated 44 of 40 hours. Review the portal handover and
              move a review to a teammate with available time.
            </p>
            <Go to="/sortable">Weekly priorities</Go>
          </SceneCard>
        </div>
      )}
    </Scene>
  );
}

const skills: Record<string, string[]> = {
  "Product design": ["Interaction design", "Design systems", "Workshops", "Prototyping"],
  Engineering: ["React", "Accessibility", "Performance", "Design tokens"],
  Research: ["Interviews", "Journey mapping", "Usability testing", "Synthesis"],
  "Customer success": ["Client partnerships", "Scoping", "Onboarding"],
  "Brand design": ["Identity", "Typography", "Art direction", "Print"],
  Operations: ["Planning", "Resourcing", "Invoicing", "Studio tools"],
  Finance: ["Budgets", "Forecasting", "Invoicing"],
  "Content strategy": ["Editorial systems", "Voice & tone", "Information architecture"],
};

type Kind = "upload" | "deploy" | "research" | "calendar" | "comment" | "invoice" | "progress" | "join";
const kindIcon: Record<Kind, ReactNode> = {
  upload: <IconCloudUpload />,
  deploy: <IconRocket />,
  research: <IconFlask />,
  calendar: <IconCalendarEvent />,
  comment: <IconMessageCircle />,
  invoice: <IconFileInvoice />,
  progress: <IconCheck />,
  join: <IconUserCheck />,
};
const kindColor: Record<Kind, string> = {
  upload: "var(--color-chart-1)",
  deploy: "var(--color-chart-2)",
  research: "var(--color-chart-4)",
  calendar: "var(--color-chart-3)",
  comment: "var(--color-chart-5)",
  invoice: "var(--color-chart-3)",
  progress: "var(--color-success)",
  join: "var(--color-muted-foreground)",
};
const updateKinds: Kind[] = ["upload", "deploy", "upload", "research", "calendar"];

type FeedEvent = {
  id: string;
  person: Member;
  action: string;
  target?: string;
  time: string;
  day: "Today" | "Yesterday" | "Earlier";
  kind: Kind;
  context?: string;
  change?: [string, string, string];
};

const workspaceEvents: FeedEvent[] = (
  [
  ...updates.map((update, index): FeedEvent => ({
    id: update.id,
    person: update.person,
    action: update.title.replace(/^[A-Z]/, (letter) => letter.toLowerCase()),
    target: update.project,
    time: update.time,
    day: (update.time === "Yesterday" ? "Yesterday" : "Today") as FeedEvent["day"],
    kind: updateKinds[index],
    context: update.detail,
    change:
      index === 1
        ? (["Environment", "Preview", "Staging"] as [string, string, string])
        : undefined,
  })),
  {
    id: "e6",
    person: team[3],
    action: "commented on the launch scope",
    target: "Community hub",
    time: "3 hours ago",
    day: "Today",
    kind: "comment",
    context: "“Can we move the member preview before the press date?”",
  },
  {
    id: "e7",
    person: team[6],
    action: "marked INV-26-186 as paid",
    target: "Ceramics studio",
    time: "Yesterday",
    day: "Yesterday",
    kind: "invoice",
    change: ["Status", "Pending", "Paid"],
  },
  {
    id: "e8",
    person: team[7],
    action: "completed the editorial system",
    target: "Independent press",
    time: "Yesterday",
    day: "Yesterday",
    kind: "progress",
    context: "Style guide and recorded tour handed over to the press team.",
  },
 ] as FeedEvent[]
).sort(
  (a, b) =>
    ["Today", "Yesterday", "Earlier"].indexOf(a.day) -
    ["Today", "Yesterday", "Earlier"].indexOf(b.day),
);

function Feed({ events }: { events: FeedEvent[] }) {
  const days = [...new Set(events.map((event) => event.day))];
  return (
    <div className="cp-feed">
      {days.map((day) => (
        <section key={day} aria-label={day}>
          <h3 className="cp-feed-day">{day}</h3>
          <ol>
            {events
              .filter((event) => event.day === day)
              .map((event) => (
                <li key={event.id}>
                  <span
                    className="cp-feed-marker"
                    style={{ "--cp-kind": kindColor[event.kind] } as CSSProperties}
                    aria-hidden="true"
                  >
                    {kindIcon[event.kind]}
                  </span>
                  <div className="cp-feed-body">
                    <p>
                      <Avatar name={event.person.name} size={20} />
                      <Link to={`/profile?member=${event.person.id}`}>
                        {event.person.name}
                      </Link>{" "}
                      {event.action}
                      {event.target && (
                        <span className="cp-pill-soft">{event.target}</span>
                      )}
                    </p>
                    {event.context && <small>{event.context}</small>}
                    {event.change && (
                      <span className="cp-change">
                        {event.change[0]}
                        <s>{event.change[1]}</s>
                        <IconChevronRight size={12} aria-hidden="true" />
                        <b>{event.change[2]}</b>
                      </span>
                    )}
                  </div>
                  <time>{event.time}</time>
                </li>
              ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export function Profile() {
  const [params] = useSearchParams();
  const person =
    team.find((member) => member.id === params.get("member")) ?? team[0];
  const { projects } = useWorkData();
  const [following, setFollowing] = useState<string[]>([]);
  const ownProjects = projects.filter(
    (project) => project.owner === person.name,
  );
  const allocation = workload.find((member) => member.id === person.id)!;
  const p = presence[person.id];
  const first = person.name.split(" ")[0];
  const index = team.findIndex((member) => member.id === person.id);
  const events: FeedEvent[] = [
    ...workspaceEvents.filter((event) => event.person.id === person.id),
    ...ownProjects.map((project) => ({
      id: `progress-${project.id}`,
      person,
      action: `updated progress to ${project.progress}%`,
      target: project.name,
      time: "Yesterday",
      day: "Yesterday" as const,
      kind: "progress" as Kind,
    })),
    {
      id: "review",
      person,
      action: "left feedback on the wayfinding concepts",
      target: "Culture venue",
      time: "Sep 17",
      day: "Earlier" as const,
      kind: "comment" as Kind,
    },
    {
      id: "join",
      person,
      action: "joined Acme Studio",
      time: `Mar ${2021 + (index % 4)}`,
      day: "Earlier" as const,
      kind: "join" as Kind,
    },
  ];
  const collaborators = team.filter((member) => member.id !== person.id).slice(0, 3);
  return (
    <Scene
      id="profile"
      eyebrow="Member profile"
      title={person.name}
      description={`${person.discipline} · ${person.location}`}
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Profile</span>
        <Link to="/users">Team directory</Link>
        <Link to="/activity">Activity</Link>
        <span className="scene-tabs-context">
          {team.length} members
        </span>
      </div>
      <section className="cp-hero cp-section" aria-labelledby="profile-name">
        <div
          className="cp-hero-cover"
          style={{ "--cp-cover": person.color } as CSSProperties}
          aria-hidden="true"
        />
        <div className="cp-hero-main">
          <span
            className="cp-avatar-presence is-xl"
            data-state={p.state.toLowerCase()}
          >
            <Avatar name={person.name} size={88} />
          </span>
          <div className="cp-hero-id">
            <span>
              {/* The page heading carries the name for assistive tech; the banner shows it. */}
              <strong id="profile-name" className="cp-hero-name">
                {person.name}
              </strong>
              <RoleBadge role={person.role} />
            </span>
            <p>
              <span>
                <IconBriefcase size={14} aria-hidden="true" />
                {person.discipline}
              </span>
              <span>
                <IconMapPin size={14} aria-hidden="true" />
                {person.location}
              </span>
              <span>
                <IconClock size={14} aria-hidden="true" />
                {p.local} local time
              </span>
            </p>
          </div>
          <div className="cp-hero-actions">
            <Link to="/chat" className="scene-button">
              <IconMessageCircle size={16} />
              Message
            </Link>
            <Action
              primary={!following.includes(person.id)}
              onClick={() =>
                setFollowing((current) =>
                  current.includes(person.id)
                    ? current.filter((id) => id !== person.id)
                    : [...current, person.id],
                )
              }
            >
              {following.includes(person.id) ? (
                <>
                  <IconCheck size={16} />
                  Following
                </>
              ) : (
                "Follow updates"
              )}
            </Action>
          </div>
        </div>
        <dl className="cp-hero-stats">
          <div>
            <dt>Projects owned</dt>
            <dd>{ownProjects.length}</dd>
          </div>
          <div>
            <dt>Booked this week</dt>
            <dd>
              {allocation.allocated}
              <small>/ {allocation.capacity}h</small>
            </dd>
          </div>
          <div>
            <dt>Reviews this month</dt>
            <dd>{[14, 9, 11, 6, 12, 5, 3, 8][index]}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <Presence state={p.state} />
            </dd>
          </div>
        </dl>
      </section>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Current projects"
            description={`${ownProjects.length} directly owned engagements`}
            className="scene-table-card"
          >
            <div
              className="scene-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Member projects"
            >
              {ownProjects.length ? (
                <table className="scene-table cp-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Delivery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ownProjects.map((project) => (
                      <tr key={project.id}>
                        <td>
                          <Link
                            to={`/datagrid?project=${project.id}`}
                            className="cp-cell-link"
                          >
                            <img
                              className="cp-thumb"
                              src={project.image}
                              alt=""
                            />
                            <span>
                              <strong>{project.name}</strong>
                              <small>{project.client}</small>
                            </span>
                          </Link>
                        </td>
                        <td>
                          <Pill>{project.status}</Pill>
                        </td>
                        <td>
                          <span className="cp-progress">
                            <Progress value={project.progress} />
                            <span>{project.progress}%</span>
                          </span>
                        </td>
                        <td className="cp-muted">{project.due}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="cp-empty">
                  <span className="cp-icon-tile is-quiet is-lg">
                    <IconBriefcase />
                  </span>
                  <h3>No directly owned engagements</h3>
                  <p>{first} supports the studio across projects.</p>
                </div>
              )}
            </div>
          </SceneCard>
          <SceneCard
            title="Recent activity"
            description={`What ${first} has shipped and discussed`}
          >
            <Feed events={events} />
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="About">
            <p className="cp-bio">
              {first} works on {person.discipline.toLowerCase()} at Acme Studio,
              helping clients turn early ideas into work they can ship.
            </p>
            <DetailList
              items={[
                { id: "email", label: "Email", value: person.email },
                { id: "location", label: "Location", value: person.location },
                {
                  id: "hours",
                  label: "Working hours",
                  value: "09:00–17:00 local",
                },
                { id: "role", label: "Access", value: person.role },
              ]}
            />
            <div className="cp-chips" aria-label="Skills">
              {(skills[person.discipline] ?? []).map((skill) => (
                <span key={skill} className="cp-pill-soft">
                  {skill}
                </span>
              ))}
            </div>
          </SceneCard>
          <SceneCard title="Works closely with">
            <ul className="cp-rows is-compact">
              {collaborators.map((member) => (
                <li key={member.id}>
                  <Link to={`/profile?member=${member.id}`} className="cp-member">
                    <span
                      className="cp-avatar-presence"
                      data-state={presence[member.id].state.toLowerCase()}
                    >
                      <Avatar name={member.name} size={32} />
                    </span>
                    <span>
                      <strong>{member.name}</strong>
                      <small>{member.discipline}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </SceneCard>
          <TeamWorkload
            title="This week"
            period="Sep 21–25"
            members={[allocation]}
          />
        </aside>
      </div>
    </Scene>
  );
}

export function Activity() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Everyone");
  const events = workspaceEvents.filter(
    (event) =>
      (filter === "Everyone" || event.person.id === team[0].id) &&
      `${event.person.name} ${event.action} ${event.target ?? ""} ${event.context ?? ""}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const perPerson = team
    .map((member) => ({
      name: member.name,
      value: [18, 14, 11, 9, 12, 7, 4, 8][team.indexOf(member)],
      href: `#/profile?member=${member.id}`,
    }))
    .slice(0, 6);
  return (
    <Scene
      id="activity"
      title="Activity"
      description="A record of changes, decisions, and deliveries across the workspace."
      actions={<Go to="/settings">Notification settings</Go>}
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Workspace activity</span>
        <Link to="/logs">System events</Link>
        <span className="scene-tabs-context">Monday, September 21</span>
      </div>
      <KpiTileGroup className="cp-section">
        <KpiTile
          label="Updates today"
          value="24"
          icon={<IconRocket />}
          tone="blue"
          change={0.2}
          note="vs. last Monday"
        />
        <KpiTile
          label="Files delivered"
          value="38"
          icon={<IconCloudUpload />}
          tone="teal"
          delta="3 packages"
          sentiment="positive"
          note="this week"
        />
        <KpiTile
          label="Comments"
          value="41"
          icon={<IconMessageCircle />}
          tone="violet"
          change={-0.08}
          sentiment="neutral"
          note="across 6 projects"
        />
        <KpiTile
          label="Active now"
          value="4 of 8"
          icon={<IconUsers />}
          tone="amber"
          delta="2 away"
          sentiment="neutral"
          note="2 offline"
        />
      </KpiTileGroup>
      <div className="scene-toolbar">
        <FilterTabs
          items={["Everyone", "My activity"]}
          value={filter}
          onChange={setFilter}
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search activity…"
        />
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Timeline"
            description={`${events.length} updates in this view`}
          >
            {events.length ? (
              <Feed events={events} />
            ) : (
              <div className="cp-empty">
                <span className="cp-icon-tile is-quiet is-lg">
                  <IconHourglass />
                </span>
                <h3>No matching activity</h3>
                <p>Try another name, project or action.</p>
              </div>
            )}
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Most active" description="Updates this week">
            <BarList data={perPerson} valueFormatter={(v) => `${v}`} />
          </SceneCard>
          <SceneCard title="Next client review">
            <div className="cp-event">
              <span className="cp-date-tile">
                <small>Wed</small>23
              </span>
              <span>
                <strong>Visitor experience concepts</strong>
                <small>14:00 · Culture venue · 45 min</small>
              </span>
            </div>
            <p className="cp-bio">
              The concepts are ready. Add your feedback before Wednesday’s
              review.
            </p>
            <Go to="/creative-review">Open review</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const roles = [
  {
    title: "Senior product designer",
    team: "Design",
    owner: "Maya Okafor",
    posted: "Aug 28",
    stages: [6, 4, 3, 1],
    description:
      "Own the design direction on client projects, run useful critiques, and help the team turn research into clear interfaces.",
  },
  {
    title: "Creative developer",
    team: "Engineering",
    owner: "Leo Nakamura",
    posted: "Sep 4",
    stages: [4, 2, 2, 0],
    description:
      "Build accessible, responsive experiences and collaborate with designers on prototypes and production delivery.",
  },
  {
    title: "Client partner",
    team: "Client services",
    owner: "Samir Haddad",
    posted: "Sep 11",
    stages: [3, 1, 2, 0],
    description:
      "Guide client relationships from initial scope through handover. Keep decisions, budgets, and delivery expectations clear.",
  },
];
const interviews = [
  {
    day: "Tue",
    date: 22,
    time: "10:00",
    candidate: "Alex Moreau",
    role: "Senior product designer",
    stage: "Portfolio discussion",
    with: "Maya Okafor",
  },
  {
    day: "Wed",
    date: 23,
    time: "14:30",
    candidate: "Priya Raman",
    role: "Creative developer",
    stage: "Team conversation",
    with: "Leo Nakamura",
  },
  {
    day: "Thu",
    date: 24,
    time: "11:00",
    candidate: "Daniel Ortiz",
    role: "Client partner",
    stage: "Introduction",
    with: "Samir Haddad",
  },
  {
    day: "Fri",
    date: 25,
    time: "15:00",
    candidate: "Hana Sato",
    role: "Senior product designer",
    stage: "Team conversation",
    with: "June Park",
  },
];
const stageNames = ["Applied", "Screening", "Interview", "Offer"];
const stageColors = [
  "color-mix(in oklab, var(--color-chart-1) 35%, transparent)",
  "color-mix(in oklab, var(--color-chart-1) 60%, transparent)",
  "var(--color-chart-1)",
  "var(--color-success)",
];

function Pipeline({ stages }: { stages: number[] }) {
  const total = stages.reduce((sum, n) => sum + n, 0);
  return (
    <span
      className="cp-pipeline"
      role="img"
      aria-label={stages.map((n, i) => `${stageNames[i]} ${n}`).join(", ")}
    >
      {stages.map((n, i) =>
        n ? (
          <i
            key={i}
            style={{ flex: `${n / total} 1 0%`, background: stageColors[i] }}
          />
        ) : null,
      )}
    </span>
  );
}

export function Roles() {
  const [selected, setSelected] = useState("Senior product designer");
  const [department, setDepartment] = useState("All departments");
  const role = roles.find((item) => item.title === selected)!;
  const total = (stages: number[]) => stages.reduce((sum, n) => sum + n, 0);
  const all = roles.reduce((sum, r) => sum + total(r.stages), 0);
  const roleTotal = total(role.stages);
  return (
    <Scene
      id="open-positions"
      title="Open positions"
      description="Hiring pipeline · 3 open roles across the studio"
      actions={<Go to="/users">Team directory</Go>}
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Open roles</span>
        <Link to="/users">Team directory</Link>
        <span className="scene-tabs-context">
          {roles.length} roles · {all} candidates
        </span>
      </div>
      <KpiTileGroup className="cp-section">
        <KpiTile
          label="Open roles"
          value={String(roles.length)}
          icon={<IconBriefcase />}
          tone="blue"
          delta="+1"
          sentiment="positive"
          note="opened this month"
        />
        <KpiTile
          label="Candidates"
          value={String(all)}
          icon={<IconUsers />}
          tone="violet"
          change={0.27}
          note="vs. August"
        />
        <KpiTile
          label="In interviews"
          value={String(roles.reduce((sum, r) => sum + r.stages[2], 0))}
          icon={<IconMessageCircle />}
          tone="teal"
          delta="4 this week"
          sentiment="neutral"
          note="scheduled"
        />
        <KpiTile
          label="Avg. time to hire"
          value="24 days"
          icon={<IconHourglass />}
          tone="amber"
          change={-0.11}
          invert
          note="faster than Q2"
        />
      </KpiTileGroup>
      <div className="scene-toolbar">
        <FilterTabs
          items={[
            "All departments",
            "Design",
            "Engineering",
            "Client services",
          ]}
          value={department}
          onChange={setDepartment}
        />
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Hiring overview"
            description="Select a role to see its pipeline"
            className="scene-table-card"
            action={
              <span className="cp-legend" aria-hidden="true">
                {stageNames.map((name, i) => (
                  <span key={name}>
                    <i style={{ background: stageColors[i] }} />
                    {name}
                  </span>
                ))}
              </span>
            }
          >
            <div
              className="scene-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Open roles"
            >
              <table className="scene-table cp-table cp-roles-table">
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Hiring manager</th>
                    <th>Pipeline</th>
                    <th className="scene-number">Candidates</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {roles
                    .filter(
                      (item) =>
                        department === "All departments" ||
                        item.team === department,
                    )
                    .map((item) => (
                      <tr
                        key={item.title}
                        data-selected={selected === item.title || undefined}
                      >
                        <td>
                          <button
                            type="button"
                            className="cp-role-button"
                            aria-pressed={selected === item.title}
                            onClick={() => setSelected(item.title)}
                          >
                            <strong>{item.title}</strong>
                            <small>
                              {item.team} · posted {item.posted}
                            </small>
                          </button>
                        </td>
                        <td>
                          <span className="cp-member">
                            <Avatar name={item.owner} size={24} />
                            <span>{item.owner}</span>
                          </span>
                        </td>
                        <td>
                          <Pipeline stages={item.stages} />
                        </td>
                        <td className="scene-number">
                          <strong>{total(item.stages)}</strong>
                        </td>
                        <td>
                          <Pill>Active</Pill>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </SceneCard>
          <SceneCard
            title="Interviews this week"
            description={`${interviews.length} scheduled · September 22–25`}
          >
            <ul className="cp-interviews">
              {interviews.map((item) => (
                <li key={item.candidate}>
                  <span className="cp-date-tile">
                    <small>{item.day}</small>
                    {item.date}
                  </span>
                  <span className="cp-interview-text">
                    <strong>{item.candidate}</strong>
                    <small>
                      {item.role} · {item.stage}
                    </small>
                  </span>
                  <span className="cp-interview-time">{item.time}</span>
                  <span className="cp-interview-with">
                    <Avatar name={item.with} size={24} />
                    <span>{item.with}</span>
                  </span>
                </li>
              ))}
            </ul>
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title={role.title} description={`${role.team} · Full time`}>
            <Person name={role.owner} subtitle="Hiring manager" />
            <p className="cp-bio">{role.description}</p>
            <ul className="cp-funnel" aria-label="Pipeline by stage">
              {role.stages.map((n, i) => (
                <li key={stageNames[i]}>
                  <span>{stageNames[i]}</span>
                  <span className="cp-funnel-bar">
                    <i
                      style={{
                        width: `${Math.max(4, (n / roleTotal) * 100)}%`,
                        background: stageColors[i],
                      }}
                    />
                  </span>
                  <b>{n}</b>
                </li>
              ))}
            </ul>
            <DetailList
              items={[
                { id: "location", label: "Location", value: "Remote · Europe" },
                { id: "type", label: "Employment", value: "Full time" },
                { id: "posted", label: "Posted", value: role.posted },
              ]}
            />
            <p className="cp-footnote">
              Fictional recruiting records. No applications are collected.
            </p>
          </SceneCard>
          <SceneCard title="Interview process">
            <ol className="cp-process">
              {[
                ["Introduction", "30 min with the hiring manager"],
                ["Portfolio discussion", "60 min, two designers"],
                ["Team conversation", "45 min with future peers"],
                ["References & offer", "Within 5 working days"],
              ].map(([step, detail], i) => (
                <li key={step}>
                  <span aria-hidden="true">{i + 1}</span>
                  <div>
                    <strong>{step}</strong>
                    <small>{detail}</small>
                  </div>
                </li>
              ))}
            </ol>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
