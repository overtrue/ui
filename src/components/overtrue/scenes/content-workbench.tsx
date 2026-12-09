import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  IconCalendarEvent,
  IconCheck,
  IconClock,
  IconCloudUpload,
  IconEye,
  IconFile,
  IconFileTypePdf,
  IconFileZip,
  IconFolder,
  IconPhoto,
  IconPlus,
  IconShieldCheck,
  IconStar,
  IconUsers,
} from "@tabler/icons-react";
import {
  EventCalendar,
  type EventCalendarEvent,
  type EventCalendarView,
} from "@/registry/overtrue/event-calendar";
import {
  FileUpload,
  type FileUploadItem,
} from "@/registry/overtrue/file-upload";
import { FileBrowser } from "@/registry/overtrue/file-browser";
import { DetailList } from "@/registry/overtrue/detail-list";
import { Steps } from "@/registry/overtrue/steps";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { WorkspaceEditor } from "../workspace/plugins";
import { WorkflowDialog } from "./workflows";
import {
  Scene,
  SceneCard,
  Action,
  Go,
  Person,
  Pill,
  Avatar,
  Progress,
} from "./shared";

const calendarEvents: EventCalendarEvent[] = [
  {
    id: "planning",
    title: "Studio planning",
    start: new Date(2026, 8, 21, 9),
    end: new Date(2026, 8, 21, 10),
    color: "chart-2",
    location: "Studio / Main room",
  },
  {
    id: "review",
    title: "Visitor concept review",
    start: new Date(2026, 8, 23, 10),
    end: new Date(2026, 8, 23, 11),
    color: "primary",
    location: "Culture venue",
  },
  {
    id: "handover",
    title: "Identity handover",
    start: new Date(2026, 8, 24, 14),
    end: new Date(2026, 8, 24, 15),
    color: "chart-3",
    location: "Video call",
  },
  {
    id: "focus",
    title: "Focus afternoon",
    start: new Date(2026, 8, 25, 13),
    end: new Date(2026, 8, 25, 16),
    color: "chart-2",
    location: "Studio",
  },
];
function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
const isReview = (event: EventCalendarEvent) =>
  event.title.toLowerCase().includes("review");
const calendars = [
  { value: "All events", tone: "ink" },
  { value: "Reviews", tone: "blue" },
  { value: "Team time", tone: "teal" },
];

