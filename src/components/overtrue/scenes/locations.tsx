import { useCopyText } from "@/registry/overtrue/use-copy";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import {
  IconBike,
  IconBuilding,
  IconCar,
  IconClock,
  IconAlertCircle,
  IconCopy,
  IconCheck,
  IconMapPin,
  IconTrain,
  IconUsers,
  IconWorld,
} from "@tabler/icons-react";
import { GeoMap, type GeoMapPoint } from "@/registry/overtrue/geo-map";
import { DetailList } from "@/registry/overtrue/detail-list";
import { TeamWorkload } from "@/registry/overtrue/team-workload";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { WorkspaceTileMap } from "../workspace/map";
import { workload } from "@/data/workspace/operations";
import { Scene, SceneCard, Go, Person, Pill, Avatar } from "./shared";

const locations = [
  {
    id: "london",
    label: "London",
    lat: 51.507,
    lng: -0.128,
    value: 3,
    description: "Design & research",
    zone: "Europe/London",
    lead: "Maya Okafor",
  },
  {
    id: "berlin",
    label: "Berlin",
    lat: 52.52,
    lng: 13.405,
    value: 2,
    description: "Client operations",
    zone: "Europe/Berlin",
    lead: "Alina Petrova",
  },
  {
    id: "tokyo",
    label: "Tokyo",
    lat: 35.676,
    lng: 139.65,
    value: 1,
    description: "Engineering",
    zone: "Asia/Tokyo",
    lead: "Leo Nakamura",
  },
  {
    id: "lisbon",
    label: "Lisbon",
    lat: 38.722,
    lng: -9.139,
    value: 2,
    description: "Content & brand",
    zone: "Europe/Lisbon",
    lead: "Nora Jensen",
  },
] satisfies (GeoMapPoint & { zone: string; lead: string })[];

const reference = new Date("2026-09-21T10:00:00Z");
const localTime = (zone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(reference);
const localHour = (zone: string) =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "numeric",
      hourCycle: "h23",
    }).format(reference),
  );

