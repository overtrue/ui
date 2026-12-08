import { NavLink } from "react-router-dom";
import { useMemo, useState, type ReactNode } from "react";
import {
  IconArchive,
  IconArrowsSort,
  IconBell,
  IconBolt,
  IconBrandApple,
  IconBrandDiscord,
  IconBrandDribbble,
  IconBrandGoogle,
  IconBrandLinkedin,
  IconBrandMastercard,
  IconBrandPaypal,
  IconBrandStripe,
  IconBrandVisa,
  IconBrandX,
  IconBrandYoutube,
  IconCalendar,
  IconChartBar,
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheck,
  IconClock,
  IconCloud,
  IconDatabase,
  IconDots,
  IconHome,
  IconInbox,
  IconLock,
  IconMessageCircle,
  IconMinus,
  IconPlus,
  IconRocket,
  IconSearch,
  IconShare,
  IconSortAscending,
  IconSparkles,
  IconStar,
  IconUpload,
  IconBriefcase,
  IconFileText,
  IconFolder,
  IconLayoutGrid,
  IconMail,
  IconPalette,
  IconSettings,
  IconUsers,
  IconBrandGithub,
  IconBrandFigma,
  IconBrandSlack,
  IconCreditCard,
} from "@tabler/icons-react";
import { useWorkData } from "../workspace/work-data";
import { team, documents } from "@/data/workspace/studio";
import { projectActivity } from "@/data/workspace/operations";
import { AuditTrail } from "@/registry/overtrue/audit-trail";
import { AvatarStack } from "@/registry/overtrue/avatar-stack";
import {
  IntegrationList,
  type Integration,
} from "@/registry/overtrue/integration-list";
import { SettingsSection } from "@/registry/overtrue/settings-section";
import { TaskChecklist } from "@/registry/overtrue/task-checklist";
import { DetailList } from "@/registry/overtrue/detail-list";
import { TreeView } from "@/registry/overtrue/tree-view";
import { StatusBadge } from "@/registry/overtrue/status-badge";
import { DeltaBadge } from "@/registry/overtrue/delta-badge";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { Steps } from "@/registry/overtrue/steps";
import { cn } from "@/lib/utils";
import { SpecimenSheet, Specimen, SpecimenState, InContext } from "./workflows";
import {
  Scene,
  SceneCard,
  Action,
  Go,
  Person,
  Pill,
  SearchField,
  FilterTabs,
  DownloadButton,
} from "./shared";

/* Specimen sheets ----------------------------------------------------------- */

const personImage = (id: string) => `/assets/overtrue/people/${id}.svg`;

function AvatarSpecimens() {
  const people = team.slice(0, 6);
  return (
    <SpecimenSheet
      title="Avatar specimens"
      description="Portraits with a hairline ring, initials as the fallback, presence as a dot."
    >
      <Specimen label="Sizes" hint="24 · 32 · 40 · 56">
        {[24, 32, 40, 56].map((size) => (
          <img
            key={size}
            className="ss-avatar"
            src={personImage("maya")}
            alt={`Maya Okafor, ${size}px`}
            width={size}
            height={size}
          />
        ))}
      </Specimen>
      <Specimen label="Presence" hint="online · away · busy · offline">
        {(
          [
            ["leo", "online"],
            ["june", "away"],
            ["ines", "busy"],
            ["nora", "offline"],
          ] as const
        ).map(([id, status]) => (
          <SpecimenState
            key={id}
            label={status[0].toUpperCase() + status.slice(1)}
          >
            <span className="ss-avatar-wrap" data-status={status}>
              <img
                className="ss-avatar"
                src={personImage(id)}
                alt={`${team.find((p) => p.id === id)?.name ?? id}, ${status}`}
                width={40}
                height={40}
              />
              <i aria-hidden="true" />
            </span>
          </SpecimenState>
        ))}
      </Specimen>
      <Specimen label="Initials" hint="tinted fallback">
        {[
          "Acme Studio",
          "Culture Venue",
          "Member Collective",
          "Ceramics Studio",
        ].map((name, i) => (
          <span
            key={name}
            className="ss-initials"
            style={{ ["--ss-tint" as string]: `var(--color-chart-${i + 1})` }}
            role="img"
            aria-label={name}
          >
            {name
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </span>
        ))}
        <span
          className="ss-initials is-square"
          role="img"
          aria-label="Acme Studio workspace"
        >
          A
        </span>
      </Specimen>
      <Specimen label="Stack" hint="max 4 · +n overflow">
        <AvatarStack
          max={4}
          members={people.map((p) => ({
            id: p.id,
            name: p.name,
            image: personImage(p.id),
          }))}
        />
      </Specimen>
      <Specimen label="With identity" hint="name · role" stage="stack">
        <Person name="Maya Okafor" subtitle="Workspace owner" />
        <Person name="Leo Nakamura" subtitle="leo@acme.example" />
      </Specimen>
      <Specimen label="Group chip" hint="avatars · count · action">
        <span className="ss-group-chip">
          <span className="ss-group-faces">
            {people.slice(0, 3).map((p) => (
              <img
                key={p.id}
                src={personImage(p.id)}
                alt=""
                width={22}
                height={22}
              />
            ))}
          </span>
          {people.length} reviewers
          <IconChevronDown size={14} aria-hidden="true" />
        </span>
      </Specimen>
    </SpecimenSheet>
  );
}

function BadgeSpecimens() {
  return (
    <SpecimenSheet
      title="Badge specimens"
      description="Soft tinted pills carry status; counts and deltas stay small and tabular."
    >
      <Specimen label="Status pills" hint="success · info · warning · danger">
        <Pill>Complete</Pill>
        <Pill>In progress</Pill>
        <Pill>In review</Pill>
        <Pill>Overdue</Pill>
      </Specimen>
      <Specimen label="Status badge" hint="live · ring">
        <StatusBadge variant="success" live>
          Deploying
        </StatusBadge>
        <StatusBadge variant="info">Scheduled</StatusBadge>
        <StatusBadge variant="warning">Degraded</StatusBadge>
        <StatusBadge variant="error">Failed</StatusBadge>
        <StatusBadge variant="neutral">Draft</StatusBadge>
      </Specimen>
      <Specimen label="Deltas" hint="outline · soft · text">
        <DeltaBadge delta={0.082} />
        <DeltaBadge delta={-0.031} variant="soft" />
        <DeltaBadge delta={0.124} variant="text" />
        <DeltaBadge delta={0.06} invert variant="soft" />
      </Specimen>
      <Specimen label="Counts" hint="on icons · in tabs">
        <span className="ss-count-host">
          <button
            type="button"
            className="scene-button ss-btn-icon"
            aria-label="Notifications, 3 unread"
          >
            <IconBell size={16} />
          </button>
          <b aria-hidden="true">3</b>
        </span>
        <span className="ss-count-host">
          <button
            type="button"
            className="scene-button ss-btn-icon"
            aria-label="Inbox, 12 new"
          >
            <IconInbox size={16} />
          </button>
          <b aria-hidden="true">12</b>
        </span>
        <span className="ss-tab-count">
          Approvals <b>2</b>
        </span>
      </Specimen>
      <Specimen label="Tones" hint="solid · outline · soft">
        <span className="ss-badge is-solid">New</span>
        <span className="ss-badge is-outline">Beta</span>
        <span className="ss-badge is-soft">Pro plan</span>
        <span className="ss-badge is-accent">
          <IconSparkles size={12} />
          AI
        </span>
      </Specimen>
      <Specimen label="Dot labels" hint="dot · text, no fill">
        <span className="ss-dot-label" data-tone="success">
          Operational
        </span>
        <span className="ss-dot-label" data-tone="warning">
          Retrying
        </span>
        <span className="ss-dot-label" data-tone="danger">
          Outage
        </span>
        <span className="ss-dot-label">Paused</span>
      </Specimen>
    </SpecimenSheet>
  );
}

const brands = [
  { name: "Figma", icon: IconBrandFigma, color: "#a259ff" },
  { name: "GitHub", icon: IconBrandGithub, color: "#24292f" },
  { name: "Slack", icon: IconBrandSlack, color: "#4a154b" },
  { name: "Dribbble", icon: IconBrandDribbble, color: "#ea4c89" },
  { name: "LinkedIn", icon: IconBrandLinkedin, color: "#0a66c2" },
  { name: "X", icon: IconBrandX, color: "#111111" },
  { name: "YouTube", icon: IconBrandYoutube, color: "#ff0033" },
  { name: "Discord", icon: IconBrandDiscord, color: "#5865f2" },
];

function SocialSpecimens() {
  const [shared, setShared] = useState(false);
  return (
    <SpecimenSheet
      title="Brand icon specimens"
      description="Brand marks sit in neutral tiles; color is reserved for the mark itself."
    >
      <Specimen label="Tiles" hint="brand color · 36px" span={2}>
        {brands.map(({ name, icon: Icon, color }) => (
          <span
            key={name}
            className="ss-brand-tile"
            title={name}
            style={{ ["--ss-brand" as string]: color }}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="sr-only">{name}</span>
          </span>
        ))}
      </Specimen>
      <Specimen label="Monochrome" hint="currentColor · muted">
        {brands.slice(0, 5).map(({ name, icon: Icon }) => (
          <Icon
            key={name}
            size={20}
            className="ss-mono-icon"
            aria-label={name}
          />
        ))}
      </Specimen>
      <Specimen label="Sign in" hint="provider buttons" stage="stack">
        <button type="button" className="scene-button ss-provider">
          <IconBrandGoogle size={16} />
          Continue with Google
        </button>
        <button type="button" className="scene-button ss-provider">
          <IconBrandGithub size={16} />
          Continue with GitHub
        </button>
      </Specimen>
      <Specimen label="Share" hint="icon buttons · copy state">
        {brands.slice(4, 6).map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            className="scene-button ss-btn-icon"
            aria-label={`Share on ${name}`}
          >
            <Icon size={16} />
          </button>
        ))}
        <button
          type="button"
          className="scene-button"
          onClick={() => setShared(true)}
        >
          {shared ? <IconCheck size={16} /> : <IconShare size={16} />}
          {shared ? "Link copied" : "Copy link"}
        </button>
      </Specimen>
      <Specimen
        label="Connected account"
        hint="mark · handle · status"
        stage="fill"
      >
        <span className="ss-account">
          <span
            className="ss-brand-tile is-sm"
            style={{ ["--ss-brand" as string]: "#24292f" }}
          >
            <IconBrandGithub size={16} aria-hidden="true" />
          </span>
          <span>
            <strong>acme-studio</strong>
            <small>GitHub · 14 repositories</small>
          </span>
          <span className="ss-dot-label" data-tone="success">
            Connected
          </span>
        </span>
      </Specimen>
    </SpecimenSheet>
  );
}

