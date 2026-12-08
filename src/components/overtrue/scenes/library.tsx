import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DetailList } from "@/registry/overtrue/detail-list";
import { FileBrowser } from "@/registry/overtrue/file-browser";
import {
  IconArrowsMaximize,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconDownload,
  IconEye,
  IconEyeOff,
  IconLayoutGrid,
  IconList,
  IconMapPin,
  IconMessageCircle,
  IconMinus,
  IconPhoto,
  IconPlus,
  IconX,
} from "@tabler/icons-react";
import { projects } from "@/data/workspace/studio";
import {
  Scene,
  SceneCard,
  SearchField,
  FilterTabs,
  Action,
  Pill,
  Person,
  Go,
  Avatar,
  Progress,
} from "./shared";

const dims = ["2400 × 1600", "3000 × 2000", "1920 × 1280", "2400 × 3000", "4000 × 2667", "2048 × 2048"];
const sizes = ["2.4 MB", "1.8 MB", "3.1 MB", "960 KB", "4.2 MB", "1.2 MB", "2.7 MB"];
const owners = ["Maya Okafor", "June Park", "Leo Nakamura", "Ines Duarte", "Nora Jensen", "Samir Haddad"];
const assets = [
  ...projects.map((p, i) => ({
    title: p.client,
    category: i % 2 ? "Identity" : "Photography",
    image: p.image,
  })),
  ...Array.from({ length: 6 }, (_, i) => ({
    title: [
      "Studio stationery",
      "Seasonal publication",
      "Visitor guide",
      "Member toolkit",
      "Launch directions",
      "Research notes",
    ][i],
    category: "Design",
    image: `/assets/overtrue/project-${String(i + 7).padStart(2, "0")}.webp`,
  })),
].map((asset, i) => ({
  ...asset,
  format: asset.image.split(".").pop()!.toUpperCase(),
  dims: dims[i % dims.length],
  size: sizes[i % sizes.length],
  owner: owners[i % owners.length],
  approved: i % 4 !== 2,
}));
type Asset = (typeof assets)[number];