export function Locations({ id = "maps" }: { id?: string }) {
  const [selected, setSelected] = useState<string | null>("london");
  const [view, setView] = useState("Team locations");
  const office = locations.find((location) => location.id === selected);
  const network = id === "maps-vector";
  const teammates = locations.reduce((sum, l) => sum + l.value, 0);
  return (
    <Scene
      id={id}
      eyebrow="Team operations"
      title={network ? "Regional coverage" : "Team locations"}
      description={
        network
          ? "Where the studio works with clients and delivers projects."
          : "Find your teammates and the local context for planning a meeting."
      }
      meta={
        <>
          <span>
            <IconUsers size={15} />
            {teammates} teammates
          </span>
          <span>
            <IconWorld size={15} />
            {locations.length} locations
          </span>
          <span>
            <IconClock size={15} />
            Times for Mon, Sep 21 · 10:00 UTC
          </span>
        </>
      }
      actions={<Go to="/fullcalendar">Plan a meeting</Go>}
    >
      <nav className="scene-page-tabs">
        <NavLink end to="/maps">
          Team map
        </NavLink>
        <NavLink end to="/maps-vector">
          Regional coverage
        </NavLink>
        <NavLink end to="/map-fullsize">
          Berlin studio
        </NavLink>
      </nav>
      <KpiTileGroup className="cl-kpis">
        <KpiTile
          label="Locations"
          value={String(locations.length)}
          icon={<IconBuilding stroke={2} />}
          tone="blue"
          delta="+1"
          sentiment="positive"
          note="Lisbon opened in June"
        />
        <KpiTile
          label="Teammates"
          value={String(teammates)}
          icon={<IconUsers stroke={2} />}
          tone="violet"
          delta="3 in London"
          sentiment="neutral"
          note="Largest hub"
        />
        <KpiTile
          label="Time zones"
          value="3"
          icon={<IconWorld stroke={2} />}
          tone="teal"
          delta="UTC+0 to +9"
          sentiment="neutral"
        />
        <KpiTile
          label={network ? "Active client regions" : "Shared working hours"}
          value={network ? "5" : "1h"}
          icon={<IconClock stroke={2} />}
          tone="amber"
          delta={network ? "+2" : "09:00 London"}
          sentiment={network ? "positive" : "neutral"}
          note={network ? "since Q2" : "All four offices"}
        />
      </KpiTileGroup>
      <div className="cl-split">
        <div className="cl-stack">
          <GeoMap
            title={network ? "Studio network" : "Distributed studio"}
            description={
              network
                ? "Project collaboration between our four working locations."
                : "Select a location to see its local time and team lead."
            }
            points={locations}
            arcs={
              network
                ? locations.slice(1).map((location) => ({
                    id: location.id,
                    from: "london",
                    to: location.id,
                  }))
                : undefined
            }
            selectedId={selected}
            onSelectedChange={setSelected}
            valueLabel="Team members"
            summary={`${teammates} teammates across ${locations.length} locations`}
          />
          <section className="scene-card cl-list-card">
            <header className="cl-list-head">
              <div>
                <h2>{network ? "Delivery coverage" : "Location directory"}</h2>
                <p>Select a row to focus it on the map.</p>
              </div>
            </header>
            <div
              className="cl-table-scroll"
              tabIndex={0}
              role="region"
              aria-label="Location directory"
            >
              <table className="cl-table">
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Lead</th>
                    <th>Focus</th>
                    <th className="is-num">Members</th>
                    <th className="is-num">Local time</th>
                  </tr>
                </thead>
                <tbody>
                  {locations.map((location) => {
                    const hour = localHour(location.zone);
                    const working = hour >= 9 && hour < 18;
                    return (
                      <tr
                        key={location.id}
                        data-selected={selected === location.id || undefined}
                      >
                        <td>
                          <button
                            type="button"
                            className="cl-row-button"
                            aria-pressed={selected === location.id}
                            onClick={() => setSelected(location.id)}
                          >
                            <span className="cl-icon-tile is-soft">
                              <IconMapPin size={14} />
                            </span>
                            <span>
                              <strong>{location.label}</strong>
                              <small>{location.zone}</small>
                            </span>
                          </button>
                        </td>
                        <td>
                          <span className="cl-inline-person">
                            <Avatar name={location.lead} size={22} />
                            {location.lead}
                          </span>
                        </td>
                        <td className="cl-muted-cell">{location.description}</td>
                        <td className="is-num">{location.value}</td>
                        <td className="is-num">
                          <span className="cl-time" data-working={working || undefined}>
                            <i aria-hidden="true" />
                            {localTime(location.zone)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <aside className="cl-stack">
          <SceneCard
            title={office?.label ?? "Select a location"}
            description={office?.description}
          >
            {office ? (
              <div className="cl-stack is-tight">
                <div className="cl-clock">
                  <strong>{localTime(office.zone)}</strong>
                  <span>
                    {localHour(office.zone) >= 9 && localHour(office.zone) < 18
                      ? "Within working hours"
                      : "Outside working hours"}
                  </span>
                </div>
                <Person name={office.lead} subtitle="Local contact" />
                <DetailList
                  divided
                  items={[
                    { id: "zone", label: "Time zone", value: office.zone },
                    {
                      id: "team",
                      label: "Team members",
                      value: String(office.value),
                    },
                    { id: "hours", label: "Office hours", value: "09:00–18:00" },
                  ]}
                />
                {office.id === "berlin" && (
                  <Go to="/map-fullsize">Studio directions</Go>
                )}
              </div>
            ) : (
              <p className="cl-muted">
                Choose a marker or directory entry to see the location details.
              </p>
            )}
          </SceneCard>
          <SceneCard title="Planning context">
            <div className="cl-stack is-tight">
              <div className="cl-segmented" role="group" aria-label="Planning view">
                {["Team locations", "Capacity"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={view === item}
                    onClick={() => setView(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              {view === "Capacity" ? (
                <TeamWorkload members={workload.slice(0, 3)} />
              ) : (
                <p className="cl-muted">
                  Keep reviews within each contributor’s working hours. Confirm
                  the proposed time with the project team before sending an
                  invitation.
                </p>
              )}
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const visits = [
  ["Tue", "22", "Culture venue workshop", "10:00 · 4 guests"],
  ["Thu", "24", "Identity handover", "14:00 · 2 guests"],
  ["Fri", "25", "Portfolio review", "16:30 · 3 guests"],
];

export function StudioDirections() {
  const [style, setStyle] = useState("Street");
  const address = "Acme Studio, Torstraße 109, 10119 Berlin";
  const { copy, ok: copied } = useCopyText(address);
  const copyLabel = copied === undefined ? "Copy address" : copied ? "Address copied" : "Copy failed";
  return (
    <Scene
      id="map-fullsize"
      eyebrow="Team operations"
      title="Berlin studio"
      description="Meeting and visitor information for the Mitte studio."
      badge={<Pill>Open today</Pill>}
      meta={
        <>
          <span>
            <IconMapPin size={15} />
            Berlin Mitte
          </span>
          <span>
            <IconClock size={15} />
            09:00–18:00 CEST
          </span>
          <span>
            <IconUsers size={15} />6 seats
          </span>
        </>
      }
      actions={<Go to="/maps">All locations</Go>}
    >
      <div className="cl-split">
        <section className="scene-card cl-map-card">
          <header className="cl-list-head">
            <div>
              <h2>Studio location</h2>
              <p>Central Berlin · Illustrative meeting point</p>
            </div>
            <div className="cl-segmented" role="group" aria-label="Map style">
              {["Street", "Light"].map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={style === item}
                  onClick={() => setStyle(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </header>
          <div className="cl-map">
            <WorkspaceTileMap
              id={style === "Light" ? "map-light-markers" : "map-street-markers"}
            />
            <div className="cl-map-address">
              <span className="cl-icon-tile">
                <IconBuilding size={16} />
              </span>
              <span>
                <strong>Acme Studio Berlin</strong>
                <small>Torstraße 109, 10119 Berlin</small>
              </span>
              <button
                type="button"
                className="cl-icon-button"
                aria-label={copyLabel}
                title={copyLabel}
                aria-live="polite"
                onClick={copy}
              >
                {copied ? <IconCheck size={15} /> : copied === false ? <IconAlertCircle size={15} /> : <IconCopy size={15} />}
              </button>
            </div>
          </div>
        </section>
        <aside className="cl-stack">
          <SceneCard title="Visitor information">
            <div className="cl-stack is-tight">
              <Person name="Alina Petrova" subtitle="Studio contact" />
              <DetailList
                divided
                items={[
                  {
                    id: "hours",
                    label: "Office hours",
                    value: "09:00–18:00 CET/CEST",
                  },
                  {
                    id: "meeting",
                    label: "Meeting space",
                    value: "6 seats · Video call setup",
                  },
                  { id: "access", label: "Access", value: "By appointment" },
                ]}
              />
              <Go to="/fullcalendar">Schedule a visit</Go>
            </div>
          </SceneCard>
          <SceneCard title="Getting here">
            <ul className="cl-route">
              <li>
                <span className="cl-icon-tile" data-tone="blue">
                  <IconTrain size={15} />
                </span>
                <span>
                  <strong>U8 Rosenthaler Platz</strong>
                  <small>4 min walk</small>
                </span>
              </li>
              <li>
                <span className="cl-icon-tile" data-tone="amber">
                  <IconTrain size={15} />
                </span>
                <span>
                  <strong>Tram M1 · M8</strong>
                  <small>2 min walk</small>
                </span>
              </li>
              <li>
                <span className="cl-icon-tile" data-tone="lime">
                  <IconBike size={15} />
                </span>
                <span>
                  <strong>Bike parking</strong>
                  <small>Courtyard, left of entrance</small>
                </span>
              </li>
              <li>
                <span className="cl-icon-tile" data-tone="ink">
                  <IconCar size={15} />
                </span>
                <span>
                  <strong>Parking garage</strong>
                  <small>Weinmeisterstraße · 6 min</small>
                </span>
              </li>
            </ul>
          </SceneCard>
          <SceneCard title="Visits this week">
            <div className="cl-agenda is-static">
              {visits.map(([day, date, title, detail]) => (
                <div key={title}>
                  <span className="cl-date-tile" aria-hidden="true">
                    <small>{day}</small>
                    {date}
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <small>{detail}</small>
                  </span>
                </div>
              ))}
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