const payBrands = [
  { name: "Visa", icon: IconBrandVisa, color: "#1a1f71" },
  { name: "Mastercard", icon: IconBrandMastercard, color: "#eb001b" },
  { name: "PayPal", icon: IconBrandPaypal, color: "#003087" },
  { name: "Stripe", icon: IconBrandStripe, color: "#635bff" },
  { name: "Apple Pay", icon: IconBrandApple, color: "#111111" },
  { name: "Google Pay", icon: IconBrandGoogle, color: "#4285f4" },
];

function PaymentSpecimens() {
  const [method, setMethod] = useState("visa");
  return (
    <SpecimenSheet
      title="Payment specimens"
      description="Card marks, saved methods and payment states for client invoices."
    >
      <Specimen label="Card marks" hint="48 × 32 chips" span={2}>
        {payBrands.map(({ name, icon: Icon, color }) => (
          <span
            key={name}
            className="ss-pay-chip"
            style={{ ["--ss-brand" as string]: color }}
          >
            <Icon size={20} aria-hidden="true" />
            <small>{name}</small>
          </span>
        ))}
      </Specimen>
      <Specimen label="Card" hint="saved method preview">
        <span
          className="ss-card"
          role="img"
          aria-label="Visa card ending 4821, expires 08/28"
        >
          <span className="ss-card-top">
            <b>Acme Studio</b>
            <IconBrandVisa size={28} />
          </span>
          <span className="ss-card-number">•••• •••• •••• 4821</span>
          <span className="ss-card-meta">
            <span>Maya Okafor</span>
            <span>08/28</span>
          </span>
        </span>
      </Specimen>
      <Specimen
        label="Method picker"
        hint='radio · name="method"'
        span={2}
        stage="fill"
      >
        <div
          className="ss-method-list"
          role="radiogroup"
          aria-label="Payment method"
        >
          {[
            {
              id: "visa",
              icon: IconBrandVisa,
              title: "Visa ending 4821",
              meta: "Expires 08/28 · Default",
            },
            {
              id: "mc",
              icon: IconBrandMastercard,
              title: "Mastercard ending 1094",
              meta: "Expires 02/27",
            },
            {
              id: "bank",
              icon: IconBriefcase,
              title: "Bank transfer",
              meta: "USD account ending 4821",
            },
          ].map(({ id, icon: Icon, title, meta }) => (
            <label
              key={id}
              className="ss-method"
              data-checked={method === id || undefined}
            >
              <input
                type="radio"
                name="ss-method"
                value={id}
                checked={method === id}
                onChange={() => setMethod(id)}
              />
              <span className="ss-method-icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{meta}</small>
              </span>
              {method === id && (
                <IconCircleCheck
                  size={18}
                  className="ss-method-check"
                  aria-hidden="true"
                />
              )}
            </label>
          ))}
        </div>
      </Specimen>
      <Specimen
        label="Payment states"
        hint="paid · pending · failed"
        stage="stack"
      >
        <span className="ss-pay-row">
          <span>INV-2041</span>
          <b>$4,200.00</b>
          <Pill>Paid</Pill>
        </span>
        <span className="ss-pay-row">
          <span>INV-2042</span>
          <b>$1,850.00</b>
          <Pill>Pending</Pill>
        </span>
        <span className="ss-pay-row">
          <span>INV-2043</span>
          <b>$620.00</b>
          <Pill>Failed</Pill>
        </span>
      </Specimen>
    </SpecimenSheet>
  );
}

const marketFlags = [
  ["🇬🇧", "United Kingdom", "GBP", "Europe/London", "09:41"],
  ["🇺🇸", "United States", "USD", "America/New_York", "04:41"],
  ["🇩🇪", "Germany", "EUR", "Europe/Berlin", "10:41"],
  ["🇯🇵", "Japan", "JPY", "Asia/Tokyo", "18:41"],
  ["🇨🇳", "China", "CNY", "Asia/Shanghai", "17:41"],
  ["🇧🇷", "Brazil", "BRL", "America/Sao_Paulo", "06:41"],
] as const;