export function Library({
  id = "gallery",
  title = "Asset library",
  masonry = false,
}: {
  id?: string;
  title?: string;
  masonry?: boolean;
}) {
  const [view, setView] = useState("Grid");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previewTriggerRef = useRef<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All assets"),
    [selected, setSelected] = useState<Asset | null>(null);
  useEffect(() => {
    if (selected && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [selected]);
  const shown = assets.filter(
    (a) =>
      (filter === "All assets" || a.category === filter) &&
      a.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const movePreview = (direction: number) => {
    if (!selected || !shown.length) return;
    const index = shown.indexOf(selected);
    setSelected(shown[(index + direction + shown.length) % shown.length]);
  };
  const closePreview = () => {
    dialogRef.current?.close();
    setSelected(null);
    previewTriggerRef.current?.focus();
  };
  const toggle = (image: string) =>
    setSelectedIds((ids) =>
      ids.includes(image) ? ids.filter((x) => x !== image) : [...ids, image],
    );
  const layout =
    id === "photogrid" ? "photo" : masonry ? "masonry" : "grid";
  const descriptions: Record<string, string> = {
    gallery: "Find approved artwork, review visual directions, and download source assets.",
    lightbox: "Open any asset full screen, step through the set, and download the original.",
    photogrid: "Location and product photography from recent studio projects.",
    "cards-masonry": "Moodboards and visual directions gathered across the studio.",
  };
  return (
    <Scene
      id={id}
      eyebrow="Creative"
      title={title}
      description={descriptions[id] ?? descriptions.gallery}
      meta={
        <>
          <span>
            <IconPhoto size={15} />
            {assets.length} assets
          </span>
          <span>
            <IconCircleCheck size={15} />
            {assets.filter((a) => a.approved).length} approved
          </span>
          <span>Updated Sep 21, 2026</span>
        </>
      }
      actions={
        <Go to="/dropzone" primary>
          Upload files
        </Go>
      }
    >
      <div className="scene-page-tabs">
        <Link
          to="/gallery"
          aria-current={
            id === "gallery" || id === "lightbox" ? "page" : undefined
          }
        >
          All files
        </Link>
        <Link
          to="/photogrid"
          aria-current={id === "photogrid" ? "page" : undefined}
        >
          Photo collection
        </Link>
        <Link
          to="/cards-masonry"
          aria-current={id === "cards-masonry" ? "page" : undefined}
        >
          Moodboards
        </Link>
        <span className="scene-tabs-context">
          {assets.length} shared assets
        </span>
      </div>
      <div className="cl-toolbar">
        <FilterTabs
          items={["All assets", "Photography", "Identity", "Design"]}
          value={filter}
          onChange={setFilter}
        />
        <div className="cl-toolbar-end">
          <SearchField
            ref={searchRef}
            value={query}
            onChange={setQuery}
            placeholder="Search the library…"
          />
          <div className="cl-segmented" role="group" aria-label="Asset view">
            <button
              type="button"
              aria-pressed={view === "Grid"}
              onClick={() => setView("Grid")}
            >
              <IconLayoutGrid size={15} />
              Grid
            </button>
            <button
              type="button"
              aria-pressed={view === "List"}
              onClick={() => setView("List")}
            >
              <IconList size={15} />
              List
            </button>
          </div>
        </div>
      </div>
      <p className="cl-result-line" role="status">
        {shown.length} {shown.length === 1 ? "asset" : "assets"}
        {filter !== "All assets" && ` in ${filter}`}
        {query.trim() && ` matching “${query.trim()}”`}
        <span>Select assets to download them together.</span>
      </p>
      {!shown.length && (
        <div className="cl-empty scene-card">
          <span className="cl-icon-tile is-soft">
            <IconPhoto size={16} />
          </span>
          <h3>No assets found</h3>
          <p>Try another search or browse all categories.</p>
          <Action
            onClick={() => {
              setQuery("");
              setFilter("All assets");
              searchRef.current?.focus();
            }}
          >
            Clear filters
          </Action>
        </div>
      )}
      {view === "List" ? (
        <FileBrowser
          files={shown.map((asset) => ({
            id: asset.image,
            name: asset.title,
            kind: "image",
            preview: asset.image,
            downloadUrl: asset.image,
            owner: asset.category,
            size: asset.size,
            updated: "Sep 21, 2026",
          }))}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onOpen={(file) => {
            if (document.activeElement instanceof HTMLElement)
              previewTriggerRef.current = document.activeElement;
            setSelected(
              assets.find((asset) => asset.image === file.id) ?? null,
            );
          }}
        />
      ) : (
        <div className="cl-assets" data-layout={layout}>
          {shown.map((a, index) => {
            const checked = selectedIds.includes(a.image);
            return (
              <article
                key={a.title}
                className="cl-asset"
                data-selected={checked || undefined}
                data-tall={
                  layout === "masonry" && index % 3 === 1 ? "" : undefined
                }
              >
                <div className="cl-asset-media">
                  <img src={a.image} alt="" loading="lazy" />
                  <button
                    type="button"
                    className="cl-asset-open"
                    aria-label={`Preview ${a.title}`}
                    onClick={(event) => {
                      previewTriggerRef.current = event.currentTarget;
                      setSelected(a);
                    }}
                  />
                  <label className="cl-asset-check">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(a.image)}
                      aria-label={`Select ${a.title}`}
                    />
                    <IconCheck size={13} stroke={2.5} aria-hidden="true" />
                  </label>
                  <span className="cl-asset-format">{a.format}</span>
                  <div className="cl-asset-actions">
                    <span>
                      <IconArrowsMaximize size={14} aria-hidden="true" />
                      Preview
                    </span>
                    <a
                      href={a.image}
                      download
                      aria-label={`Download ${a.title}`}
                    >
                      <IconDownload size={15} />
                    </a>
                  </div>
                  {layout === "photo" && (
                    <div className="cl-asset-caption" aria-hidden="true">
                      <strong>{a.title}</strong>
                      <small>
                        {a.category} · {a.dims}
                      </small>
                    </div>
                  )}
                </div>
                {layout !== "photo" && (
                  <div className="cl-asset-meta">
                    <div className="cl-asset-title">
                      <strong>{a.title}</strong>
                      <Avatar name={a.owner} size={20} />
                    </div>
                    {layout === "masonry" && (
                      <p>
                        {a.category === "Photography"
                          ? "A study of spaces, surfaces, and the details that make a place feel welcoming."
                          : "A considered visual direction, from the first idea to a useful set of working assets."}
                      </p>
                    )}
                    <div className="cl-asset-chips">
                      <span className="cl-chip">{a.category}</span>
                      <span className="cl-chip">{a.dims}</span>
                      <span className="cl-chip">{a.size}</span>
                      {a.approved && (
                        <span className="cl-chip is-success">
                          <IconCheck size={11} stroke={2.5} />
                          Approved
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      {selectedIds.length > 0 && (
        <div className="cl-selection-bar" role="region" aria-label="Selection">
          <span className="cl-selection-count">{selectedIds.length}</span>
          <span>
            {selectedIds.length === 1 ? "asset" : "assets"} selected
          </span>
          <i aria-hidden="true" />
          <button
            type="button"
            onClick={() =>
              setSelectedIds(
                selectedIds.length === shown.length
                  ? []
                  : shown.map((a) => a.image),
              )
            }
          >
            {selectedIds.length === shown.length ? "Select none" : "Select all"}
          </button>
          <a href={selectedIds[0]} download>
            <IconDownload size={15} />
            Download
          </a>
          <button
            type="button"
            className="is-icon"
            aria-label="Clear selection"
            onClick={() => setSelectedIds([])}
          >
            <IconX size={15} />
          </button>
        </div>
      )}
      {selected && (
        <dialog
          ref={dialogRef}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              movePreview(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onCancel={(event) => {
            event.preventDefault();
            closePreview();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
          aria-label={selected.title}
          className="cl-lightbox"
        >
          <header>
            <div>
              <h2>{selected.title}</h2>
              <p>
                {selected.category} · {selected.dims} · {selected.size} ·{" "}
                {selected.format}
              </p>
            </div>
            <div className="cl-lightbox-tools">
              <a
                className="cl-icon-button"
                href={selected.image}
                download
                aria-label="Download asset"
              >
                <IconDownload size={16} />
              </a>
              <button
                type="button"
                className="cl-icon-button"
                onClick={closePreview}
                aria-label="Close preview"
              >
                <IconX size={16} />
              </button>
            </div>
          </header>
          <div className="cl-lightbox-stage">
            <img src={selected.image} alt={selected.title} />
            <button
              type="button"
              className="cl-stage-nav"
              data-side="prev"
              onClick={() => movePreview(-1)}
              aria-label="Previous asset"
            >
              <IconChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="cl-stage-nav"
              data-side="next"
              onClick={() => movePreview(1)}
              aria-label="Next asset"
            >
              <IconChevronRight size={18} />
            </button>
          </div>
          <footer>
            <span className="cl-lightbox-owner">
              <Avatar name={selected.owner} size={22} />
              {selected.owner}
            </span>
            <span className="cl-counter" aria-live="polite">
              {shown.indexOf(selected) + 1} / {shown.length}
            </span>
            <span className="cl-lightbox-hint">
              <kbd>←</kbd>
              <kbd>→</kbd>
              to browse
            </span>
          </footer>
        </dialog>
      )}
    </Scene>
  );
}

export function Carousel() {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const go = (step: number) =>
    setIndex((value) => (value + step + projects.length) % projects.length);
  return (
    <Scene
      id="carousel"
      eyebrow="Creative"
      title="Portfolio review"
      description="Review project directions and open their delivery details."
      meta={
        <>
          <span>
            <IconPhoto size={15} />
            {projects.length} projects
          </span>
          <span>Reviewed with Maya Okafor</span>
        </>
      }
      actions={<Go to="/cards">All projects</Go>}
    >
      <div className="cl-split">
        <div className="cl-stack">
          <section className="scene-card cl-stage-card">
            <div
              className="cl-stage"
              role="region"
              aria-roledescription="carousel"
              aria-label="Project directions"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") go(1);
                if (event.key === "ArrowLeft") go(-1);
              }}
            >
              <img
                key={project.id}
                src={project.image}
                alt={`${project.name} concept`}
              />
              <div className="cl-stage-caption">
                <span className="cl-chip is-glass">{project.category}</span>
                <strong>{project.name}</strong>
                <small>{project.client}</small>
              </div>
              <button
                type="button"
                className="cl-stage-nav"
                data-side="prev"
                onClick={() => go(-1)}
                aria-label="Previous project"
              >
                <IconChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="cl-stage-nav"
                data-side="next"
                onClick={() => go(1)}
                aria-label="Next project"
              >
                <IconChevronRight size={18} />
              </button>
              <span className="cl-counter is-glass" aria-live="polite">
                {index + 1} / {projects.length}
              </span>
            </div>
            <div className="cl-thumbs" role="group" aria-label="Choose a project">
              {projects.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                >
                  <img src={item.image} alt="" />
                </button>
              ))}
            </div>
          </section>
        </div>
        <aside className="cl-stack">
          <SceneCard
            title="Project details"
            action={<Pill>{project.status}</Pill>}
          >
            <div className="cl-stack is-tight">
              <Person name={project.owner} subtitle="Project owner" />
              <div className="cl-progress-row">
                <span>Progress</span>
                <strong>{project.progress}%</strong>
              </div>
              <Progress value={project.progress} />
              <DetailList
                divided
                items={[
                  { id: "id", label: "Project", value: project.id },
                  {
                    id: "category",
                    label: "Discipline",
                    value: project.category,
                  },
                  { id: "client", label: "Client", value: project.client },
                  {
                    id: "delivery",
                    label: "Next milestone",
                    value: project.due,
                  },
                  {
                    id: "budget",
                    label: "Budget",
                    value: `$${project.budget.toLocaleString("en-US")}`,
                  },
                ]}
              />
              <Go to={`/datagrid?project=${project.id}`}>Open project</Go>
            </div>
          </SceneCard>
          <SceneCard title="Review context">
            <div className="cl-stack is-tight">
              <p className="cl-muted">
                Check that the visual direction meets the project brief before
                reviewing individual production assets.
              </p>
              <Go to="/creative-review">Artwork review</Go>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function Illustrations() {
  const items = [
    { id: "start", name: "Getting started", usage: "New workspace and onboarding" },
    { id: "search", name: "Search", usage: "Empty search results" },
    { id: "team", name: "Team", usage: "Invitations and collaboration" },
    { id: "files", name: "Files", usage: "Asset folders and uploads" },
    { id: "secure", name: "Security", usage: "Access and verification" },
    { id: "connected", name: "Connected", usage: "Successful connections" },
  ];
  const [selected, setSelected] = useState(items[0]);
  return (
    <Scene
      id="illustrations"
      eyebrow="Brand assets"
      title="Illustration library"
      description="Approved artwork for workspace messages and onboarding."
      meta={
        <>
          <span>
            <IconPhoto size={15} />
            {items.length} illustrations
          </span>
          <span>
            <IconCircleCheck size={15} />
            All approved
          </span>
          <span>WebP & SVG</span>
        </>
      }
      actions={<Go to="/gallery">All assets</Go>}
    >
      <div className="cl-split">
        <SceneCard
          title="Approved assets"
          description="Select an illustration to inspect and download it."
          action={<span className="cl-chip">{items.length} items</span>}
        >
          <div className="cl-illus-grid" role="group" aria-label="Illustrations">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected.id === item.id}
                onClick={() => setSelected(item)}
              >
                <span className="cl-illus-art">
                  <img
                    src={`/assets/overtrue/illustration-${item.id}.webp`}
                    alt=""
                  />
                  <span className="cl-illus-check" aria-hidden="true">
                    <IconCheck size={12} stroke={2.5} />
                  </span>
                </span>
                <strong>{item.name}</strong>
                <small>{item.usage}</small>
              </button>
            ))}
          </div>
        </SceneCard>
        <aside className="cl-stack">
          <SceneCard title={selected.name} description={selected.usage}>
            <div className="cl-stack is-tight">
              <div className="cl-illus-preview">
                <img
                  src={`/assets/overtrue/illustration-${selected.id}.webp`}
                  alt={selected.name}
                />
              </div>
              <div className="cl-asset-chips">
                <span className="cl-chip is-success">
                  <IconCheck size={11} stroke={2.5} />
                  Approved
                </span>
                <span className="cl-chip">1200 × 900</span>
                <span className="cl-chip">Light & dark</span>
              </div>
              <DetailList
                divided
                items={[
                  { id: "use", label: "Usage", value: selected.usage },
                  { id: "owner", label: "Owner", value: "June Park" },
                  { id: "updated", label: "Updated", value: "Sep 12, 2026" },
                ]}
              />
              <div className="cl-button-row">
                <a
                  className="scene-button is-primary"
                  href={`/assets/overtrue/illustration-${selected.id}.webp`}
                  download
                >
                  <IconDownload size={15} />
                  WebP
                </a>
                <a
                  className="scene-button"
                  href={`/assets/overtrue/illustration-${selected.id}.svg`}
                  download
                >
                  <IconDownload size={15} />
                  SVG
                </a>
              </div>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

type ReviewNote = {
  id: string;
  text: string;
  author: string;
  time: string;
  x?: number;
  y?: number;
  resolved?: boolean;
};
const seedNotes: Record<number, ReviewNote[]> = {
  0: [
    { id: "a", text: "Horizon line feels a touch high — can we crop 5% from the top so the building leads?", author: "June Park", time: "2h ago", x: 46, y: 22 },
    { id: "b", text: "Lovely warmth on the façade. Keep this grade for the whole series.", author: "Leo Nakamura", time: "1h ago", x: 70, y: 52, resolved: true },
  ],
  1: [
    { id: "a", text: "The blue reads slightly purple on screen. Check against the brand swatch.", author: "Maya Okafor", time: "Yesterday", x: 36, y: 62 },
  ],
  2: [
    { id: "a", text: "Window glare pulls focus from the ceramics. Try a softer exposure.", author: "Ines Duarte", time: "3h ago", x: 82, y: 30 },
    { id: "b", text: "Shelf styling is great — no changes.", author: "Nora Jensen", time: "2h ago", x: 18, y: 40, resolved: true },
  ],
  3: [],
};

export function Media({ id = "creative-review" }: { id?: string }) {
  const proof = id === "artwork-review";
  const [selected, setSelected] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, ReviewNote[]>>(seedNotes);
  const [decisions, setDecisions] = useState<Record<number, string>>({});
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [showPins, setShowPins] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [version, setVersion] = useState("03");
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const project = projects[selected];
  const note = drafts[selected] ?? "";
  const list = notes[selected] ?? [];
  const open = list.filter((n) => !n.resolved).length;
  function addNote() {
    if (!note.trim()) return;
    setNotes((items) => ({
      ...items,
      [selected]: [
        ...(items[selected] ?? []),
        {
          id: crypto.randomUUID(),
          text: note.trim(),
          author: "Maya Okafor",
          time: "Just now",
          ...(pending ?? {}),
        },
      ],
    }));
    setDrafts((items) => ({ ...items, [selected]: "" }));
    setPending(null);
  }
  const pinned = list
    .map((n, i) => ({ ...n, number: i + 1 }))
    .filter((n) => n.x !== undefined);
  return (
    <Scene
      id={id}
      eyebrow={proof ? "Production" : "Creative"}
      title={proof ? "Print proofing" : "Creative review"}
      description="Review the latest artwork, record feedback, and confirm the next step."
      badge={<Pill>{decisions[selected] ?? "In review"}</Pill>}
      meta={
        <>
          <span>
            <Avatar name={project.owner} size={18} />
            {project.owner}
          </span>
          <span>
            <IconMessageCircle size={15} />
            {list.length} notes · {open} open
          </span>
          <span>Due {project.due}</span>
        </>
      }
      actions={<Go to="/gallery">Asset library</Go>}
    >
      <div className="cl-review-projects" role="group" aria-label="Projects in review">
        {projects.slice(0, 4).map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={selected === i}
            onClick={() => {
              setSelected(i);
              setPending(null);
              setActiveNote(null);
            }}
          >
            <img src={item.image} alt="" />
            <span>
              <strong>{item.name}</strong>
              <small>
                {(notes[i] ?? []).filter((n) => !n.resolved).length} open ·{" "}
                {decisions[i] ?? "In review"}
              </small>
            </span>
          </button>
        ))}
      </div>
      <div className="cl-split">
        <div className="cl-stack">
          <section className="scene-card cl-review-card">
            <header className="cl-review-head">
              <div>
                <h2>{project.name}</h2>
                <p>
                  {project.client} · {proof ? "Print proof" : "Campaign direction"}
                </p>
              </div>
              <div className="cl-segmented" role="group" aria-label="Version">
                {["01", "02", "03"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={version === v}
                    onClick={() => setVersion(v)}
                  >
                    V{v}
                  </button>
                ))}
              </div>
            </header>
            <div className="cl-review-tools">
              <span className="cl-review-hint">
                <IconMapPin size={14} />
                {pending
                  ? "Pin placed — describe the change below."
                  : "Click the artwork to pin a note."}
              </span>
              <div className="cl-review-tool-group">
                <button
                  type="button"
                  className="cl-icon-button"
                  aria-pressed={showPins}
                  aria-label={showPins ? "Hide pins" : "Show pins"}
                  onClick={() => setShowPins(!showPins)}
                >
                  {showPins ? <IconEye size={15} /> : <IconEyeOff size={15} />}
                </button>
                <span className="cl-zoom">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={zoom <= 100}
                    onClick={() => setZoom(zoom - 25)}
                  >
                    <IconMinus size={14} />
                  </button>
                  <output aria-label="Zoom level">{zoom}%</output>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={zoom >= 200}
                    onClick={() => setZoom(zoom + 25)}
                  >
                    <IconPlus size={14} />
                  </button>
                </span>
              </div>
            </div>
            <div className="cl-canvas" data-proof={proof || undefined}>
              <div
                className="cl-canvas-art"
                style={{ transform: `scale(${zoom / 100})` }}
                onClick={(event) => {
                  const box = event.currentTarget.getBoundingClientRect();
                  setPending({
                    x: Math.round(((event.clientX - box.left) / box.width) * 100),
                    y: Math.round(((event.clientY - box.top) / box.height) * 100),
                  });
                  noteRef.current?.focus({ preventScroll: true });
                }}
              >
                <img
                  src={project.image}
                  alt={`${project.name} artwork for review, version ${version}`}
                />
                {proof && (
                  <>
                    <span className="cl-safe-area" aria-hidden="true" />
                    <span className="cl-crop" data-c="tl" aria-hidden="true" />
                    <span className="cl-crop" data-c="tr" aria-hidden="true" />
                    <span className="cl-crop" data-c="bl" aria-hidden="true" />
                    <span className="cl-crop" data-c="br" aria-hidden="true" />
                  </>
                )}
                {showPins &&
                  pinned.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className="cl-pin"
                      data-active={activeNote === n.id || undefined}
                      data-resolved={n.resolved || undefined}
                      style={{ left: `${n.x}%`, top: `${n.y}%` }}
                      aria-label={`Note ${n.number}: ${n.text}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        setActiveNote(n.id);
                        document
                          .getElementById(`note-${n.id}`)
                          ?.scrollIntoView({ block: "nearest" });
                      }}
                    >
                      {n.number}
                    </button>
                  ))}
                {pending && (
                  <span
                    className="cl-pin is-pending"
                    style={{ left: `${pending.x}%`, top: `${pending.y}%` }}
                    aria-hidden="true"
                  >
                    {list.length + 1}
                  </span>
                )}
              </div>
            </div>
            <footer className="cl-review-foot">
              <span>
                Version {version} · Uploaded by {project.owner} · Sep 21, 14:20
              </span>
              <a className="scene-button" href={project.image} download>
                <IconDownload size={15} />
                Download proof
              </a>
            </footer>
          </section>
          <SceneCard title="Review brief">
            <div className="cl-stack is-tight">
              <p className="cl-muted">
                {proof
                  ? "Check the safe area around the wordmark, small caption legibility, and color consistency before preparing production files."
                  : "Check the visual hierarchy, tone, and first impression against the agreed project scope. Keep each note focused on one decision."}
              </p>
              {proof && (
                <div className="cl-swatches" aria-label="Proof colors">
                  {[
                    ["#1d3fd8", "Acme Blue", "C92 M75 Y0 K0"],
                    ["#f2efe9", "Paper", "C3 M3 Y6 K0"],
                    ["#1b1b1b", "Ink", "C0 M0 Y0 K95"],
                  ].map(([color, name, cmyk]) => (
                    <span key={name}>
                      <i style={{ background: color }} />
                      <strong>{name}</strong>
                      <small>{cmyk}</small>
                    </span>
                  ))}
                </div>
              )}
              <DetailList
                divided
                items={[
                  {
                    id: "format",
                    label: "Preview",
                    value: proof
                      ? "Print proof · 3 mm bleed"
                      : "Campaign direction",
                  },
                  { id: "due", label: "Review deadline", value: project.due },
                  { id: "version", label: "Version", value: `${version} · Current` },
                ]}
              />
            </div>
          </SceneCard>
        </div>
        <aside className="cl-stack">
          <SceneCard title="Review decision">
            <div className="cl-stack is-tight">
              <div className="cl-reviewers">
                {[
                  ["Maya Okafor", decisions[selected] ?? "Reviewing"],
                  ["June Park", "Approved"],
                  ["Leo Nakamura", "Commented"],
                ].map(([name, state]) => (
                  <div key={name}>
                    <Avatar name={name} size={28} />
                    <span>
                      <strong>{name}</strong>
                      <small>{state}</small>
                    </span>
                    <i
                      data-state={
                        /Approved/.test(state)
                          ? "ok"
                          : /Changes/.test(state)
                            ? "warn"
                            : "idle"
                      }
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
              <div className="cl-button-row is-fill">
                <Action
                  disabled={!note.trim() && !open}
                  onClick={() => {
                    addNote();
                    setDecisions((items) => ({
                      ...items,
                      [selected]: "Changes requested",
                    }));
                  }}
                >
                  Request changes
                </Action>
                <Action
                  primary
                  onClick={() =>
                    setDecisions((items) => ({
                      ...items,
                      [selected]: "Approved",
                    }))
                  }
                >
                  <IconCheck size={15} />
                  Approve
                </Action>
              </div>
              <p role="status" className="cl-muted is-small">
                {decisions[selected]
                  ? `${decisions[selected]} · Saved in this review.`
                  : "Approve this version or request changes with a note."}
              </p>
            </div>
          </SceneCard>
          <SceneCard
            title="Feedback"
            action={
              <span className="cl-chip">
                {open} open · {list.length - open} resolved
              </span>
            }
          >
            <div className="cl-stack is-tight">
              <ol className="cl-notes">
                {list.map((n, i) => (
                  <li
                    key={n.id}
                    id={`note-${n.id}`}
                    data-active={activeNote === n.id || undefined}
                    data-resolved={n.resolved || undefined}
                  >
                    <span className="cl-note-no">{i + 1}</span>
                    <div>
                      <div className="cl-note-head">
                        <Avatar name={n.author} size={20} />
                        <strong>{n.author}</strong>
                        <small>{n.time}</small>
                      </div>
                      <p>{n.text}</p>
                      <button
                        type="button"
                        className="cl-text-button"
                        onClick={() =>
                          setNotes((items) => ({
                            ...items,
                            [selected]: (items[selected] ?? []).map((x) =>
                              x.id === n.id ? { ...x, resolved: !x.resolved } : x,
                            ),
                          }))
                        }
                      >
                        {n.resolved ? "Reopen" : "Resolve"}
                      </button>
                    </div>
                  </li>
                ))}
                {!list.length && (
                  <li className="cl-notes-empty">No notes yet on this version.</li>
                )}
              </ol>
              <form
                className="cl-composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  addNote();
                }}
              >
                <label className="sr-only" htmlFor={`${id}-note`}>
                  Review note
                </label>
                <textarea
                  ref={noteRef}
                  id={`${id}-note`}
                  required
                  rows={3}
                  value={note}
                  onChange={(e) =>
                    setDrafts((items) => ({
                      ...items,
                      [selected]: e.target.value,
                    }))
                  }
                  placeholder="Describe the change and why it matters."
                />
                <div>
                  <span>
                    {pending ? (
                      <>
                        <IconMapPin size={13} />
                        Pinned at {pending.x}%, {pending.y}%
                        <button
                          type="button"
                          className="cl-text-button"
                          onClick={() => setPending(null)}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      "General note"
                    )}
                  </span>
                  <Action type="submit" primary disabled={!note.trim()}>
                    Add note
                  </Action>
                </div>
              </form>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