export function StudioCalendar() {
  const mobile = useIsMobile();
  const [view, setView] = useState<EventCalendarView>("week");
  useEffect(() => {
    setView(mobile ? "agenda" : "week");
  }, [mobile]);
  const [events, setEvents] = useState(calendarEvents);
  const [category, setCategory] = useState("All events");
  const [draft, setDraft] = useState<{
    id?: string;
    title: string;
    date: string;
    time: string;
    duration: string;
    location: string;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const begin = (
    start = new Date(2026, 8, 21, 10),
    event?: EventCalendarEvent,
  ) =>
    setDraft({
      id: event?.id,
      title: event?.title ?? "",
      date: dateInput(start),
      time: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
      duration: String(
        event ? (event.end.getTime() - event.start.getTime()) / 60000 : 60,
      ),
      location: event?.location ?? "Studio",
    });
  const inCategory = (event: EventCalendarEvent, value: string) =>
    value === "All events" ||
    (value === "Reviews" ? isReview(event) : !isReview(event));
  const filtered = events.filter((event) => inCategory(event, category));
  const hours = (list: EventCalendarEvent[]) =>
    list.reduce(
      (sum, event) => sum + (event.end.getTime() - event.start.getTime()) / 3600000,
      0,
    );
  const focus = hours(events.filter((e) => /focus/i.test(e.title)));
  return (
    <Scene
      id="fullcalendar"
      eyebrow="Inbox"
      title="Studio calendar"
      description="Reviews, handovers, and protected focus time."
      meta={
        <>
          <span>
            <IconCalendarEvent size={15} />
            21 – 27 September 2026
          </span>
          <span>
            <IconUsers size={15} />8 teammates
          </span>
          <span>
            <IconClock size={15} />
            Europe/London
          </span>
        </>
      }
      actions={
        <Action primary onClick={() => begin()}>
          <IconPlus size={15} />
          New event
        </Action>
      }
    >
      <div className="cl-calendar">
        <aside className="cl-stack">
          <section className="scene-card cl-week-stats" aria-label="This week">
            <div>
              <small>Events</small>
              <strong>{events.length}</strong>
            </div>
            <div>
              <small>Booked</small>
              <strong>{hours(events)}h</strong>
            </div>
            <div>
              <small>Focus</small>
              <strong>{focus}h</strong>
            </div>
          </section>
          <SceneCard title="Calendars">
            <div className="cl-nav-list" role="group" aria-label="Calendars">
              {calendars.map(({ value, tone }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                >
                  <span className="cl-swatch" data-tone={tone} aria-hidden="true" />
                  {value}
                  <span className="cl-count">
                    {events.filter((event) => inCategory(event, value)).length}
                  </span>
                </button>
              ))}
            </div>
          </SceneCard>
          <SceneCard title="Upcoming">
            <div className="cl-agenda">
              {[...filtered]
                .sort((a, b) => a.start.getTime() - b.start.getTime())
                .slice(0, 4)
                .map((event) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => begin(event.start, event)}
                  >
                    <span className="cl-date-tile" aria-hidden="true">
                      <small>
                        {event.start.toLocaleDateString("en-GB", {
                          weekday: "short",
                        })}
                      </small>
                      {event.start.getDate()}
                    </span>
                    <span>
                      <strong>{event.title}</strong>
                      <small>
                        {event.start.toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                        –
                        {event.end.toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · {event.location}
                      </small>
                    </span>
                    <i data-review={isReview(event) || undefined} aria-hidden="true" />
                  </button>
                ))}
            </div>
          </SceneCard>
        </aside>
        <div className="cl-stack is-tight">
          <EventCalendar
            events={filtered}
            defaultDate={new Date(2026, 8, 21)}
            now={new Date(2026, 8, 21, 10, 30)}
            view={view}
            onViewChange={setView}
            startHour={8}
            endHour={18}
            // 64px hours give one-hour events room for a two-line title and the time.
            hourHeight={64}
            height={view === "agenda" ? "auto" : 790}
            weekStartsOn={1}
            locale="en-GB"
            onSlotClick={(start) => begin(start)}
            onEventClick={(event) => begin(event.start, event)}
          />
          <p role="status" className="cl-muted is-small">
            {notice || "Click an empty slot to add an event. Changes stay in this preview."}
          </p>
        </div>
      </div>
      <WorkflowDialog
        open={!!draft}
        onOpenChange={(open) => {
          if (!open) setDraft(null);
        }}
        title={draft?.id ? "Edit event" : "New event"}
        description="Set a time and place for your team."
      >
        {draft && (
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              const start = new Date(`${draft.date}T${draft.time}`);
              const item = {
                id: draft.id ?? crypto.randomUUID(),
                title: draft.title.trim(),
                start,
                end: new Date(start.getTime() + Number(draft.duration) * 60000),
                location: draft.location,
              };
              if (!item.title) return;
              setEvents((items) =>
                draft.id
                  ? items.map((event) => (event.id === draft.id ? item : event))
                  : [...items, item],
              );
              setNotice(`${item.title} ${draft.id ? "updated" : "added"}.`);
              setDraft(null);
            }}
          >
            <label>
              Event title
              <input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <div className="scene-grid-two">
              <label>
                Date
                <input
                  type="date"
                  required
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                />
              </label>
              <label>
                Start time
                <input
                  type="time"
                  required
                  value={draft.time}
                  onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                />
              </label>
            </div>
            <label>
              Duration
              <select
                value={draft.duration}
                onChange={(e) =>
                  setDraft({ ...draft, duration: e.target.value })
                }
              >
                {[30, 60, 90, 120, 180].map((value) => (
                  <option key={value} value={value}>
                    {value} minutes
                  </option>
                ))}
              </select>
            </label>
            <label>
              Location
              <input
                value={draft.location}
                onChange={(e) =>
                  setDraft({ ...draft, location: e.target.value })
                }
              />
            </label>
            <div className="scene-actions">
              <Action primary type="submit">
                Save event
              </Action>
              {draft.id && (
                <Action
                  onClick={() => {
                    setEvents((items) =>
                      items.filter((event) => event.id !== draft.id),
                    );
                    setNotice("Event deleted.");
                    setDraft(null);
                  }}
                >
                  Delete event
                </Action>
              )}
            </div>
          </form>
        )}
      </WorkflowDialog>
    </Scene>
  );
}