function FlagSpecimens() {
  const [language, setLanguage] = useState("en");
  return (
    <SpecimenSheet
      title="Flag specimens"
      description="Flags are decoration: always pair them with the country or language name."
    >
      <Specimen label="Sizes" hint="16 · 20 · 28 · 40">
        {[16, 20, 28, 40].map((size) => (
          <span
            key={size}
            className="ss-flag"
            style={{ fontSize: size }}
            role="img"
            aria-label="United Kingdom"
          >
            🇬🇧
          </span>
        ))}
      </Specimen>
      <Specimen label="Tiles" hint="round · rounded">
        {marketFlags.slice(0, 5).map(([flag, name], i) => (
          <span
            key={name}
            className={cn("ss-flag-tile", i % 2 && "is-round")}
            role="img"
            aria-label={name}
          >
            {flag}
          </span>
        ))}
      </Specimen>
      <Specimen label="Currency chips" hint="flag · code">
        {marketFlags.slice(0, 4).map(([flag, name, currency]) => (
          <span key={currency} className="ss-tag" title={name}>
            <span aria-hidden="true">{flag}</span>
            {currency}
          </span>
        ))}
      </Specimen>
      <Specimen
        label="Market list"
        hint="flag · name · local time"
        span={2}
        stage="fill"
      >
        <ul className="ss-market-list">
          {marketFlags.map(([flag, name, currency, zone, time]) => (
            <li key={name}>
              <span className="ss-flag-tile is-sm" aria-hidden="true">
                {flag}
              </span>
              <span>
                <strong>{name}</strong>
                <small>
                  {zone} · {currency}
                </small>
              </span>
              <span className="ss-market-time">
                <IconClock size={13} aria-hidden="true" />
                {time}
              </span>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Language switch" hint="segmented · flags">
        <SegmentedControl
          aria-label="Portal language"
          value={language}
          onValueChange={setLanguage}
          options={[
            { value: "en", label: "🇬🇧 EN" },
            { value: "de", label: "🇩🇪 DE" },
            { value: "ja", label: "🇯🇵 JA" },
          ]}
        />
      </Specimen>
    </SpecimenSheet>
  );
}

const galleryIcons = [
  ["Home", IconHome],
  ["Projects", IconBriefcase],
  ["Files", IconFolder],
  ["Docs", IconFileText],
  ["Inbox", IconMail],
  ["Team", IconUsers],
  ["Calendar", IconCalendar],
  ["Reports", IconChartBar],
  ["Comments", IconMessageCircle],
  ["Upload", IconUpload],
  ["Cloud", IconCloud],
  ["Database", IconDatabase],
  ["Security", IconLock],
  ["Launch", IconRocket],
  ["Automate", IconBolt],
  ["Favorite", IconStar],
] as const;

const tileTones = [
  ["oklch(0.74 0.14 248)", "oklch(0.58 0.2 260)"],
  ["oklch(0.86 0.15 88)", "oklch(0.75 0.17 65)"],
  ["oklch(0.8 0.12 195)", "oklch(0.64 0.13 210)"],
  ["oklch(0.88 0.18 128)", "oklch(0.72 0.19 140)"],
  ["oklch(0.74 0.15 295)", "oklch(0.56 0.22 290)"],
  ["oklch(0.76 0.15 12)", "oklch(0.6 0.21 15)"],
];

function IconSpecimens() {
  return (
    <SpecimenSheet
      title="Icon specimens"
      description="Tabler Icons at 14–20px with a 1.75 stroke; gradients only inside small tiles."
    >
      <Specimen
        label="Gallery"
        hint="@tabler/icons-react"
        span="full"
        stage="fill"
      >
        <ul className="ss-icon-gallery">
          {galleryIcons.map(([name, Icon]) => (
            <li key={name}>
              <Icon size={20} stroke={1.75} aria-hidden="true" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Sizes" hint="14 · 16 · 20 · 24">
        {[14, 16, 20, 24].map((size) => (
          <SpecimenState key={size} label={`${size}`}>
            <IconSparkles size={size} stroke={1.75} aria-hidden="true" />
          </SpecimenState>
        ))}
      </Specimen>
      <Specimen label="Stroke" hint="1.25 · 1.75 · 2.25">
        {[1.25, 1.75, 2.25].map((stroke) => (
          <SpecimenState key={stroke} label={`${stroke}`}>
            <IconRocket size={24} stroke={stroke} aria-hidden="true" />
          </SpecimenState>
        ))}
      </Specimen>
      <Specimen label="Tiles" hint="gradient · 28px">
        {galleryIcons.slice(1, 7).map(([name, Icon], i) => (
          <span
            key={name}
            className="ss-icon-tile"
            style={{
              backgroundImage: `linear-gradient(180deg, ${tileTones[i][0]}, ${tileTones[i][1]})`,
            }}
            role="img"
            aria-label={name}
          >
            <Icon size={16} aria-hidden="true" />
          </span>
        ))}
      </Specimen>
    </SpecimenSheet>
  );
}

const tokenSwatches = [
  ["Background", "--background"],
  ["Card", "--card"],
  ["Muted", "--muted"],
  ["Border", "--border"],
  ["Foreground", "--foreground"],
  ["Muted text", "--muted-foreground"],
  ["Primary", "--primary"],
  ["Success", "--success"],
  ["Warning", "--warning"],
  ["Destructive", "--destructive"],
] as const;

function ColorSpecimens() {
  return (
    <SpecimenSheet
      title="Color specimens"
      description="Every surface reads from a theme token, so the customizer restyles all of it."
    >
      <Specimen
        label="Semantic tokens"
        hint="hsl(var(--token))"
        span="full"
        stage="fill"
      >
        <ul className="ss-swatches">
          {tokenSwatches.map(([name, token]) => (
            <li key={token}>
              <span style={{ background: `hsl(var(${token}))` }} />
              <strong>{name}</strong>
              <code>{token}</code>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen
        label="Data series"
        hint="--color-chart-1…5"
        span={2}
        stage="fill"
      >
        <div className="ss-series">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} style={{ background: `var(--color-chart-${n})` }}>
              <b>{n}</b>
            </span>
          ))}
        </div>
      </Specimen>
      <Specimen label="Primary ramp" hint="color-mix 8 → 100%" stage="fill">
        <div className="ss-ramp">
          {[8, 16, 28, 44, 64, 82, 100].map((pct) => (
            <span
              key={pct}
              title={`${pct}%`}
              style={{
                background: `color-mix(in oklab, hsl(var(--primary)) ${pct}%, hsl(var(--card)))`,
              }}
            />
          ))}
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function PatternSpecimens() {
  return (
    <SpecimenSheet
      title="Pattern specimens"
      description="Quiet textures for covers and empty states; all draw in currentColor."
    >
      {(
        [
          ["Dots", "radial-gradient · 14px"],
          ["Grid", "linear-gradient · 20px"],
          ["Hatch", "135° · waiting fill"],
          ["Stripes", "90° · 6px"],
          ["Glow", "radial · accent"],
          ["Topography", "conic · accent"],
        ] as const
      ).map(([name, hint]) => (
        <Specimen key={name} label={name} hint={hint} stage="fill">
          <span
            className="ss-pattern"
            data-pattern={name.toLowerCase()}
            role="img"
            aria-label={`${name} pattern`}
          />
        </Specimen>
      ))}
    </SpecimenSheet>
  );
}

function TabSpecimen({
  variant,
  items,
  label,
}: {
  variant: "underline" | "pills" | "vertical";
  items: { value: string; label: string; count?: number; icon?: ReactNode }[];
  label: string;
}) {
  const [value, setValue] = useState(items[0].value);
  return (
    <div
      className={cn("ss-tabs", `is-${variant}`)}
      role="group"
      aria-label={label}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={value === item.value}
          onClick={() => setValue(item.value)}
        >
          {item.icon}
          {item.label}
          {item.count !== undefined && <b>{item.count}</b>}
        </button>
      ))}
    </div>
  );
}

function TabsSpecimens() {
  return (
    <SpecimenSheet
      title="Tab specimens"
      description="Underline tabs for page sections, segmented for views, pills for filters."
    >
      <Specimen label="Underline" hint="page sections" stage="fill">
        <TabSpecimen
          variant="underline"
          label="Project sections"
          items={[
            { value: "brief", label: "Brief" },
            { value: "files", label: "Files", count: 12 },
            { value: "activity", label: "Activity" },
          ]}
        />
      </Specimen>
      <Specimen label="Segmented" hint="views">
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
      <Specimen label="Pills" hint="filters · counts">
        <TabSpecimen
          variant="pills"
          label="Request filters"
          items={[
            { value: "all", label: "All", count: 14 },
            { value: "open", label: "Open", count: 2 },
            { value: "done", label: "Done" },
          ]}
        />
      </Specimen>
      <Specimen label="Vertical" hint="settings navigation" stage="fill">
        <TabSpecimen
          variant="vertical"
          label="Settings sections"
          items={[
            {
              value: "general",
              label: "General",
              icon: <IconSettings size={15} />,
            },
            {
              value: "members",
              label: "Members",
              icon: <IconUsers size={15} />,
              count: 12,
            },
            {
              value: "billing",
              label: "Billing",
              icon: <IconCreditCard size={15} />,
            },
          ]}
        />
      </Specimen>
      <Specimen label="With icons" hint="icon · label" stage="fill">
        <TabSpecimen
          variant="underline"
          label="Workspace areas"
          items={[
            { value: "home", label: "Home", icon: <IconHome size={15} /> },
            {
              value: "inbox",
              label: "Inbox",
              icon: <IconInbox size={15} />,
              count: 3,
            },
            {
              value: "reports",
              label: "Reports",
              icon: <IconChartBar size={15} />,
            },
          ]}
        />
      </Specimen>
      <Specimen
        label="Disabled & overflow"
        hint="aria-disabled · scroll"
        stage="fill"
      >
        <div
          className="ss-tabs is-underline is-scroll"
          role="group"
          aria-label="Release channels"
        >
          {["Preview", "Staging", "Production", "Archive", "Audit"].map(
            (item, i) => (
              <button
                key={item}
                type="button"
                aria-pressed={i === 0}
                disabled={item === "Production"}
              >
                {item}
              </button>
            ),
          )}
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function AccordionSpecimens() {
  const faq = [
    [
      "Can guests see other projects?",
      "No. Guests only see the deliverables shared with them through a review link.",
    ],
    [
      "How long are files kept?",
      "Source files stay for the life of the workspace; previews are rebuilt on demand.",
    ],
    [
      "Who can archive a project?",
      "Project owners and workspace admins. Archived projects can be restored.",
    ],
  ];
  return (
    <SpecimenSheet
      title="Accordion specimens"
      description="Native details and summary: keyboard and screen-reader support for free."
      columns={2}
    >
      <Specimen label="Bordered" hint="one panel open" stage="fill">
        <div className="ss-accordion">
          {faq.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <IconChevronDown size={16} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Specimen>
      <Specimen label="Separated" hint="cards · gap 8" stage="fill">
        <div className="ss-accordion is-separated">
          {faq.map(([q, a], i) => (
            <details key={q} open={i === 1}>
              <summary>
                {q}
                <IconChevronDown size={16} aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Specimen>
      <Specimen label="With icons & meta" hint="icon tile · count" stage="fill">
        <div className="ss-accordion is-flush">
          {(
            [
              ["Brand guidelines", "8 files", IconFileText],
              ["Master artwork", "3 files", IconPalette],
              ["Digital exports", "24 files", IconFolder],
            ] as const
          ).map(([title, meta, Icon], i) => (
            <details key={title} open={i === 0}>
              <summary>
                <span className="ss-acc-icon">
                  <Icon size={15} aria-hidden="true" />
                </span>
                {title}
                <small>{meta}</small>
                <IconChevronDown size={16} aria-hidden="true" />
              </summary>
              <p>Approved in review round 3 · Exported as PDF, SVG and PNG.</p>
            </details>
          ))}
        </div>
      </Specimen>
      <Specimen label="Plus / minus" hint="FAQ style" stage="fill">
        <div className="ss-accordion is-plus">
          {faq.slice(0, 2).map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <IconPlus size={15} className="is-closed" aria-hidden="true" />
                <IconMinus size={15} className="is-open" aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function pageWindow(page: number, total: number) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const list = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  list.forEach((p, i) => {
    if (i && p - list[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

function PaginationSpecimens() {
  const [page, setPage] = useState(4);
  const [simple, setSimple] = useState(2);
  const [loaded, setLoaded] = useState(12);
  const [slide, setSlide] = useState(1);
  const total = 12;
  return (
    <SpecimenSheet
      title="Pagination specimens"
      description="Numbered for registers, simple for feeds, load more for galleries."
      columns={2}
    >
      <Specimen label="Numbered" hint="window · ellipsis">
        <nav className="ss-pager" aria-label="Numbered pagination">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <IconChevronLeft size={15} />
          </button>
          {pageWindow(page, total).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={page === total}
            onClick={() => setPage(page + 1)}
          >
            <IconChevronRight size={15} />
          </button>
        </nav>
      </Specimen>
      <Specimen label="Simple" hint="previous · status · next">
        <nav className="ss-pager-simple" aria-label="Simple pagination">
          <button
            type="button"
            className="scene-button ss-btn-sm"
            disabled={simple === 1}
            onClick={() => setSimple(simple - 1)}
          >
            <IconChevronLeft size={14} />
            Previous
          </button>
          <span>
            Page <b>{simple}</b> of 8
          </span>
          <button
            type="button"
            className="scene-button ss-btn-sm"
            disabled={simple === 8}
            onClick={() => setSimple(simple + 1)}
          >
            Next
            <IconChevronRight size={14} />
          </button>
        </nav>
      </Specimen>
      <Specimen label="Compact" hint="rows per page · range" stage="fill">
        <div className="ss-pager-compact">
          <label>
            Rows
            <select className="ss-input native-select" defaultValue="25">
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
          </label>
          <span>51–75 of 286</span>
          <span
            className="ss-btn-group"
            role="group"
            aria-label="Page navigation"
          >
            <button
              type="button"
              className="scene-button ss-btn-icon ss-btn-sm"
              aria-label="Previous page"
            >
              <IconChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="scene-button ss-btn-icon ss-btn-sm"
              aria-label="Next page"
            >
              <IconChevronRight size={14} />
            </button>
          </span>
        </div>
      </Specimen>
      <Specimen label="Load more & dots" hint="feeds · carousels" stage="stack">
        <div className="ss-load-more">
          <span>
            Showing <b>{loaded}</b> of 48 assets
          </span>
          <span className="ss-meter-track">
            <i style={{ width: `${(loaded / 48) * 100}%` }} />
          </span>
          <button
            type="button"
            className="scene-button ss-btn-sm"
            disabled={loaded >= 48}
            onClick={() => setLoaded(Math.min(48, loaded + 12))}
          >
            {loaded >= 48 ? "All assets loaded" : "Load 12 more"}
          </button>
        </div>
        <div className="ss-dots" role="group" aria-label="Slides">
          {[0, 1, 2, 3, 4].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-pressed={slide === i}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>
      </Specimen>
    </SpecimenSheet>
  );
}

function TableSpecimens() {
  return (
    <SpecimenSheet
      title="Table cell specimens"
      description="The cell types a register is built from: text, people, status, numbers, actions."
      columns={4}
    >
      <Specimen label="Primary text" hint="title · secondary" stage="stack">
        <span className="ss-cell-text">
          <strong>Visitor experience</strong>
          <small>Culture venue</small>
        </span>
      </Specimen>
      <Specimen label="Person" hint="avatar · name">
        <Person name="June Park" subtitle="Brand design" />
      </Specimen>
      <Specimen label="Status" hint="soft pill">
        <Pill>In review</Pill>
      </Specimen>
      <Specimen label="Amount" hint="tabular · end aligned" stage="stack">
        <span className="ss-cell-num">
          <b>$48,200.00</b>
          <DeltaBadge delta={0.042} variant="text" />
        </span>
      </Specimen>
      <Specimen label="Progress" hint="bar · percent" stage="stack">
        <span className="ss-cell-progress">
          <span className="ss-meter-track">
            <i data-tone="info" style={{ width: "68%" }} />
          </span>
          <b>68%</b>
        </span>
      </Specimen>
      <Specimen label="Sort header" hint="aria-sort">
        <span className="ss-th is-sorted">
          Budget
          <IconSortAscending size={14} aria-hidden="true" />
        </span>
        <span className="ss-th">
          Delivery
          <IconArrowsSort size={14} aria-hidden="true" />
        </span>
      </Specimen>
      <Specimen label="Row actions" hint="ghost icon · menu">
        <button type="button" className="scene-button ss-btn-sm">
          Open
        </button>
        <button
          type="button"
          className="scene-button ss-btn-icon ss-btn-sm"
          aria-label="Archive"
        >
          <IconArchive size={14} />
        </button>
        <button
          type="button"
          className="scene-button ss-btn-icon ss-btn-sm"
          aria-label="More actions"
        >
          <IconDots size={14} />
        </button>
      </Specimen>
      <Specimen label="Empty row" hint="search with no results" stage="stack">
        <span className="ss-cell-empty">
          <IconSearch size={16} aria-hidden="true" />
          No projects match “kiosk”.
        </span>
      </Specimen>
    </SpecimenSheet>
  );
}

function ListSpecimens() {
  return (
    <SpecimenSheet
      title="List specimens"
      description="Rows share one rhythm: 44px minimum, hairline dividers, meta on the end."
    >
      <Specimen label="Simple" hint="text · meta" stage="fill">
        <ul className="ss-list">
          {[
            ["Brand guidelines.pdf", "4.2 MB"],
            ["Master artwork.svg", "860 KB"],
            ["Exports.zip", "38 MB"],
          ].map(([a, b]) => (
            <li key={a}>
              <span>{a}</span>
              <small>{b}</small>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="People" hint="avatar · role · status" stage="fill">
        <ul className="ss-list">
          {team.slice(0, 3).map((p, i) => (
            <li key={p.id}>
              <Person name={p.name} subtitle={p.discipline} />
              <span
                className="ss-dot-label"
                data-tone={i === 2 ? undefined : "success"}
              >
                {i === 2 ? "Away" : "Online"}
              </span>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Navigation rows" hint="icon tile · chevron" stage="fill">
        <ul className="ss-list is-nav">
          {(
            [
              ["Members", "12 people", IconUsers],
              ["Billing", "Studio plan", IconCreditCard],
              ["Security", "2FA required", IconLock],
            ] as const
          ).map(([title, meta, Icon]) => (
            <li key={title}>
              <a href="#/settings">
                <span className="ss-acc-icon">
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span>{title}</span>
                <small>{meta}</small>
                <IconChevronRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Ranked" hint="value · share bar" stage="fill">
        <ul className="ss-list is-ranked">
          {[
            ["Culture venue", 48200, 100],
            ["Member collective", 31600, 66],
            ["Ceramics studio", 18900, 39],
          ].map(([name, value, pct]) => (
            <li
              key={name as string}
              style={{ ["--ss-share" as string]: `${pct}%` }}
            >
              <span>{name}</span>
              <b>${(value as number).toLocaleString("en-US")}</b>
            </li>
          ))}
        </ul>
      </Specimen>
      <Specimen label="Description" hint="term · value" stage="fill">
        <DetailList
          items={[
            { id: "owner", label: "Owner", value: "Maya Okafor" },
            { id: "client", label: "Client", value: "Culture venue" },
            { id: "due", label: "Delivery", value: "Oct 09" },
          ]}
        />
      </Specimen>
      <Specimen label="Timeline" hint="dot · time" stage="fill">
        <ol className="ss-timeline">
          <li>
            <b>Concept approved</b>
            <small>Sep 21 · Maya</small>
          </li>
          <li>
            <b>Map labels updated</b>
            <small>Sep 22 · Ines</small>
          </li>
          <li className="is-next">
            <b>Arrival test</b>
            <small>Sep 25 · 6 visitors</small>
          </li>
        </ol>
      </Specimen>
    </SpecimenSheet>
  );
}

function NavigationSpecimens() {
  const [active, setActive] = useState("Projects");
  return (
    <SpecimenSheet
      title="Navigation specimens"
      description="Where am I, where can I go: rails, breadcrumbs, tabs and the command bar."
    >
      <Specimen label="Sidebar" hint="active · counts" stage="fill">
        <nav className="ss-sidenav" aria-label="Sidebar example">
          {(
            [
              ["Overview", IconHome, undefined],
              ["Projects", IconBriefcase, 6],
              ["Inbox", IconInbox, 3],
              ["Team", IconUsers, undefined],
            ] as const
          ).map(([name, Icon, count]) => (
            <button
              key={name}
              type="button"
              aria-current={active === name ? "page" : undefined}
              onClick={() => setActive(name)}
            >
              <Icon size={16} aria-hidden="true" />
              {name}
              {count !== undefined && <b>{count}</b>}
            </button>
          ))}
        </nav>
      </Specimen>
      <Specimen label="Breadcrumb" hint="chevron separators" stage="stack">
        <nav aria-label="Breadcrumb example">
          <ol className="ss-breadcrumb">
            <li>
              <a href="#/">Workspace</a>
            </li>
            <li>
              <a href="#/cards">Projects</a>
            </li>
            <li aria-current="page">Visitor experience</li>
          </ol>
        </nav>
        <nav aria-label="Breadcrumb with home">
          <ol className="ss-breadcrumb">
            <li>
              <a href="#/" aria-label="Home">
                <IconHome size={14} />
              </a>
            </li>
            <li>
              <a href="#/settings">Settings</a>
            </li>
            <li aria-current="page">Members</li>
          </ol>
        </nav>
      </Specimen>
      <Specimen label="Command bar" hint="search · shortcut">
        <span className="ss-command">
          <IconSearch size={15} aria-hidden="true" />
          Search or jump to…
          <kbd className="ss-kbd">⌘K</kbd>
        </span>
      </Specimen>
      <Specimen
        label="Top bar"
        hint="brand · links · account"
        span={2}
        stage="fill"
      >
        <div className="ss-topbar">
          <span className="ss-topbar-brand">
            <span
              className="workspace-sidebar-switcher-mark"
              aria-hidden="true"
            >
              A
            </span>
            Acme Studio
          </span>
          <TabSpecimen
            variant="pills"
            label="Top bar sections"
            items={[
              { value: "work", label: "Work" },
              { value: "clients", label: "Clients" },
              { value: "reports", label: "Reports" },
            ]}
          />
          <span className="ss-topbar-end">
            <button
              type="button"
              className="scene-button ss-btn-icon ss-btn-sm"
              aria-label="Notifications"
            >
              <IconBell size={15} />
            </button>
            <img
              className="ss-avatar"
              src={personImage("maya")}
              alt="Maya Okafor"
              width={28}
              height={28}
            />
          </span>
        </div>
      </Specimen>
      <Specimen label="Steps" hint="wizard progress" stage="fill">
        <Steps steps={["Details", "Team", "Review"]} current={1} />
      </Specimen>
    </SpecimenSheet>
  );
}

export function ProjectMembers() {
  const [members, setMembers] = useState(team.slice(0, 4).map((p) => p.id));
  const [query, setQuery] = useState("");
  const selected = team.filter((p) => members.includes(p.id));
  return (
    <Scene
      id="avatars"
      title="Avatars"
      description="Sizes, presence, initials and stacks, then managing a real project team."
      actions={<Go to="/users">Workspace directory</Go>}
    >
      <AvatarSpecimens />
      <InContext
        title="Project team"
        description="Visitor experience · Manage the people who can contribute to this project."
      />
      <div className="scene-product-grid">
        <SceneCard
          title="Contributors"
          description={`${members.length} people have project access`}
          action={
            <AvatarStack
              members={selected.map((p) => ({
                id: p.id,
                name: p.name,
                image: `/assets/overtrue/people/${p.id}.svg`,
              }))}
            />
          }
        >
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Find a teammate"
          />
          <div className="scene-record-list">
            {team
              .filter((p) =>
                `${p.name} ${p.discipline}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((p) => (
                <div key={p.id}>
                  <Person name={p.name} subtitle={p.discipline} />
                  <button
                    className="scene-button"
                    aria-pressed={members.includes(p.id)}
                    onClick={() =>
                      setMembers((current) =>
                        current.includes(p.id)
                          ? current.filter((id) => id !== p.id)
                          : [...current, p.id],
                      )
                    }
                  >
                    {members.includes(p.id) ? "Remove" : "Add to project"}
                  </button>
                </div>
              ))}
          </div>
        </SceneCard>
        <aside className="scene-product-aside">
          <SceneCard title="Project access">
            <p>
              Contributors can edit files, comment on work, and update assigned
              tasks.
            </p>
            <DetailList
              items={[
                { id: "owner", label: "Project owner", value: "Maya Okafor" },
                { id: "visibility", label: "Visibility", value: "Invite only" },
                {
                  id: "guests",
                  label: "Client guests",
                  value: "Review links only",
                },
              ]}
            />
            <Go to="/settings">Workspace permissions</Go>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function StatusRegister() {
  const { projects } = useWorkData();
  const [filter, setFilter] = useState("All projects");
  const statuses = [...new Set(projects.map((p) => p.status))];
  const visible = projects.filter(
    (p) => filter === "All projects" || p.status === filter,
  );
  return (
    <Scene
      id="badges"
      title="Badges"
      description="Status pills, counts and deltas, then project health across the studio."
      actions={<Go to="/tasks">Open work board</Go>}
    >
      <BadgeSpecimens />
      <InContext
        title="Delivery status"
        description="Review project health and open the work that needs attention."
      />
      <div className="scene-page-tabs">
        <FilterTabs
          items={["All projects", ...statuses]}
          value={filter}
          onChange={setFilter}
        />
      </div>
      <div className="scene-product-grid">
        <SceneCard
          title={`${visible.length} projects`}
          className="scene-table-card"
        >
          <div
            className="scene-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Scrollable records"
          >
            <table className="scene-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Milestone</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <a href={`#/datagrid?project=${p.id}`}>{p.name}</a>
                      <small>{p.client}</small>
                    </td>
                    <td>{p.owner}</td>
                    <td>
                      <Pill>{p.status}</Pill>
                    </td>
                    <td>{p.due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SceneCard>
        <SceneCard title="Status definitions">
          <div className="scene-note-list">
            {[
              [
                "In progress",
                "Work is underway with an agreed scope and owner.",
              ],
              [
                "In review",
                "Feedback or approval is needed before the next milestone.",
              ],
              ["Planned", "Scope is agreed; the team has not started yet."],
              ["Complete", "The final handover is accepted."],
            ].map(([status, copy]) => (
              <div key={status}>
                <Pill>{status}</Pill>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </SceneCard>
      </div>
    </Scene>
  );
}

export function WorkspaceConnections({ id = "social-icons" }: { id?: string }) {
  const payments = id === "payment-providers";
  const [connections, setConnections] = useState<Integration[]>(
    payments
      ? [
          {
            id: "card",
            name: "Card payments",
            description: "Accept invoice payments by credit or debit card.",
            connected: true,
            account: "Test account · USD",
            icon: <IconCreditCard />,
          },
          {
            id: "bank",
            name: "Bank transfer",
            description: "Include transfer instructions on approved invoices.",
            connected: true,
            account: "USD account ending 4821",
          },
          {
            id: "wallet",
            name: "Digital wallets",
            description: "Offer supported wallets at checkout.",
            connected: false,
          },
        ]
      : [
          {
            id: "figma",
            name: "Figma",
            description:
              "Attach design files and review links to project work.",
            connected: true,
            account: "Acme Studio",
            icon: <IconBrandFigma />,
          },
          {
            id: "github",
            name: "GitHub",
            description: "Link pull requests and releases to delivery tasks.",
            connected: true,
            account: "acme-studio",
            icon: <IconBrandGithub />,
          },
          {
            id: "slack",
            name: "Slack",
            description: "Send project activity to a shared team channel.",
            connected: false,
            icon: <IconBrandSlack />,
          },
        ],
  );
  return (
    <Scene
      id={id}
      title={payments ? "Payment providers" : "Social icons"}
      description={
        payments
          ? "Card marks, saved methods and payment states, then the invoice settings."
          : "Brand tiles, provider buttons and accounts, then the apps connected to Acme."
      }
    >
      {payments ? <PaymentSpecimens /> : <SocialSpecimens />}
      <InContext
        title={payments ? "Payment methods" : "Connected apps"}
        description={
          payments
            ? "Configure the options shown on client invoices."
            : "Keep design, delivery, and team conversations connected."
        }
      />
      <nav className="scene-page-tabs">
        <NavLink end to="/settings">
          General
        </NavLink>
        <NavLink end to="/social-icons">
          Connected apps
        </NavLink>
        <NavLink end to="/payment-providers">
          Payments
        </NavLink>
      </nav>
      <div className="scene-product-grid">
        <IntegrationList
          integrations={connections}
          onConnectionChange={(key, connected) =>
            setConnections((items) =>
              items.map((item) =>
                item.id === key ? { ...item, connected } : item,
              ),
            )
          }
        />
        <aside className="scene-product-aside">
          <SceneCard
            title={payments ? "Settlement details" : "Connection permissions"}
          >
            <DetailList
              items={
                payments
                  ? [
                      { id: "currency", label: "Currency", value: "USD" },
                      {
                        id: "schedule",
                        label: "Payout schedule",
                        value: "Weekly",
                      },
                      { id: "mode", label: "Environment", value: "Test mode" },
                    ]
                  : [
                      {
                        id: "owner",
                        label: "Managed by",
                        value: "Workspace admins",
                      },
                      {
                        id: "access",
                        label: "Project access",
                        value: "Selected projects",
                      },
                      {
                        id: "mode",
                        label: "Environment",
                        value: "Demo connections",
                      },
                    ]
              }
            />
            <p>
              {payments
                ? "These payment settings are a local preview. No payment processor is connected."
                : "Connection changes are saved for this page preview. No external accounts are linked."}
            </p>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const regions = [
  {
    id: "gb",
    name: "United Kingdom",
    flag: "🇬🇧",
    zone: "Europe/London",
    currency: "GBP",
    language: "English",
    enabled: true,
  },
  {
    id: "us",
    name: "United States",
    flag: "🇺🇸",
    zone: "America/New_York",
    currency: "USD",
    language: "English",
    enabled: true,
  },
  {
    id: "de",
    name: "Germany",
    flag: "🇩🇪",
    zone: "Europe/Berlin",
    currency: "EUR",
    language: "German",
    enabled: true,
  },
  {
    id: "jp",
    name: "Japan",
    flag: "🇯🇵",
    zone: "Asia/Tokyo",
    currency: "JPY",
    language: "Japanese",
    enabled: false,
  },
  {
    id: "cn",
    name: "China",
    flag: "🇨🇳",
    zone: "Asia/Shanghai",
    currency: "CNY",
    language: "Chinese",
    enabled: false,
  },
];
export function RegionalSettings() {
  const [markets, setMarkets] = useState(regions);
  const [defaultMarket, setDefaultMarket] = useState("gb");
  const [saved, setSaved] = useState("");
  return (
    <Scene
      id="flags"
      title="Flags"
      description="Flag sizes, tiles and market rows, then the regions your portal supports."
    >
      <FlagSpecimens />
      <InContext
        title="Regions & languages"
        description="Set the markets available to your client portal."
      />
      <div className="scene-product-grid">
        <SceneCard
          title="Supported markets"
          description="Enable a market before choosing it as the default."
        >
          <div className="scene-record-list">
            {markets.map((m) => (
              <div key={m.id}>
                <span className="scene-country" aria-hidden="true">
                  {m.flag}
                </span>
                <div className="scene-record-copy">
                  <strong>{m.name}</strong>
                  <small>
                    {m.language} · {m.currency}
                  </small>
                </div>
                <label className="scene-toggle-row">
                  <span className="sr-only">Enable {m.name}</span>
                  <input
                    type="checkbox"
                    checked={m.enabled}
                    disabled={m.id === defaultMarket}
                    onChange={(e) => {
                      setSaved("");
                      setMarkets((items) =>
                        items.map((item) =>
                          item.id === m.id
                            ? { ...item, enabled: e.target.checked }
                            : item,
                        ),
                      );
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        </SceneCard>
        <SceneCard title="Portal defaults">
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved("Regional preferences saved in this preview.");
            }}
          >
            <label>
              Default market
              <select
                value={defaultMarket}
                onChange={(e) => {
                  setDefaultMarket(e.target.value);
                  setSaved("");
                }}
              >
                {markets
                  .filter((m) => m.enabled)
                  .map((m) => (
                    <option value={m.id} key={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            </label>
            <DetailList
              items={[
                {
                  id: "zone",
                  label: "Time zone",
                  value: markets.find((m) => m.id === defaultMarket)?.zone,
                },
                {
                  id: "date",
                  label: "Date format",
                  value: defaultMarket === "us" ? "MM/DD/YYYY" : "DD/MM/YYYY",
                },
              ]}
            />
            <Action type="submit" primary>
              Save preferences
            </Action>
            <p role="status">{saved}</p>
          </form>
        </SceneCard>
      </div>
    </Scene>
  );
}

const workspaceIcons = [
  { name: "Projects", icon: IconBriefcase },
  { name: "Files", icon: IconFolder },
  { name: "Documents", icon: IconFileText },
  { name: "Inbox", icon: IconMail },
  { name: "Team", icon: IconUsers },
  { name: "Design", icon: IconPalette },
  { name: "Workspace", icon: IconLayoutGrid },
  { name: "Settings", icon: IconSettings },
];
export function WorkspaceIdentity({ id = "icons" }: { id?: string }) {
  const [icon, setIcon] = useState("Projects");
  const [color, setColor] = useState("#4263eb");
  const [pattern, setPattern] = useState("Plain");
  const [name, setName] = useState("Visitor experience");
  const [saved, setSaved] = useState(false);
  const Icon = workspaceIcons.find((item) => item.name === icon)!.icon;
  const mode =
    id === "patterns"
      ? "Cover pattern"
      : id === "colors"
        ? "Project colors"
        : "Project identity";
  return (
    <Scene
      id={id}
      title={
        id === "patterns" ? "Patterns" : id === "colors" ? "Colors" : "Icons"
      }
      description={
        id === "patterns"
          ? "Textures for covers and empty states, then a project cover that uses them."
          : id === "colors"
            ? "Theme tokens, data series and the accent ramp, then project colors."
            : "The icon set, sizes, strokes and tiles, then a project's identity."
      }
    >
      {id === "patterns" ? (
        <PatternSpecimens />
      ) : id === "colors" ? (
        <ColorSpecimens />
      ) : (
        <IconSpecimens />
      )}
      <InContext
        title={mode}
        description="Give project spaces a recognizable identity across the workspace."
      />
      <div className="scene-product-grid">
        <SceneCard title="Appearance">
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
            onChange={() => setSaved(false)}
          >
            <SettingsSection
              title="Project name"
              description="Shown in navigation, notifications, and shared links."
            >
              <label className="scene-field">
                Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={60}
                />
              </label>
            </SettingsSection>
            <SettingsSection
              title="Project icon"
              description="Choose a symbol the team can recognize at small sizes."
            >
              <div className="scene-icon-options">
                {workspaceIcons.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    aria-label={item.name}
                    aria-pressed={icon === item.name}
                    onClick={() => {
                      setIcon(item.name);
                      setSaved(false);
                    }}
                  >
                    <item.icon size={23} />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </SettingsSection>
            <SettingsSection
              title="Accent color"
              description="Used for the project icon and cover edge."
            >
              <div className="scene-swatch-options">
                {[
                  "#4263eb",
                  "#14836b",
                  "#9b4d20",
                  "#7953ab",
                  "#b53c65",
                  "#5c6c80",
                ].map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-label={`Use ${value}`}
                    aria-pressed={color === value}
                    style={{ background: value }}
                    onClick={() => {
                      setColor(value);
                      setSaved(false);
                    }}
                  />
                ))}
              </div>
            </SettingsSection>
            {id === "patterns" && (
              <SettingsSection
                title="Cover texture"
                description="A subtle texture for this project's cover."
              >
                <FilterTabs
                  items={["Plain", "Dots", "Grid"]}
                  value={pattern}
                  onChange={(value) => {
                    setPattern(value);
                    setSaved(false);
                  }}
                />
              </SettingsSection>
            )}
            <div className="scene-actions">
              <Action type="submit" primary>
                Save appearance
              </Action>
              <span role="status">
                {saved ? "Appearance saved in this preview." : ""}
              </span>
            </div>
          </form>
        </SceneCard>
        <aside className="scene-product-aside">
          <SceneCard title="Project preview">
            <div
              className={`scene-identity-cover is-${pattern.toLowerCase()}`}
              style={{ borderTopColor: color }}
            >
              <span style={{ color }}>
                <Icon size={34} />
              </span>
            </div>
            <h3>{name || "Untitled project"}</h3>
            <p>Culture venue · Client project</p>
            <Pill>In progress</Pill>
            <div className="scene-record-list">
              <div>
                <Person name="Maya Okafor" subtitle="Project owner" />
              </div>
            </div>
          </SceneCard>
          <SceneCard title="Where it appears">
            <p>
              Your project identity appears in the sidebar, project cards, and
              activity feed. Status colors stay consistent across all projects.
            </p>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function ReviewBrief({ id = "accordion" }: { id?: string }) {
  const [tab, setTab] = useState("Brief");
  const [checks, setChecks] = useState([false, false, false]);
  const sections = [
    [
      "Objective",
      "Create a welcoming arrival journey that helps first-time visitors find the right exhibition without asking for directions.",
    ],
    [
      "Deliverables",
      "Entrance signage, a visitor map, and a reusable family of directional signs. Deliver editable source files and print-ready PDFs.",
    ],
    [
      "Review criteria",
      "Legible from five metres, readable in low light, and consistent with the venue’s existing visual identity. Test the visitor map with six first-time guests.",
    ],
    [
      "Scope & dependencies",
      "The venue team provides floor plans and confirms accessibility requirements. Fabrication and installation are outside this design scope.",
    ],
  ];
  return (
    <Scene
      id={id}
      title={id === "accordion" ? "Accordion" : "Tabs"}
      description={
        id === "accordion"
          ? "Bordered, separated and flush disclosure panels, then a project brief."
          : "Underline, segmented, pill and vertical tabs, then a project brief."
      }
      actions={<Go to="/datagrid">Project details</Go>}
    >
      {id === "accordion" ? <AccordionSpecimens /> : <TabsSpecimens />}
      <InContext
        title="Visitor experience"
        description="Project brief · Version 3 · Updated September 21, 2026"
      />
      <div className="scene-page-tabs">
        <FilterTabs
          items={["Brief", "Checklist", "Activity"]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="scene-product-grid">
        <div className="scene-product-primary">
          {tab === "Brief" ? (
            <SceneCard title="Agreed scope">
              <div className="scene-brief-sections">
                {sections.map(([title, copy], i) =>
                  id === "accordion" ? (
                    <details key={title} open={i === 0}>
                      <summary>{title}</summary>
                      <p>{copy}</p>
                    </details>
                  ) : (
                    <section key={title}>
                      <h3>{title}</h3>
                      <p>{copy}</p>
                    </section>
                  ),
                )}
              </div>
            </SceneCard>
          ) : tab === "Checklist" ? (
            <TaskChecklist
              title="Before the client review"
              items={[
                "Confirm accessibility requirements",
                "Attach concept presentation",
                "Share the review agenda",
              ].map((title, i) => ({
                id: String(i),
                title,
                checked: checks[i],
              }))}
              onCheckedChange={(key, checked) =>
                setChecks((items) =>
                  items.map((value, i) =>
                    String(i) === key ? checked : value,
                  ),
                )
              }
            />
          ) : (
            <SceneCard title="Project activity">
              <AuditTrail events={projectActivity} />
            </SceneCard>
          )}
        </div>
        <aside className="scene-product-aside">
          <SceneCard title="Review details">
            <Person name="Maya Okafor" subtitle="Project owner" />
            <DetailList
              items={[
                { id: "client", label: "Client", value: "Culture venue" },
                { id: "review", label: "Next review", value: "September 25" },
                { id: "stage", label: "Stage", value: <Pill>In review</Pill> },
              ]}
            />
            <Go to="/fullcalendar">Review schedule</Go>
          </SceneCard>
          <SceneCard title="Supporting documents">
            <div className="scene-note-list">
              {documents.slice(0, 3).map((doc, i) => (
                <div key={i}>
                  <a href={`#/prose?guide=${i}`}>{doc.title}</a>
                </div>
              ))}
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function WorkCollections({ id = "lists" }: { id?: string }) {
  const { tasks, setTasks, projects } = useWorkData();
  const [project, setProject] = useState(projects[0].client);
  const [query, setQuery] = useState("");
  const filtered = tasks.filter(
    (t) =>
      t.project === project &&
      t.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Scene
      id={id}
      title={id === "navigation" ? "Navigation" : "Lists"}
      description={
        id === "navigation"
          ? "Sidebars, breadcrumbs, tabs and the command bar, then a project explorer."
          : "Simple, people, navigation and ranked rows, then your work collections."
      }
      actions={<Go to="/cards">All projects</Go>}
    >
      {id === "navigation" ? <NavigationSpecimens /> : <ListSpecimens />}
      <InContext
        title={id === "navigation" ? "Project explorer" : "My work collections"}
        description="Browse a project and work through its next deliverables."
      />
      <div className="scene-explorer-grid">
        <SceneCard title="Projects">
          <TreeView
            nodes={projects.map((p) => ({
              id: p.client,
              label: p.name,
              icon: <IconFolder size={17} />,
              badge: tasks.filter((t) => t.project === p.client).length,
            }))}
            selected={[project]}
            onSelect={(node) => setProject(node.id)}
          />
        </SceneCard>
        <div className="scene-product-primary">
          <SceneCard
            title={projects.find((p) => p.client === project)?.name}
            action={
              <Pill>
                {filtered.length} {filtered.length === 1 ? "task" : "tasks"}
              </Pill>
            }
          >
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search project tasks"
            />
          </SceneCard>
          <TaskChecklist
            title="Deliverables"
            items={filtered.map((t) => ({
              id: t.id,
              title: t.title,
              description: t.project,
              meta: t.due,
              checked: t.status === "Complete",
            }))}
            onCheckedChange={(key, checked) =>
              setTasks((items) =>
                items.map((t) =>
                  t.id === key
                    ? { ...t, status: checked ? "Complete" : "In progress" }
                    : t,
                ),
              )
            }
          />
          <SceneCard title="Recent activity">
            <AuditTrail
              events={projectActivity.slice(0, 3)}
              label="Recent project activity"
            />
          </SceneCard>
        </div>
      </div>
    </Scene>
  );
}

export function ProjectRegister({ id = "tables" }: { id?: string }) {
  const { projects } = useWorkData();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState("name");
  const [selected, setSelected] = useState<string[]>([]);
  const rows = useMemo(
    () =>
      projects
        .filter((p) =>
          `${p.name} ${p.client}`.toLowerCase().includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "budget"
            ? b.budget - a.budget
            : a.name.localeCompare(b.name),
        ),
    [projects, query, sort],
  );
  const pageSize = id === "pagination" ? 3 : 6;
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(rows.length / pageSize) - 1),
  );
  const visible = rows.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );
  return (
    <Scene
      id={id}
      title={id === "pagination" ? "Pagination" : "Tables"}
      description={
        id === "pagination"
          ? "Numbered, simple, compact and load-more patterns, then a paged register."
          : "The cells a register is built from, then a searchable project register."
      }
      actions={
        <DownloadButton
          name="projects"
          rows={[
            ["Project", "Client", "Owner", "Budget", "Status"],
            ...rows
              .filter((p) => !selected.length || selected.includes(p.id))
              .map((p) => [
                p.name,
                p.client,
                p.owner,
                String(p.budget),
                p.status,
              ]),
          ]}
        />
      }
    >
      {id === "pagination" ? <PaginationSpecimens /> : <TableSpecimens />}
      <InContext
        title="Project register"
        description="A searchable record of project owners, budgets, and delivery dates."
      />
      <SceneCard
        title="Projects"
        description={`${rows.length} records`}
        className="scene-table-card"
      >
        <div className="scene-register-toolbar">
          <SearchField
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(0);
            }}
            placeholder="Search projects or clients"
          />
          <label>
            Sort by
            <select
              className="scene-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="name">Project name</option>
              <option value="budget">Budget · highest first</option>
            </select>
          </label>
        </div>
        <div
          className="scene-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Scrollable records"
        >
          <table className="scene-table">
            <thead>
              <tr>
                <th>
                  <span className="sr-only">Select</span>
                </th>
                <th>Project</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Budget</th>
                <th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${p.name}`}
                      checked={selected.includes(p.id)}
                      onChange={(e) =>
                        setSelected((items) =>
                          e.target.checked
                            ? [...items, p.id]
                            : items.filter((key) => key !== p.id),
                        )
                      }
                    />
                  </td>
                  <td>
                    <a href={`#/datagrid?project=${p.id}`}>{p.name}</a>
                    <small>{p.client}</small>
                  </td>
                  <td>{p.owner}</td>
                  <td>
                    <Pill>{p.status}</Pill>
                  </td>
                  <td>${p.budget.toLocaleString()}</td>
                  <td>{p.due}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={6}>No projects match “{query}”.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="scene-table-summary">
          <span>
            {rows.length ? currentPage * pageSize + 1 : 0}–
            {Math.min((currentPage + 1) * pageSize, rows.length)} of{" "}
            {rows.length}
          </span>
          <div className="scene-actions">
            <Action
              disabled={!currentPage}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </Action>
            <Action
              disabled={(currentPage + 1) * pageSize >= rows.length}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </Action>
          </div>
        </div>
      </SceneCard>
    </Scene>
  );
}
