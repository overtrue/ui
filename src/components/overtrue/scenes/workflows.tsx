import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import {
  IconCheck,
  IconDots,
  IconPlus,
  IconX,
  IconArrowRight,
  IconShieldCheck,
  IconAlertTriangle,
  IconAlignCenter,
  IconAlignLeft,
  IconAlignRight,
  IconArchive,
  IconChevronDown,
  IconCircleCheck,
  IconCopy,
  IconDownload,
  IconInfoCircle,
  IconLayoutGrid,
  IconLayoutKanban,
  IconLayoutList,
  IconLink,
  IconPencil,
  IconPlayerPlay,
  IconSearch,
  IconShare,
  IconTrash,
  IconUserPlus,
  IconCircleX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { ApprovalQueue } from "@/registry/overtrue/approval-queue";
import {
  FileUpload,
  type FileUploadItem,
} from "@/registry/overtrue/file-upload";
import { MultiSelect } from "@/registry/overtrue/multi-select";
import { SettingsSection } from "@/registry/overtrue/settings-section";
import { AuditTrail } from "@/registry/overtrue/audit-trail";
import { Steps } from "@/registry/overtrue/steps";
import { ResourceProgress } from "@/registry/overtrue/resource-progress";
import { DetailList } from "@/registry/overtrue/detail-list";
import { kickoffChecklist } from "@/data/workspace/operations";
import { team } from "@/data/workspace/studio";
import { useWorkData } from "../workspace/work-data";
import {
  Scene,
  SceneCard,
  Action,
  Go,
  Pill,
  Person,
  FilterTabs,
  SearchField,
  DownloadButton,
} from "./shared";

/* Specimen kit ------------------------------------------------------------
 * A contact sheet of labelled cells: each cell shows one variant or state of
 * a primitive on a quiet stage, with its name and the knob that produces it.
 * Exported so the other showcase modules render the same sheet.
 */
export function SpecimenSheet({
  title,
  description,
  action,
  columns = 3,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  columns?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("scene-card ss-sheet", className)}
      data-columns={columns}
      aria-label={title}
    >
      <header>
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </header>
      <div className="ss-sheet-grid">{children}</div>
    </section>
  );
}

export function Specimen({
  label,
  hint,
  span,
  stage = "center",
  children,
}: {
  label: string;
  hint?: string;
  span?: 2 | 3 | "full";
  stage?: "center" | "stack" | "fill";
  children: ReactNode;
}) {
  return (
    <figure className="ss-specimen" data-span={span}>
      <div className="ss-specimen-stage" data-stage={stage}>
        {children}
      </div>
      <figcaption>
        <span>{label}</span>
        {hint && <code>{hint}</code>}
      </figcaption>
    </figure>
  );
}

/** A small caption under a demo inside a specimen, e.g. "Hover". */
export function SpecimenState({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <span className="ss-state">
      {children}
      <small>{label}</small>
    </span>
  );
}

/** Separates the specimen sheet from the product composition below it. */
export function InContext({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="ss-context">
      <div>
        <span className="ss-context-eyebrow">In context</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function LoadingButton() {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setBusy(false), 1800);
    return () => window.clearTimeout(timer);
  }, [busy]);
  return (
    <button
      type="button"
      className="scene-button is-primary"
      aria-busy={busy}
      disabled={busy}
      onClick={() => setBusy(true)}
    >
      {busy ? (
        <span className="ss-spinner" aria-hidden="true" />
      ) : (
        <IconDownload size={16} />
      )}
      {busy ? "Exporting…" : "Export package"}
    </button>
  );
}