const recentUploads = [
  { name: "entrance-concepts-v03.pdf", size: "8.4 MB", by: "Maya Okafor", time: "Today, 09:42", kind: "pdf", status: "Ready" },
  { name: "wayfinding-photos.zip", size: "18.2 MB", by: "Ines Duarte", time: "Today, 08:15", kind: "zip", status: "Ready" },
  { name: "signage-mockup-lobby.png", size: "3.1 MB", by: "June Park", time: "Yesterday", kind: "image", status: "Ready" },
  { name: "visitor-survey-notes.pdf", size: "1.2 MB", by: "Nora Jensen", time: "Sep 18", kind: "pdf", status: "In review" },
];
const kindIcon = {
  pdf: <IconFileTypePdf size={16} />,
  zip: <IconFileZip size={16} />,
  image: <IconPhoto size={16} />,
};
const kindTone = { pdf: "rose", zip: "amber", image: "blue" } as const;

export function AssetIntake() {
  const [files, setFiles] = useState<FileUploadItem[]>([]);
  const [folder, setFolder] = useState("Visitor experience / Source files");
  const [saved, setSaved] = useState(false);
  const total = files.reduce((sum, file) => sum + file.size, 0) / 1024 / 1024;
  return (
    <Scene
      id="dropzone"
      eyebrow="Project files"
      title="Add project files"
      description="Prepare source files for the next project review."
      meta={
        <>
          <span>
            <IconFolder size={15} />
            {folder}
          </span>
          <span>
            <IconUsers size={15} />5 contributors
          </span>
          <span>
            <IconShieldCheck size={15} />
            Scanned on upload
          </span>
        </>
      }
      actions={<Go to="/gallery">Asset library</Go>}
    >
      <div className="cl-split">
        <div className="cl-stack">
          <SceneCard
            title="Choose files"
            description="Images, PDFs, and ZIP archives · Up to 20 MB per file"
            action={<span className="cl-chip">{files.length} / 10 files</span>}
          >
            <div className="cl-dropzone">
              <FileUpload
                files={files}
                onFilesChange={(items) => {
                  setFiles(items);
                  setSaved(false);
                }}
                accept="image/*,.pdf,.zip"
                maxSize={20 * 1024 * 1024}
                maxFiles={10}
              />
            </div>
          </SceneCard>
          {files.length > 0 && (
            <SceneCard
              title="Prepared files"
              description="Files remain on your device in this preview."
            >
              <FileBrowser
                files={files.map((file) => ({
                  id: file.id,
                  name: file.name,
                  size: `${Math.round(file.size / 1024)} KB`,
                  kind: file.type.startsWith("image/") ? "image" : "file",
                  preview: file.previewUrl,
                }))}
              />
            </SceneCard>
          )}
          <section className="scene-card cl-list-card">
            <header className="cl-list-head">
              <div>
                <h2>Recent uploads</h2>
                <p>Visitor experience · last 7 days</p>
              </div>
              <span className="cl-chip">31.0 MB total</span>
            </header>
            <ul className="cl-file-rows">
              {recentUploads.map((file) => (
                <li key={file.name}>
                  <span className="cl-icon-tile" data-tone={kindTone[file.kind as keyof typeof kindTone]}>
                    {kindIcon[file.kind as keyof typeof kindIcon] ?? <IconFile size={16} />}
                  </span>
                  <span className="cl-file-name">
                    <strong>{file.name}</strong>
                    <small>
                      {file.size} · {file.time}
                    </small>
                  </span>
                  <span className="cl-file-owner">
                    <Avatar name={file.by} size={22} />
                    {file.by}
                  </span>
                  <Pill>{file.status}</Pill>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="cl-stack">
          <SceneCard title="Destination">
            <form
              className="cl-stack is-tight"
              onSubmit={(e) => {
                e.preventDefault();
                setSaved(true);
              }}
            >
              <label className="cl-field">
                <span>Project folder</span>
                <select
                  value={folder}
                  onChange={(e) => {
                    setFolder(e.target.value);
                    setSaved(false);
                  }}
                >
                  <option>Visitor experience / Source files</option>
                  <option>Identity system / Review assets</option>
                  <option>Studio / Shared resources</option>
                </select>
              </label>
              <DetailList
                divided
                items={[
                  {
                    id: "files",
                    label: "Files selected",
                    value: String(files.length),
                  },
                  {
                    id: "size",
                    label: "Total size",
                    value: `${total.toFixed(2)} MB`,
                  },
                  {
                    id: "access",
                    label: "Access",
                    value: "Project contributors",
                  },
                ]}
              />
              <Action type="submit" primary disabled={!files.length}>
                <IconCloudUpload size={15} />
                Prepare handover
              </Action>
              <p role="status" className="cl-muted is-small">
                {saved
                  ? `${files.length} files prepared for ${folder}.`
                  : files.length
                    ? "Review the files, then prepare the handover."
                    : "Add at least one file to continue."}
              </p>
            </form>
          </SceneCard>
          <SceneCard title="Before you upload">
            <ul className="cl-checks">
              <li>
                <IconCheck size={14} />
                Name files as <code>project-asset-v03</code>
              </li>
              <li>
                <IconCheck size={14} />
                Export images at 2× for screens
              </li>
              <li>
                <IconCheck size={14} />
                Archive layered sources as ZIP
              </li>
              <li>
                <IconCheck size={14} />
                Remove client-confidential notes
              </li>
            </ul>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const initialBrief =
  "<p>Help first-time visitors find the right exhibition without asking for directions.</p><h3>What we need to decide</h3><ul><li>Choose one of the three entrance concepts.</li><li>Confirm the language and hierarchy for directional signs.</li><li>Agree on the next visitor testing session.</li></ul>";
const wordCount = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

export function BriefEditor() {
  const [title, setTitle] = useState("Visitor experience — review brief");
  const [html, setHtml] = useState(initialBrief);
  const [saved, setSaved] = useState({ title, html: initialBrief });
  const [status, setStatus] = useState("");
  const [checks, setChecks] = useState([true, false, false]);
  const dirty = title !== saved.title || html !== saved.html;
  const words = wordCount(html);
  return (
    <Scene
      id="wysiwyg"
      eyebrow="Visitor experience"
      title="Edit project brief"
      badge={<Pill>Draft</Pill>}
      meta={
        <>
          <span>
            <Avatar name="Maya Okafor" size={18} />
            Maya Okafor
          </span>
          <span>Version 3</span>
          <span>
            <IconClock size={15} />
            {dirty ? "Unsaved changes" : "Saved · Today, 10:24"}
          </span>
        </>
      }
      actions={
        <>
          <Link className="scene-button" to="/prose">
            <IconEye size={15} />
            Preview
          </Link>
          <Action
            primary
            disabled={!dirty || !title.trim()}
            onClick={() => {
              setSaved({ title, html });
              setStatus("Draft saved in this preview.");
            }}
          >
            Save draft
          </Action>
        </>
      }
    >
      <div className="cl-split">
        <section className="scene-card cl-doc">
          <div className="cl-doc-sheet">
            <label className="sr-only" htmlFor="brief-title">
              Document title
            </label>
            <input
              id="brief-title"
              className="cl-doc-title"
              value={title}
              required
              onChange={(e) => {
                setTitle(e.target.value);
                setStatus("");
              }}
            />
            <div className="cl-doc-editor">
              <WorkspaceEditor
                id="project-brief-editor"
                defaultValue={initialBrief}
                onChange={(value) => {
                  setHtml(value);
                  setStatus("");
                }}
              />
            </div>
          </div>
          <footer className="cl-doc-status">
            <span role="status">
              <i data-dirty={dirty || undefined} aria-hidden="true" />
              {status || (dirty ? "Unsaved changes" : "All changes saved")}
            </span>
            <span>
              {words} words · {Math.max(1, Math.round(words / 200))} min read
            </span>
          </footer>
        </section>
        <aside className="cl-stack">
          <SceneCard title="Document details">
            <div className="cl-stack is-tight">
              <Person name="Maya Okafor" subtitle="Document owner" />
              <DetailList
                divided
                items={[
                  {
                    id: "project",
                    label: "Project",
                    value: "Visitor experience",
                  },
                  { id: "version", label: "Version", value: "3 · Draft" },
                  { id: "sharing", label: "Visible to", value: "Project team" },
                ]}
              />
            </div>
          </SceneCard>
          <SceneCard
            title="Collaborators"
            action={<span className="cl-chip">3 online</span>}
          >
            <div className="cl-presence">
              {[
                ["Maya Okafor", "Editing"],
                ["June Park", "Viewing"],
                ["Nora Jensen", "Viewing"],
              ].map(([name, state]) => (
                <div key={name}>
                  <span className="cl-presence-avatar">
                    <Avatar name={name} size={28} />
                    <i data-state={state} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{name}</strong>
                    <small>{state}</small>
                  </span>
                </div>
              ))}
            </div>
          </SceneCard>
          <TaskChecklist
            title="Ready for review"
            items={[
              "Name the decision to be made",
              "Link the supporting concepts",
              "Include a feedback deadline",
            ].map((label, i) => ({
              id: String(i),
              title: label,
              checked: checks[i],
            }))}
            onCheckedChange={(key, checked) =>
              setChecks((items) =>
                items.map((value, i) => (i === Number(key) ? checked : value)),
              )
            }
          />
        </aside>
      </div>
    </Scene>
  );
}

const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
const feedbackTags = [
  "Clear communication",
  "Delivered on time",
  "Thoughtful craft",
  "Easy to work with",
  "Good value",
];
const distribution = [
  [5, 18],
  [4, 5],
  [3, 1],
  [2, 0],
  [1, 0],
];

export function ClientFeedback() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const shown = hover || rating;
  const total = distribution.reduce((sum, [, n]) => sum + n, 0);
  const average =
    distribution.reduce((sum, [stars, n]) => sum + stars * n, 0) / total;
  return (
    <Scene
      id="stars-rating"
      eyebrow="Client feedback"
      title="Project feedback"
      description="Editorial system · Completed September 18, 2026"
      meta={
        <>
          <span>
            <Avatar name="Nora Jensen" size={18} />
            Nora Jensen, delivery lead
          </span>
          <span>Independent press</span>
        </>
      }
    >
      <div className="cl-split">
        <SceneCard
          title={
            submitted ? "Thank you for the feedback" : "How did the project go?"
          }
          description="Share your experience with the delivery team."
        >
          {submitted ? (
            <div className="cl-feedback-done">
              <span className="cl-done-mark">
                <IconCheck size={22} stroke={2.25} />
              </span>
              <div className="cl-stars is-static" aria-label={`${rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <IconStar
                    key={value}
                    size={22}
                    fill={value <= rating ? "currentColor" : "none"}
                    data-on={value <= rating || undefined}
                  />
                ))}
              </div>
              <h3>
                {rating} out of 5 · {ratingLabels[rating]}
              </h3>
              {tags.length > 0 && (
                <div className="cl-asset-chips">
                  {tags.map((tag) => (
                    <span key={tag} className="cl-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p>{comment || "No additional comments."}</p>
              <Action onClick={() => setSubmitted(false)}>Edit feedback</Action>
            </div>
          ) : (
            <form
              className="cl-stack"
              onSubmit={(e) => {
                e.preventDefault();
                if (rating) setSubmitted(true);
              }}
            >
              <fieldset className="cl-rating">
                <legend>Overall experience</legend>
                <div className="cl-stars" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <label key={value} onMouseEnter={() => setHover(value)}>
                      <input
                        type="radio"
                        name="rating"
                        required
                        value={value}
                        checked={rating === value}
                        onChange={() => setRating(value)}
                      />
                      <IconStar
                        size={34}
                        stroke={1.5}
                        fill={value <= shown ? "currentColor" : "none"}
                        data-on={value <= shown || undefined}
                      />
                      <span className="sr-only">
                        {value} {value === 1 ? "star" : "stars"}
                      </span>
                    </label>
                  ))}
                </div>
                <span className="cl-rating-label" aria-live="polite">
                  {shown ? ratingLabels[shown] : "Select a rating"}
                </span>
              </fieldset>
              <fieldset className="cl-tags">
                <legend>What stood out?</legend>
                <div>
                  {feedbackTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={tags.includes(tag)}
                      onClick={() =>
                        setTags((items) =>
                          items.includes(tag)
                            ? items.filter((t) => t !== tag)
                            : [...items, tag],
                        )
                      }
                    >
                      {tags.includes(tag) && <IconCheck size={13} stroke={2.25} />}
                      {tag}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="cl-field">
                <span>What worked well? What could be better?</span>
                <textarea
                  rows={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Your feedback helps us improve the next project."
                />
              </label>
              <div className="cl-form-foot">
                <small>Feedback is saved only in this preview.</small>
                <Action type="submit" primary disabled={!rating}>
                  Submit feedback
                </Action>
              </div>
            </form>
          )}
        </SceneCard>
        <aside className="cl-stack">
          <section className="scene-card cl-project-card">
            <img src="/assets/overtrue/material-study.png" alt="" />
            <div className="cl-stack is-tight">
              <div>
                <h2>Editorial system</h2>
                <p className="cl-muted is-small">Templates & guidelines · Independent press</p>
              </div>
              <Person name="Nora Jensen" subtitle="Delivery lead" />
              <DetailList
                divided
                items={[
                  { id: "scope", label: "Scope", value: "12 templates, 1 guide" },
                  { id: "handover", label: "Handover", value: "Sep 18, 2026" },
                  { id: "budget", label: "Budget", value: "$6,400 · on budget" },
                ]}
              />
              <Go to="/gallery">Final deliverables</Go>
            </div>
          </section>
          <SceneCard title="Studio rating" description={`${total} client reviews in 2026`}>
            <div className="cl-rating-summary">
              <div className="cl-rating-score">
                <strong>{average.toFixed(1)}</strong>
                <div className="cl-stars is-static" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <IconStar
                      key={value}
                      size={14}
                      fill={value <= Math.round(average) ? "currentColor" : "none"}
                      data-on={value <= Math.round(average) || undefined}
                    />
                  ))}
                </div>
              </div>
              <ul aria-label="Rating distribution">
                {distribution.map(([stars, n]) => (
                  <li key={stars}>
                    <span>{stars}</span>
                    <span className="cl-bar">
                      <i style={{ width: `${(n / total) * 100}%` }} />
                    </span>
                    <span>{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const launchActivity = [
  ["Ines Duarte", "uploaded the approved exports", "Today, 09:12"],
  ["Maya Okafor", "marked Source files prepared", "Yesterday"],
  ["June Park", "agreed the project brief with the client", "Sep 17"],
];

export function LaunchChecklist({ id = "steps" }: { id?: string }) {
  const [checks, setChecks] = useState([true, true, false, false]);
  const labels = [
    "Project brief agreed",
    "Source files prepared",
    "Client approval received",
    "Handover published",
  ];
  const current = checks.findIndex((checked) => !checked);
  const done = checks.filter(Boolean).length;
  return (
    <Scene
      id={id}
      eyebrow="Visitor experience"
      title="Project launch"
      description="A shared checklist from final review to client handover."
      badge={<Pill>{done === 4 ? "Complete" : "In progress"}</Pill>}
      meta={
        <>
          <span>
            <Avatar name="Maya Okafor" size={18} />
            Maya Okafor
          </span>
          <span>
            <IconCalendarEvent size={15} />
            Target October 09
          </span>
          <span>
            {done} of 4 milestones
          </span>
        </>
      }
      actions={<Go to="/datagrid">Project overview</Go>}
    >
      <div className="cl-split">
        <div className="cl-stack">
          <SceneCard
            title="Delivery milestones"
            action={<span className="cl-chip">Stage {Math.min(current === -1 ? 4 : current + 1, 4)} of 4</span>}
          >
            <Steps
              steps={["Prepare", "Review", "Approve", "Handover"]}
              current={current === -1 ? 4 : current}
            />
          </SceneCard>
          <TaskChecklist
            title="Launch readiness"
            description="Complete each prerequisite before moving to the next stage."
            items={labels.map((title, i) => ({
              id: String(i),
              title,
              checked: checks[i],
              disabled: i > 0 && !checks[i - 1],
              description: [
                "Scope and review criteria confirmed with the client.",
                "Editable files and approved exports are in the project folder.",
                "The client has accepted the final deliverables.",
                "Share the handover and record the completion date.",
              ][i],
            }))}
            onCheckedChange={(key, checked) =>
              setChecks((items) =>
                items.map((value, i) =>
                  i === Number(key)
                    ? checked
                    : !checked && i > Number(key)
                      ? false
                      : value,
                ),
              )
            }
          />
          {checks.every(Boolean) && (
            <section className="scene-card cl-ready">
              <span className="cl-done-mark">
                <IconCheck size={20} stroke={2.25} />
              </span>
              <div>
                <h2>Ready to hand over</h2>
                <p className="cl-muted">All launch prerequisites are complete.</p>
              </div>
              <Go to="/buttons" primary>
                Prepare delivery
              </Go>
            </section>
          )}
        </div>
        <aside className="cl-stack">
          <SceneCard title="Delivery owner">
            <div className="cl-stack is-tight">
              <Person name="Maya Okafor" subtitle="Visitor experience" />
              <div className="cl-progress-row">
                <span>Readiness</span>
                <strong>{done * 25}%</strong>
              </div>
              <Progress value={done * 25} />
              <DetailList
                divided
                items={[
                  { id: "due", label: "Target date", value: "October 09" },
                  { id: "client", label: "Client", value: "Culture venue" },
                  {
                    id: "progress",
                    label: "Completed",
                    value: `${done} of 4 milestones`,
                  },
                ]}
              />
              <Go to="/creative-review">Open review</Go>
            </div>
          </SceneCard>
          <SceneCard title="Recent activity">
            <ol className="cl-activity">
              {launchActivity.map(([name, text, time]) => (
                <li key={text}>
                  <Avatar name={name} size={24} />
                  <div>
                    <p>
                      <strong>{name}</strong> {text}
                    </p>
                    <small>{time}</small>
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