function ButtonSpecimens() {
  const [align, setAlign] = useState("left");
  return (
    <SpecimenSheet
      title="Button specimens"
      description="One ink primary per view; quiet secondary and ghost actions around it."
    >
      <Specimen
        label="Variants"
        hint="primary · secondary · ghost · danger"
        span={2}
      >
        <button type="button" className="scene-button is-primary">
          <IconCheck size={16} />
          Approve
        </button>
        <button type="button" className="scene-button">
          Save draft
        </button>
        <button type="button" className="scene-button ss-btn-ghost">
          Cancel
        </button>
        <button type="button" className="scene-button ss-btn-danger">
          <IconTrash size={16} />
          Delete
        </button>
      </Specimen>
      <Specimen label="Sizes" hint="sm 28 · md 34 · lg 40">
        <button type="button" className="scene-button ss-btn-sm">
          Small
        </button>
        <button type="button" className="scene-button">
          Default
        </button>
        <button type="button" className="scene-button ss-btn-lg">
          Large
        </button>
      </Specimen>
      <Specimen label="With icons" hint="leading · icon only">
        <button type="button" className="scene-button">
          <IconPlayerPlay size={16} />
          Replay
        </button>
        <button type="button" className="scene-button">
          <IconShare size={16} />
          Share
        </button>
        <button
          type="button"
          className="scene-button ss-btn-icon"
          aria-label="More actions"
        >
          <IconDots size={16} />
        </button>
      </Specimen>
      <Specimen label="States" hint="rest · hover · focus · disabled" span={2}>
        <SpecimenState label="Rest">
          <button type="button" className="scene-button" tabIndex={-1}>
            Request changes
          </button>
        </SpecimenState>
        <SpecimenState label="Hover">
          <button
            type="button"
            className="scene-button ss-force-hover"
            tabIndex={-1}
          >
            Request changes
          </button>
        </SpecimenState>
        <SpecimenState label="Focus">
          <button
            type="button"
            className="scene-button ss-force-focus"
            tabIndex={-1}
          >
            Request changes
          </button>
        </SpecimenState>
        <SpecimenState label="Disabled">
          <button type="button" className="scene-button" disabled>
            Request changes
          </button>
        </SpecimenState>
      </Specimen>
      <Specimen label="Loading" hint="aria-busy · click to try">
        <LoadingButton />
      </Specimen>
      <Specimen label="Groups" hint="split · toggle group">
        <div className="ss-btn-group" role="group" aria-label="Export">
          <button type="button" className="scene-button">
            <IconDownload size={16} />
            Export
          </button>
          <button
            type="button"
            className="scene-button ss-btn-icon"
            aria-label="Export options"
          >
            <IconChevronDown size={16} />
          </button>
        </div>
        <div className="ss-btn-group" role="group" aria-label="Text alignment">
          {(
            [
              ["left", IconAlignLeft],
              ["center", IconAlignCenter],
              ["right", IconAlignRight],
            ] as const
          ).map(([value, Icon]) => (
            <button
              key={value}
              type="button"
              className="scene-button ss-btn-icon"
              aria-label={`Align ${value}`}
              aria-pressed={align === value}
              onClick={() => setAlign(value)}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </Specimen>
      <Specimen label="Pill & link" hint="rounded-full · text">
        <button type="button" className="scene-button ss-btn-pill">
          <IconPlus size={15} />
          Add label
        </button>
        <button type="button" className="ss-btn-link">
          View changelog
          <IconArrowRight size={14} />
        </button>
      </Specimen>
    </SpecimenSheet>
  );
}

const alertTones = [
  {
    tone: "info",
    icon: IconInfoCircle,
    title: "Concept review on Thursday",
    copy: "Visitor experience · Sep 23, 10:00 with four participants.",
  },
  {
    tone: "success",
    icon: IconCircleCheck,
    title: "Handover accepted",
    copy: "Ceramics studio approved the identity package v1.4.",
  },
  {
    tone: "warning",
    icon: IconAlertTriangle,
    title: "Leo is over capacity",
    copy: "44 of 40 hours are allocated this week.",
  },
  {
    tone: "danger",
    icon: IconCircleX,
    title: "Preview build failed",
    copy: "member-portal · step 3 of 5 timed out after 2.3s.",
  },
] as const;

function AlertSpecimens() {
  const [toast, setToast] = useState(true);
  return (
    <SpecimenSheet
      title="Alert specimens"
      description="Four tones, each pairing color with an icon and a plain-language title."
      columns={2}
    >
      {alertTones.map(({ tone, icon: Icon, title, copy }) => (
        <Specimen
          key={tone}
          label={tone[0].toUpperCase() + tone.slice(1)}
          hint={`tone="${tone}"`}
          stage="fill"
        >
          <div className="ss-alert" data-tone={tone}>
            <Icon size={18} aria-hidden="true" />
            <div>
              <strong>{title}</strong>
              <p>{copy}</p>
            </div>
          </div>
        </Specimen>
      ))}
      <Specimen label="With actions" hint="title · body · actions" stage="fill">
        <div className="ss-alert" data-tone="warning">
          <IconAlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>2 approvals are waiting on you</strong>
            <p>Identity handover and a scope change need a decision today.</p>
            <div className="ss-alert-actions">
              <button
                type="button"
                className="scene-button ss-btn-sm is-primary"
              >
                Review now
              </button>
              <button
                type="button"
                className="scene-button ss-btn-sm ss-btn-ghost"
              >
                Remind me later
              </button>
            </div>
          </div>
        </div>
      </Specimen>
      <Specimen label="Toast" hint="floating · undo · dismiss" stage="fill">
        {toast ? (
          <div className="ss-toast" role="status">
            <span className="ss-toast-icon" aria-hidden="true">
              <IconArchive size={15} />
            </span>
            <p>
              <strong>Project archived</strong>
              <span>Community launch moved to the archive.</span>
            </p>
            <button
              type="button"
              className="ss-btn-link"
              onClick={() => setToast(false)}
            >
              Undo
            </button>
            <button
              type="button"
              className="ss-toast-close"
              aria-label="Dismiss notification"
              onClick={() => setToast(false)}
            >
              <IconX size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="scene-button ss-btn-sm"
            onClick={() => setToast(true)}
          >
            Show toast again
          </button>
        )}
      </Specimen>
      <Specimen
        label="Banner"
        hint="full width · inline link"
        span="full"
        stage="fill"
      >
        <div className="ss-banner">
          <IconInfoCircle size={16} aria-hidden="true" />
          <span>
            Scheduled maintenance on Sunday 02:00–02:30 UTC. Previews stay
            available.
          </span>
          <a href="#/uptime">Status page</a>
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function MenuSpecimens() {
  const [sort, setSort] = useState("Newest first");
  return (
    <SpecimenSheet
      title="Menu specimens"
      description="Triggers, item anatomy and the states a menu row can take."
    >
      <Specimen
        label="Item anatomy"
        hint="icon · label · shortcut"
        stage="fill"
      >
        <div className="ss-menu" aria-hidden="true">
          <span className="ss-menu-label">Visitor experience</span>
          <span className="ss-menu-item">
            <IconPencil size={15} />
            Rename
            <kbd>⌘R</kbd>
          </span>
          <span className="ss-menu-item is-active">
            <IconCopy size={15} />
            Duplicate
            <kbd>⌘D</kbd>
          </span>
          <span className="ss-menu-item">
            <IconLink size={15} />
            Copy link
          </span>
          <span className="ss-menu-item is-disabled">
            <IconUserPlus size={15} />
            Invite guests
            <small>Owner only</small>
          </span>
          <i className="ss-menu-sep" />
          <span className="ss-menu-item is-danger">
            <IconTrash size={15} />
            Delete project
          </span>
        </div>
      </Specimen>
      <Specimen label="Selection" hint="single choice · check" stage="fill">
        <div className="ss-menu" aria-hidden="true">
          <span className="ss-menu-label">Sort by</span>
          {["Newest first", "Due date", "Budget", "Project name"].map(
            (item) => (
              <span
                key={item}
                className={cn(
                  "ss-menu-item",
                  item === "Due date" && "is-checked",
                )}
              >
                {item}
                {item === "Due date" && (
                  <IconCheck size={15} className="ss-menu-check" />
                )}
              </span>
            ),
          )}
        </div>
      </Specimen>
      <Specimen label="Triggers" hint="live · try them" stage="stack">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="scene-button">
              <span className="ss-muted">Sort:</span> {sort}
              <IconChevronDown size={15} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {["Newest first", "Due date", "Budget", "Project name"].map(
              (item) => (
                <DropdownMenuItem key={item} onSelect={() => setSort(item)}>
                  {item}
                  {item === sort && <IconCheck size={15} className="ml-auto" />}
                </DropdownMenuItem>
              ),
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="ss-row">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="scene-button ss-btn-icon"
                aria-label="Project actions"
              >
                <IconDots size={16} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Archive</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ss-avatar-trigger"
                aria-label="Account menu"
              >
                <img
                  src="/assets/overtrue/people/maya.svg"
                  alt=""
                  width={28}
                  height={28}
                />
                <IconChevronDown size={14} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Workspace settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            className="ss-select-trigger"
            tabIndex={-1}
            aria-hidden="true"
          >
            Culture venue
            <IconChevronDown size={15} />
          </button>
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function FieldSpecimens() {
  const [notify, setNotify] = useState(true);
  const [range, setRange] = useState(64);
  return (
    <SpecimenSheet
      title="Field specimens"
      description="Every control at rest, focused, filled, disabled and invalid."
    >
      <Specimen
        label="Text input"
        hint="rest · focus · filled · disabled · error"
        span="full"
        stage="fill"
      >
        <div className="ss-field-row">
          <label className="ss-field">
            <span>Default</span>
            <input className="ss-input" placeholder="Project name" />
          </label>
          <label className="ss-field">
            <span>Focus</span>
            <input
              className="ss-input ss-force-focus"
              placeholder="Project name"
              tabIndex={-1}
            />
          </label>
          <label className="ss-field">
            <span>Filled</span>
            <input className="ss-input" defaultValue="Visitor experience" />
          </label>
          <label className="ss-field">
            <span>Disabled</span>
            <input className="ss-input" defaultValue="PRJ-243" disabled />
          </label>
          <label className="ss-field">
            <span>Error</span>
            <input
              className="ss-input"
              defaultValue="maya@acme"
              aria-invalid="true"
              aria-describedby="ss-email-error"
            />
            <small id="ss-email-error" className="ss-field-error">
              Enter a complete email address.
            </small>
          </label>
        </div>
      </Specimen>
      <Specimen label="Affixes" hint="prefix · suffix" stage="stack">
        <label className="ss-field">
          <span>Budget</span>
          <span className="ss-affix">
            <i>$</i>
            <input
              className="ss-input"
              defaultValue="12,480.00"
              inputMode="decimal"
            />
            <i>USD</i>
          </span>
        </label>
        <label className="ss-field">
          <span>Portal address</span>
          <span className="ss-affix">
            <i>https://</i>
            <input className="ss-input" defaultValue="visitor" />
            <i>.acme.studio</i>
          </span>
        </label>
      </Specimen>
      <Specimen
        label="Select & search"
        hint="native select · search"
        stage="stack"
      >
        <label className="ss-field">
          <span>Client</span>
          <select
            className="ss-input native-select"
            defaultValue="Culture venue"
          >
            <option>Culture venue</option>
            <option>Member collective</option>
            <option>Ceramics studio</option>
          </select>
        </label>
        <label className="ss-field">
          <span className="sr-only">Search files</span>
          <span className="ss-affix is-search">
            <IconSearch size={15} aria-hidden="true" />
            <input className="ss-input" placeholder="Search files…" />
            <kbd>/</kbd>
          </span>
        </label>
      </Specimen>
      <Specimen label="Choices" hint="checkbox · radio" stage="stack">
        <div className="ss-choice-grid">
          <label className="ss-check">
            <input type="checkbox" defaultChecked /> Email digest
          </label>
          <label className="ss-check">
            <input type="checkbox" /> Weekly report
          </label>
          <label className="ss-check">
            <input type="checkbox" disabled /> SMS alerts
          </label>
          <label className="ss-check">
            <input type="radio" name="ss-cadence" defaultChecked /> Daily
          </label>
          <label className="ss-check">
            <input type="radio" name="ss-cadence" /> Weekly
          </label>
          <label className="ss-check">
            <input type="radio" name="ss-cadence" disabled /> Hourly
          </label>
        </div>
      </Specimen>
      <Specimen label="Switch" hint='role="switch"' stage="stack">
        <label className="ss-switch-row">
          <span>
            <strong>Review reminders</strong>
            <small>{notify ? "On · daily at 09:00" : "Off"}</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            className="ss-switch"
            checked={notify}
            onChange={(event) => setNotify(event.target.checked)}
          />
        </label>
        <label className="ss-switch-row">
          <span>
            <strong>Guest uploads</strong>
            <small>Managed by workspace admins</small>
          </span>
          <input type="checkbox" role="switch" className="ss-switch" disabled />
        </label>
      </Specimen>
      <Specimen
        label="Range & textarea"
        hint="slider · counter"
        stage="stack"
        span={2}
      >
        <label className="ss-field">
          <span className="ss-field-split">
            Weekly capacity
            <b>{range}%</b>
          </span>
          <input
            type="range"
            className="ss-range"
            min={0}
            max={100}
            value={range}
            onChange={(event) => setRange(Number(event.target.value))}
            style={{ ["--ss-range" as string]: `${range}%` }}
          />
        </label>
        <label className="ss-field">
          <span className="ss-field-split">
            Note
            <b>42 / 280</b>
          </span>
          <textarea
            className="ss-input"
            rows={2}
            defaultValue="Check sign legibility at five metres."
          />
        </label>
      </Specimen>
    </SpecimenSheet>
  );
}

function DialogSpecimens({
  onOpen,
}: {
  onOpen: (dialog: "invite" | "archive") => void;
}) {
  return (
    <SpecimenSheet
      title="Dialog specimens"
      description="Confirmations, forms and side sheets, shown at rest on a dimmed stage."
      action={
        <div className="scene-actions">
          <button
            type="button"
            className="scene-button ss-btn-sm"
            onClick={() => onOpen("invite")}
          >
            Open form dialog
          </button>
          <button
            type="button"
            className="scene-button ss-btn-sm"
            onClick={() => onOpen("archive")}
          >
            Open confirmation
          </button>
        </div>
      }
    >
      <Specimen
        label="Confirmation"
        hint="destructive · two actions"
        stage="fill"
      >
        <div className="ss-dialog-stage" aria-hidden="true">
          <div className="ss-dialog">
            <span className="ss-dialog-icon" data-tone="danger">
              <IconTrash size={16} />
            </span>
            <strong>Delete “Member portal”?</strong>
            <p>18 files and the review history will be removed for everyone.</p>
            <div className="ss-dialog-footer">
              <span className="scene-button ss-btn-sm">Cancel</span>
              <span className="scene-button ss-btn-sm ss-btn-danger is-solid">
                Delete
              </span>
            </div>
          </div>
        </div>
      </Specimen>
      <Specimen label="Form" hint="title · close · fields" stage="fill">
        <div className="ss-dialog-stage" aria-hidden="true">
          <div className="ss-dialog is-form">
            <div className="ss-dialog-head">
              <strong>Invite a collaborator</strong>
              <IconX size={15} />
            </div>
            <span className="ss-fake-label">Email address</span>
            <span className="ss-fake-input">ines@acme.example</span>
            <span className="ss-fake-label">Role</span>
            <span className="ss-fake-input">
              Reviewer
              <IconChevronDown size={14} />
            </span>
            <div className="ss-dialog-footer">
              <span className="scene-button ss-btn-sm ss-btn-ghost">
                Cancel
              </span>
              <span className="scene-button ss-btn-sm is-primary">
                Send invite
              </span>
            </div>
          </div>
        </div>
      </Specimen>
      <Specimen label="Side sheet" hint="details · end aligned" stage="fill">
        <div className="ss-dialog-stage is-sheet" aria-hidden="true">
          <div className="ss-sheet-panel">
            <div className="ss-dialog-head">
              <strong>REQ-104</strong>
              <IconX size={15} />
            </div>
            <span className="scene-pill is-warning">
              <i />
              In review
            </span>
            <p>Identity system · final handover</p>
            <dl>
              <dt>Requested by</dt>
              <dd>June Park</dd>
              <dt>Amount</dt>
              <dd>$1,200.00</dd>
              <dt>Due</dt>
              <dd>Sep 28</dd>
            </dl>
          </div>
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function ProgressRing({ value, label }: { value: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span className="ss-ring" role="img" aria-label={`${label}: ${value}%`}>
      <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
        <circle cx="32" cy="32" r={r} className="ss-ring-track" />
        <circle
          cx="32"
          cy="32"
          r={r}
          className="ss-ring-value"
          strokeDasharray={`${(value / 100) * c} ${c}`}
        />
      </svg>
      <b>{value}%</b>
    </span>
  );
}

function ProgressSpecimens({ done, total }: { done: number; total: number }) {
  const pct = Math.round((done / total) * 100);
  return (
    <SpecimenSheet
      title="Progress specimens"
      description="Bars for files and checklists, rings for goals, steps for a sequence."
    >
      <Specimen label="Linear" hint="label · value · tone" stage="stack">
        {(
          [
            ["Uploading artwork", 24, "info"],
            ["Launch checklist", pct, "ink"],
            ["Brand guidelines", 100, "success"],
          ] as const
        ).map(([label, value, tone]) => (
          <div className="ss-meter" key={label}>
            <span>
              {label}
              <b>{value}%</b>
            </span>
            <span
              className="ss-meter-track"
              role="progressbar"
              aria-label={label}
              aria-valuenow={value}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i data-tone={tone} style={{ width: `${value}%` }} />
            </span>
          </div>
        ))}
      </Specimen>
      <Specimen label="Ring" hint="goal · percent">
        <ProgressRing value={72} label="Quarterly goal" />
        <ProgressRing value={pct} label="Launch checks" />
      </Specimen>
      <Specimen label="Segmented" hint="24 ticks · usage" stage="stack">
        <div className="ss-meter">
          <span>
            AI credits
            <b>7,420 / 10k</b>
          </span>
          <span
            className="ss-ticks"
            role="img"
            aria-label="74% of AI credits used"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} data-on={i < 18 ? "" : undefined} />
            ))}
          </span>
          <small>Resets Oct 1 · 74% used</small>
        </div>
      </Specimen>
      <Specimen
        label="Steps"
        hint="complete · current · upcoming"
        span={2}
        stage="fill"
      >
        <Steps
          steps={["Scope", "Build", "Review", "Handover"]}
          current={done === total ? 3 : 2}
        />
      </Specimen>
      <Specimen label="Indeterminate" hint="unknown duration" stage="stack">
        <div className="ss-meter">
          <span>
            Rendering previews
            <b className="ss-muted">Step 2 of 5</b>
          </span>
          <span
            className="ss-meter-track is-indeterminate"
            role="progressbar"
            aria-label="Rendering previews"
          >
            <i />
          </span>
        </div>
      </Specimen>
      <Specimen
        label="Stacked"
        hint="share of hours · legend"
        span="full"
        stage="fill"
      >
        <div className="ss-meter">
          <span>
            Hours by discipline
            <b>186 h</b>
          </span>
          <span
            className="ss-stack"
            role="img"
            aria-label="Design 42%, Engineering 33%, Research 15%, Other 10%"
          >
            <i style={{ width: "42%", background: "var(--color-chart-1)" }} />
            <i style={{ width: "33%", background: "var(--color-chart-2)" }} />
            <i style={{ width: "15%", background: "var(--color-chart-3)" }} />
            <i style={{ width: "10%" }} className="is-rest" />
          </span>
          <span className="ss-legend">
            <span>
              <i style={{ background: "var(--color-chart-1)" }} />
              Design <b>78 h</b>
            </span>
            <span>
              <i style={{ background: "var(--color-chart-2)" }} />
              Engineering <b>62 h</b>
            </span>
            <span>
              <i style={{ background: "var(--color-chart-3)" }} />
              Research <b>28 h</b>
            </span>
            <span>
              <i className="is-rest" />
              Other <b>18 h</b>
            </span>
          </span>
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function SegmentedSpecimens() {
  return (
    <SpecimenSheet
      title="Segmented control specimens"
      description="Two to five short options with a sliding raised indicator."
    >
      <Specimen label="Default" hint='size="md"'>
        <SegmentedControl
          aria-label="Run view"
          defaultValue="steps"
          options={[
            { value: "steps", label: "Steps" },
            { value: "messages", label: "Messages" },
            { value: "raw", label: "Raw" },
          ]}
        />
      </Specimen>
      <Specimen label="Small" hint='size="sm"'>
        <SegmentedControl
          aria-label="Playback speed"
          size="sm"
          defaultValue="1x"
          options={[
            { value: "0.5x", label: "0.5x" },
            { value: "1x", label: "1x" },
            { value: "2x", label: "2x" },
          ]}
        />
      </Specimen>
      <Specimen label="Icon only" hint="aria-label per option">
        <SegmentedControl
          aria-label="Layout"
          defaultValue="list"
          options={[
            { value: "list", icon: <IconLayoutList />, "aria-label": "List" },
            { value: "grid", icon: <IconLayoutGrid />, "aria-label": "Grid" },
            {
              value: "board",
              icon: <IconLayoutKanban />,
              "aria-label": "Board",
            },
          ]}
        />
      </Specimen>
      <Specimen label="Icon & label" hint="icon + text">
        <SegmentedControl
          aria-label="Board view"
          defaultValue="board"
          options={[
            { value: "list", label: "List", icon: <IconLayoutList /> },
            { value: "board", label: "Board", icon: <IconLayoutKanban /> },
          ]}
        />
      </Specimen>
      <Specimen label="Disabled option" hint="disabled: true">
        <SegmentedControl
          aria-label="Environment"
          defaultValue="preview"
          options={[
            { value: "preview", label: "Preview" },
            { value: "staging", label: "Staging" },
            { value: "production", label: "Production", disabled: true },
          ]}
        />
      </Specimen>
      <Specimen label="Full width" hint="fullWidth" stage="fill">
        <SegmentedControl
          aria-label="Calendar range"
          fullWidth
          defaultValue="week"
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
      </Specimen>
    </SpecimenSheet>
  );
}

const labelTones: Record<string, string> = {
  design: "var(--color-chart-1)",
  research: "var(--color-chart-3)",
  "client-review": "var(--color-chart-4)",
  handover: "var(--color-chart-2)",
  blocked: "hsl(var(--destructive))",
};

function TagSpecimens() {
  const [removable, setRemovable] = useState([
    "Design",
    "Client review",
    "Handover",
  ]);
  const [filters, setFilters] = useState(["In progress"]);
  const [chips, setChips] = useState(["wayfinding", "signage"]);
  const [draft, setDraft] = useState("");
  return (
    <SpecimenSheet
      title="Tag specimens"
      description="Labels describe the work; keep them short, lowercase-friendly and few."
    >
      <Specimen label="Labels" hint="dot · tone">
        {Object.entries(labelTones).map(([key, color]) => (
          <span className="ss-tag" key={key}>
            <i style={{ background: color }} />
            {key.replace("-", " ").replace(/^./, (c) => c.toUpperCase())}
          </span>
        ))}
      </Specimen>
      <Specimen label="Removable" hint="× button per tag">
        {removable.map((tag) => (
          <span className="ss-tag" key={tag}>
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() =>
                setRemovable((items) => items.filter((item) => item !== tag))
              }
            >
              <IconX size={12} />
            </button>
          </span>
        ))}
        {removable.length < 3 && (
          <button
            type="button"
            className="ss-btn-link"
            onClick={() =>
              setRemovable(["Design", "Client review", "Handover"])
            }
          >
            Reset
          </button>
        )}
      </Specimen>
      <Specimen label="Filter chips" hint="aria-pressed">
        {["In progress", "In review", "Planned", "Complete"].map((item) => (
          <button
            key={item}
            type="button"
            className="ss-chip"
            aria-pressed={filters.includes(item)}
            onClick={() =>
              setFilters((current) =>
                current.includes(item)
                  ? current.filter((value) => value !== item)
                  : [...current, item],
              )
            }
          >
            {filters.includes(item) && <IconCheck size={13} />}
            {item}
          </button>
        ))}
      </Specimen>
      <Specimen label="Sizes" hint="sm · md · count">
        <span className="ss-tag is-sm">v1.4</span>
        <span className="ss-tag">Identity</span>
        <span className="ss-tag">
          Files
          <b>12</b>
        </span>
      </Specimen>
      <Specimen label="Overflow" hint="max 3 · +n">
        <span className="ss-tag">Design</span>
        <span className="ss-tag">Research</span>
        <span className="ss-tag">Signage</span>
        <span
          className="ss-tag is-more"
          title="Print, Digital, Handover, Accessibility"
        >
          +4
        </span>
      </Specimen>
      <Specimen
        label="Tag input"
        hint="Enter to add · Backspace to remove"
        stage="fill"
      >
        <label className="ss-tag-input">
          <span className="sr-only">Keywords</span>
          {chips.map((chip) => (
            <span className="ss-tag is-sm" key={chip}>
              {chip}
              <button
                type="button"
                aria-label={`Remove ${chip}`}
                onClick={() =>
                  setChips((items) => items.filter((item) => item !== chip))
                }
              >
                <IconX size={11} />
              </button>
            </span>
          ))}
          <input
            value={draft}
            placeholder={chips.length ? "Add keyword…" : "Type a keyword…"}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && draft.trim()) {
                event.preventDefault();
                setChips((items) => [
                  ...new Set([...items, draft.trim().toLowerCase()]),
                ]);
                setDraft("");
              } else if (event.key === "Backspace" && !draft && chips.length) {
                setChips((items) => items.slice(0, -1));
              }
            }}
          />
        </label>
      </Specimen>
    </SpecimenSheet>
  );
}

export function WorkflowDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className = "",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <div className="overtrue-workspace workspace-portal">
          <Dialog.Overlay className="workspace-dialog-overlay" />
          <Dialog.Content
            ref={content}
            className={`scene scene-workflow-dialog ${className}`}
            onOpenAutoFocus={(event) => {
              returnFocus.current =
                document.activeElement instanceof HTMLElement
                  ? document.activeElement
                  : null;
              const field = content.current?.querySelector<HTMLElement>(
                "input,select,textarea",
              );
              if (field) {
                event.preventDefault();
                field.focus();
              }
            }}
            onCloseAutoFocus={(event) => {
              if (returnFocus.current?.isConnected) {
                event.preventDefault();
                returnFocus.current.focus();
              }
            }}
          >
            <Dialog.Title className="scene-dialog-title">{title}</Dialog.Title>
            <Dialog.Description className="scene-dialog-description">
              {description}
            </Dialog.Description>
            <Dialog.Close
              className="scene-dialog-close"
              aria-label="Close dialog"
            >
              <IconX size={18} />
            </Dialog.Close>
            {children}
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DeliveryActions() {
  const [checks, setChecks] = useState(kickoffChecklist);
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const complete = checks.every((item) => item.checked);
  return (
    <Scene
      id="buttons"
      title="Buttons"
      description="Variants, sizes and states, then the same actions inside a real client handover."
      actions={<Go to="/gallery">View project files</Go>}
    >
      <ButtonSpecimens />
      <InContext
        title="Prepare a delivery"
        description="Finish the checks, review the handover, and prepare the client package."
      />
      <div className="scene-page-tabs">
        <span aria-current="page">Handover</span>
        <Link to="/creative-review">Review</Link>
        <Link to="/datagrid?project=PRJ-243">Project details</Link>
        <span className="scene-tabs-context">Ceramics identity · PRJ-243</span>
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Client handover"
            description="Identity system · Version 1.4"
            action={<Pill>{ready ? "Ready" : "Draft"}</Pill>}
          >
            <div className="scene-delivery-cover">
              <img
                src="/assets/overtrue/studio-space.png"
                alt="Ceramics identity project"
              />
              <div>
                <h3>A complete identity, ready to use</h3>
                <p>
                  Brand guidelines, master artwork, and approved digital exports
                  for Ceramics studio.
                </p>
                <Person
                  name="June Park"
                  subtitle="Prepared by · Brand design"
                />
              </div>
            </div>
            <div className="scene-action-footer">
              <Action
                onClick={() => {
                  setSaved(true);
                  setReady(false);
                }}
              >
                Save draft
              </Action>
              <Action
                primary
                disabled={!complete}
                onClick={() => {
                  setReady(true);
                  setSaved(false);
                }}
              >
                <IconCheck size={16} />
                Prepare delivery
              </Action>
            </div>
            <p className="scene-inline-status" role="status">
              {ready
                ? "The handover is ready in this preview. No files have been sent."
                : saved
                  ? "Draft saved for this session."
                  : "Complete the checklist before preparing the package."}
            </p>
          </SceneCard>
          <TaskChecklist
            title="Before you hand over"
            items={checks}
            onCheckedChange={(id, checked) => {
              setReady(false);
              setSaved(false);
              setChecks((current) =>
                current.map((item) =>
                  item.id === id ? { ...item, checked } : item,
                ),
              );
            }}
          />
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Package details">
            <DetailList
              items={[
                {
                  id: "version",
                  label: "Version",
                  value: "1.4 · Approved artwork",
                },
                {
                  id: "files",
                  label: "Contents",
                  value: "12 files · Print & digital",
                },
                { id: "review", label: "Reviewer", value: "Maya Okafor" },
              ]}
            />
            <div className="mt-5">
              <DownloadButton
                name="ceramics-handover-manifest"
                rows={[
                  ["File", "Format"],
                  ["Brand guidelines", "PDF"],
                  ["Master artwork", "SVG"],
                  ["Digital exports", "PNG"],
                ]}
              />
            </div>
          </SceneCard>
          <SceneCard title="Need another review?">
            <p>
              Share the current direction with the project team before preparing
              the final package.
            </p>
            <Go to="/creative-review">Open artwork review</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function RequestForm() {
  const { projects } = useWorkData();
  const [project, setProject] = useState(projects[0].id);
  const [title, setTitle] = useState("");
  const [budget, setBudget] = useState("1200");
  const [priority, setPriority] = useState("Normal");
  const [reviewers, setReviewers] = useState([team[0].id]);
  const [files, setFiles] = useState<FileUploadItem[]>([]);
  const [submitted, setSubmitted] = useState(false);
  return (
    <Scene
      id="form-elements"
      title="Form elements"
      description="Inputs, choices and switches in every state, then a complete purchase request."
    >
      <FieldSpecimens />
      <InContext
        title="Purchase request"
        description="Give approvers the context they need to make a clear decision."
      />
      <form
        className="scene-product-grid scene-form"
        onChange={() => setSubmitted(false)}
        onSubmit={(event) => {
          event.preventDefault();
          if (reviewers.length) setSubmitted(true);
        }}
      >
        <div className="scene-product-primary">
          <SceneCard
            title="Request details"
            description="Required fields are marked with an asterisk."
          >
            <div className="scene-form">
              <label>
                Request title *
                <input
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="For example, prototype materials"
                />
              </label>
              <div className="scene-form-grid">
                <label>
                  Project
                  <select
                    className="native-select"
                    value={project}
                    onChange={(event) => setProject(event.target.value)}
                  >
                    {projects.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Estimated amount (USD) *
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                  />
                </label>
              </div>
              <label>
                Business reason *
                <textarea
                  required
                  rows={4}
                  placeholder="What will this purchase help the team deliver?"
                />
              </label>
              <fieldset className="scene-choice-fieldset">
                <legend>Priority</legend>
                {["Normal", "High", "Urgent"].map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="priority"
                      value={value}
                      checked={priority === value}
                      onChange={() => setPriority(value)}
                    />
                    <span>{value}</span>
                  </label>
                ))}
              </fieldset>
            </div>
          </SceneCard>
          <SceneCard
            title="Supporting files"
            description="Quotes, specifications, or reference images. Files stay in this browser."
          >
            <FileUpload
              files={files}
              onFilesChange={setFiles}
              accept="image/*,.pdf"
              maxFiles={4}
              maxSize={10 * 1024 * 1024}
              hint="Images or PDF · Up to 10 MB each · 4 files maximum"
            />
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Approval">
            <div className="scene-form">
              <div>
                <label className="scene-field-label" id="request-reviewers">
                  Reviewers *
                </label>
                <MultiSelect
                  aria-labelledby="request-reviewers"
                  options={team.map((person) => ({
                    value: person.id,
                    label: person.name,
                    description: person.discipline,
                  }))}
                  value={reviewers}
                  onValueChange={(values) => {
                    setReviewers(values);
                    setSubmitted(false);
                  }}
                />
              </div>
              <DetailList
                items={[
                  {
                    id: "project",
                    label: "Project",
                    value: projects.find((item) => item.id === project)?.name,
                  },
                  {
                    id: "amount",
                    label: "Requested",
                    value: `$${(Number(budget) || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
                  },
                  { id: "priority", label: "Priority", value: priority },
                ]}
              />
              <label className="scene-toggle-row">
                <span>I confirm this request is within the project scope.</span>
                <input type="checkbox" required />
              </label>
              <Action primary type="submit" disabled={!reviewers.length}>
                Prepare request
                <IconArrowRight size={16} />
              </Action>
              <p className="scene-inline-status" role="status">
                {submitted
                  ? `“${title}” is ready for ${reviewers.length} reviewers in this preview.`
                  : "This sample prepares a local request. Nothing is sent."}
              </p>
            </div>
          </SceneCard>
        </aside>
      </form>
    </Scene>
  );
}

export function ProjectMenus() {
  const { projects, setProjects } = useWorkData();
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const shown = projects.filter((project) =>
    `${project.name} ${project.client}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <Scene
      id="dropdowns"
      title="Dropdowns"
      description="Menu anatomy and triggers, then row actions on the project register."
    >
      <MenuSpecimens />
      <InContext
        title="Project actions"
        description="Keep frequent actions close to each record and secondary actions in its menu."
      />
      <div className="scene-toolbar">
        <span>{shown.length} projects</span>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Find a project…"
        />
      </div>
      <SceneCard className="scene-table-card">
        <div
          className="scene-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Project actions"
        >
          <table className="scene-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Delivery</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((project) => (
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
                  <td>{project.due}</td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="scene-icon-action"
                          aria-label={`Actions for ${project.name}`}
                        >
                          <IconDots size={18} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem asChild>
                          <Link to={`/datagrid?project=${project.id}`}>
                            Open project
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            to={`/tasks-list?q=${encodeURIComponent(project.client)}`}
                          >
                            View deliverables
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={() => {
                            setProjects((current) =>
                              current.map((item) =>
                                item.id === project.id
                                  ? {
                                      ...item,
                                      status:
                                        project.status === "Complete"
                                          ? "In progress"
                                          : "Complete",
                                      progress:
                                        project.status === "Complete" ? 0 : 100,
                                    }
                                  : item,
                              ),
                            );
                            setNotice(
                              `${project.name} ${project.status === "Complete" ? "reopened" : "completed"}.`,
                            );
                          }}
                        >
                          {project.status === "Complete"
                            ? "Reopen project"
                            : "Mark complete"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <p className="scene-empty">No projects match your search.</p>
          )}
        </div>
      </SceneCard>
      <p role="status" className="scene-inline-status">
        {notice}
      </p>
    </Scene>
  );
}

export function ReviewDialogs() {
  const [dialog, setDialog] = useState<"invite" | "archive" | null>(null);
  const [email, setEmail] = useState("");
  const [archived, setArchived] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <Scene
      id="modals"
      title="Modals"
      description="Confirmations, form dialogs and side sheets, then a live sharing flow."
    >
      <DialogSpecimens onOpen={setDialog} />
      <InContext
        title="Project sharing"
        description="Make access and project changes with the right amount of context."
      />
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Visitor experience"
            description="Culture venue · Shared with 3 people"
            action={<Pill>{archived ? "Archived" : "In progress"}</Pill>}
          >
            <div className="scene-resource">
              <Person name="Maya Okafor" subtitle="Project owner" />
              <Pill>Owner</Pill>
            </div>
            {[team[1], team[2]].map((person) => (
              <div className="scene-resource" key={person.id}>
                <Person name={person.name} subtitle={person.email} />
                <Pill>Editor</Pill>
              </div>
            ))}
            <div className="scene-action-footer">
              <Action primary onClick={() => setDialog("invite")}>
                <IconPlus size={16} />
                Invite collaborator
              </Action>
            </div>
          </SceneCard>
          <SceneCard
            title="Archive project"
            description="Keep completed work available for reference."
          >
            <p>
              Archiving closes the project to new work. Its files and history
              remain available to the team.
            </p>
            <Action
              onClick={() =>
                archived
                  ? (setArchived(false),
                    setNotice("Project restored in this preview."))
                  : setDialog("archive")
              }
            >
              {archived ? "Restore project" : "Archive project"}
            </Action>
          </SceneCard>
          <p role="status" className="scene-inline-status">
            {notice}
          </p>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Access policy">
            <IconShieldCheck size={28} stroke={1.4} />
            <h3>Private to this project</h3>
            <p>
              Only invited members can view files and conversations. Guests can
              review deliverables without accessing other projects.
            </p>
            <Go to="/settings">Workspace access</Go>
          </SceneCard>
        </aside>
      </div>
      <WorkflowDialog
        open={dialog === "invite"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Invite a collaborator"
        description="Prepare a project invitation for a teammate or client."
      >
        <form
          className="scene-form"
          onSubmit={(event) => {
            event.preventDefault();
            setNotice(`Invitation prepared for ${email}. No email was sent.`);
            setDialog(null);
          }}
        >
          <label>
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>
          <label>
            Project role
            <select className="native-select">
              <option>Reviewer — comment on shared work</option>
              <option>Editor — manage deliverables</option>
            </select>
          </label>
          <div className="scene-action-footer">
            <Action onClick={() => setDialog(null)}>Cancel</Action>
            <Action primary type="submit">
              Prepare invitation
            </Action>
          </div>
        </form>
      </WorkflowDialog>
      <WorkflowDialog
        open={dialog === "archive"}
        onOpenChange={(open) => !open && setDialog(null)}
        title="Archive Visitor experience?"
        description="The project will move out of active work. You can restore it later."
      >
        <div className="scene-dialog-callout">
          <IconAlertTriangle size={20} />
          <p>Make sure all open deliverables have an owner before archiving.</p>
        </div>
        <div className="scene-action-footer">
          <Action onClick={() => setDialog(null)}>Keep project</Action>
          <Action
            primary
            onClick={() => {
              setArchived(true);
              setDialog(null);
              setNotice("Project archived in this preview.");
            }}
          >
            Archive project
          </Action>
        </div>
      </WorkflowDialog>
    </Scene>
  );
}

export function ReviewQueue() {
  const { approvals, setApprovals } = useWorkData();
  const [dismissed, setDismissed] = useState(false);
  return (
    <Scene
      id="alerts"
      title="Alerts"
      description="Inline alerts, toasts and banners, then the review center that uses them."
    >
      <AlertSpecimens />
      <InContext
        title="Review center"
        description="Decisions and issues that need your attention before work can continue."
      />
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          {!dismissed && (
            <div className="scene-attention-banner" role="status">
              <IconAlertTriangle size={20} />
              <div>
                <strong>One teammate is over capacity</strong>
                <p>
                  Leo has 44 hours allocated this week. Review the plan before
                  accepting another milestone.
                </p>
                <Link to="/users">Review team capacity</Link>
              </div>
              <button
                className="scene-icon-action"
                aria-label="Dismiss capacity notice"
                onClick={() => setDismissed(true)}
              >
                <IconX size={16} />
              </button>
            </div>
          )}
          <ApprovalQueue
            requests={approvals}
            onDecision={(id, status) =>
              setApprovals((current) =>
                current.map((item) =>
                  item.id === id ? { ...item, status } : item,
                ),
              )
            }
          />
          <SceneCard title="Decision history">
            <AuditTrail
              events={approvals
                .filter((item) => item.status !== "pending")
                .map((item) => ({
                  id: item.id,
                  actor: "Maya Okafor",
                  action:
                    item.status === "approved"
                      ? "approved"
                      : "requested changes to",
                  target: item.title,
                  time: "This session",
                  outcome: item.status === "approved" ? "success" : "warning",
                }))}
            />
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Before approving">
            <p>
              Confirm the deliverables match the agreed scope, the right people
              have reviewed them, and the client has a clear next step.
            </p>
            <Go to="/creative-review">Review artwork</Go>
          </SceneCard>
          <SceneCard title="Notification preferences">
            <p>Choose which review requests appear in your inbox.</p>
            <Go to="/settings">Manage notifications</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function ProjectLabels() {
  const { projects } = useWorkData();
  const [selected, setSelected] = useState(projects[0].id);
  const [labels, setLabels] = useState<Record<string, string[]>>({
    [projects[0].id]: ["design", "client-review"],
  });
  const [options, setOptions] = useState([
    { value: "design", label: "Design" },
    { value: "research", label: "Research" },
    { value: "client-review", label: "Client review" },
    { value: "handover", label: "Handover" },
    { value: "blocked", label: "Blocked" },
  ]);
  return (
    <Scene
      id="tags"
      title="Tags"
      description="Labels, filter chips and tag input, then labelling real engagements."
    >
      <TagSpecimens />
      <InContext
        title="Project labels"
        description="Use a small shared vocabulary to organize work across the studio."
      />
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard title="Label an engagement">
            <div className="scene-form">
              <label>
                Project
                <select
                  className="native-select"
                  value={selected}
                  onChange={(event) => setSelected(event.target.value)}
                >
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </label>
              <div>
                <label id="project-labels" className="scene-field-label">
                  Labels
                </label>
                <MultiSelect
                  aria-labelledby="project-labels"
                  options={options}
                  value={labels[selected] ?? []}
                  onValueChange={(value) =>
                    setLabels((current) => ({ ...current, [selected]: value }))
                  }
                  creatable
                  onCreate={(label) => {
                    const option = {
                      value: label.toLowerCase().replaceAll(" ", "-"),
                      label,
                    };
                    setOptions((current) => [...current, option]);
                    return option;
                  }}
                />
              </div>
            </div>
          </SceneCard>
          <SceneCard title="Across your projects">
            {projects.map((project) => (
              <div className="scene-list-row" key={project.id}>
                <div>
                  <strong>{project.name}</strong>
                  <small>{project.client}</small>
                </div>
                <div className="scene-label-list">
                  {(labels[project.id] ?? []).length ? (
                    labels[project.id].map((value) => (
                      <span className="ss-tag" key={value}>
                        <i
                          style={{
                            background:
                              labelTones[value] ??
                              "hsl(var(--muted-foreground))",
                          }}
                        />
                        {
                          options.find((option) => option.value === value)
                            ?.label
                        }
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      No labels
                    </span>
                  )}
                </div>
              </div>
            ))}
          </SceneCard>
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Shared labels">
            <p>
              Labels describe the work. Use status for its current stage and
              priority for what should happen first.
            </p>
            <p>{options.length} labels available in this workspace.</p>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function DeliveryProgress() {
  const [checks, setChecks] = useState(kickoffChecklist);
  const done = checks.filter((item) => item.checked).length;
  return (
    <Scene
      id="progress"
      title="Progress"
      description="Bars, rings, ticks and steps, then the launch checklist they summarise."
    >
      <ProgressSpecimens done={done} total={checks.length} />
      <InContext
        title="Launch readiness"
        description="Track the checks that turn a finished design into a reliable handover."
      />
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          <SceneCard
            title="Member portal launch"
            description="Target delivery · October 16, 2026"
          >
            <Steps
              steps={["Scope", "Build", "Review", "Handover"]}
              current={done === checks.length ? 3 : 2}
              className="my-5"
            />
            <div className="scene-readiness-total">
              <strong>{Math.round((done / checks.length) * 100)}%</strong>
              <span>
                {done} of {checks.length} launch checks complete
              </span>
            </div>
            <ResourceProgress
              label="Launch checklist"
              value={done}
              max={checks.length}
            />
          </SceneCard>
          <TaskChecklist
            title="Launch checks"
            items={checks}
            onCheckedChange={(id, checked) =>
              setChecks((current) =>
                current.map((item) =>
                  item.id === id ? { ...item, checked } : item,
                ),
              )
            }
          />
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Delivery owner">
            <Person name="Leo Nakamura" subtitle="Engineering" />
            <div className="mt-6">
              <DetailList
                items={[
                  { id: "review", label: "Next review", value: "September 25" },
                  { id: "launch", label: "Release", value: "October 16" },
                  {
                    id: "audience",
                    label: "Audience",
                    value: "Member collective",
                  },
                ]}
              />
            </div>
          </SceneCard>
          <SceneCard title="Release criteria">
            <p>
              All checks must be complete before the team schedules the final
              handover. A completed checklist moves the plan to the handover
              phase.
            </p>
            <Go to="/tasks">Open project board</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function ProjectPreferences({
  id = "segmented-control",
}: {
  id?: string;
}) {
  const [view, setView] = useState("Weekly");
  const [visibility, setVisibility] = useState("Team only");
  const [density, setDensity] = useState("Comfortable");
  const [saved, setSaved] = useState(false);
  return (
    <Scene
      id={id}
      title={
        id === "segmented-control" ? "Segmented control" : "View preferences"
      }
      description={
        id === "segmented-control"
          ? "Sizes, icons and disabled options, then the view preferences they drive."
          : "Set useful defaults for the way your team reviews project work."
      }
    >
      {id === "segmented-control" && (
        <>
          <SegmentedSpecimens />
          <InContext
            title="View preferences"
            description="Set useful defaults for the way your team reviews project work."
          />
        </>
      )}
      <div className="scene-settings-surface">
        <SettingsSection
          title="Planning window"
          description="Choose how much work to see at once."
        >
          <FilterTabs
            items={["Daily", "Weekly", "Monthly"]}
            value={view}
            onChange={(value) => {
              setView(value);
              setSaved(false);
            }}
          />
          <p className="scene-preference-hint">
            {view === "Daily"
              ? "Focus on today's deadlines and handovers."
              : view === "Weekly"
                ? "See upcoming milestones and team capacity for the week."
                : "Plan larger milestones across the month."}
          </p>
        </SettingsSection>
        <SettingsSection
          title="Default visibility"
          description="Who can see a newly created project."
        >
          <FilterTabs
            items={["Team only", "Team & guests"]}
            value={visibility}
            onChange={(value) => {
              setVisibility(value);
              setSaved(false);
            }}
          />
          <p className="scene-preference-hint">
            {visibility === "Team only"
              ? "Only workspace members can view the project."
              : "Invited clients can also review shared work."}
          </p>
        </SettingsSection>
        <SettingsSection
          title="Row density"
          description="Adjust the amount of space in project lists."
        >
          <FilterTabs
            items={["Comfortable", "Compact"]}
            value={density}
            onChange={(value) => {
              setDensity(value);
              setSaved(false);
            }}
          />
          <div
            className={`scene-density-preview ${density === "Compact" ? "is-compact" : ""}`}
          >
            {["Visitor experience", "Member portal", "Ceramics identity"].map(
              (name) => (
                <div key={name}>
                  <strong>{name}</strong>
                  <span>In progress</span>
                </div>
              ),
            )}
          </div>
        </SettingsSection>
        <div className="scene-settings-save">
          <span role="status">
            {saved
              ? "Preferences saved for this preview."
              : "Preview your choices before saving."}
          </span>
          <Action primary onClick={() => setSaved(true)}>
            Save preferences
          </Action>
        </div>
      </div>
    </Scene>
  );
}
