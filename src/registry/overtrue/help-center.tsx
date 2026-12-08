"use client";

import * as React from "react";
import {
  IconArrowRight,
  IconBook,
  IconBrush,
  IconChevronDown,
  IconChevronRight,
  IconCreditCard,
  IconFileText,
  IconFolders,
  IconLifebuoy,
  IconMail,
  IconMessageCircle,
  IconPhone,
  IconRocket,
  IconSearch,
  IconUsersGroup,
  IconX,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { SearchField } from "./search-field";

export type HelpTone = "blue" | "violet" | "teal" | "amber" | "rose" | "lime";

export interface HelpTopic {
  id: string;
  title: string;
  description: string;
  /** A 16px icon, drawn in white on the gradient tile. */
  icon: React.ReactNode;
  tone?: HelpTone;
}

export interface HelpArticle {
  id: string;
  title: string;
  /** Id of the topic it belongs to. */
  topic: string;
  /** Reading time in minutes. */
  readTime: number;
  /** One line shown under the title in search results. */
  summary?: string;
  /** Listed under "Popular articles" when not searching. */
  popular?: boolean;
  href?: string;
}

export interface HelpFaq {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export type HelpChannelStatus = "online" | "away" | "offline";

export interface HelpContactChannel {
  id: string;
  kind: "chat" | "email" | "call";
  title: string;
  /** e.g. "support@acme.studio" or "Mon–Fri, 9:00–18:00 PT". */
  detail?: string;
  /** e.g. "Replies in about 2 min". */
  responseTime: string;
  status: HelpChannelStatus;
  actionLabel: string;
  href?: string;
}

export interface HelpCenterData {
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  /** Quick searches shown under the field. */
  suggestions?: string[];
  topics: HelpTopic[];
  articles: HelpArticle[];
  faqs: HelpFaq[];
  contact: {
    title: string;
    description?: string;
    channels: HelpContactChannel[];
  };
}

export interface HelpCenterProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: HelpCenterData;
  /** Called when an article without an `href` is chosen. */
  onArticleSelect?: (article: HelpArticle) => void;
  /** Called when a contact channel without an `href` is chosen. */
  onContact?: (channel: HelpContactChannel) => void;
  /** Focus the search field on ⌘K / Ctrl+K. Defaults to true. */
  shortcut?: boolean;
}

const TONES: Record<HelpTone, [string, string]> = {
  blue: ["oklch(0.74 0.14 248)", "oklch(0.58 0.2 260)"],
  violet: ["oklch(0.74 0.15 295)", "oklch(0.56 0.22 290)"],
  teal: ["oklch(0.8 0.12 195)", "oklch(0.64 0.13 210)"],
  amber: ["oklch(0.86 0.15 88)", "oklch(0.75 0.17 65)"],
  rose: ["oklch(0.76 0.15 12)", "oklch(0.6 0.21 15)"],
  lime: ["oklch(0.88 0.18 128)", "oklch(0.72 0.19 140)"],
};

const TILE =
  "grid shrink-0 place-items-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [&_svg]:drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]";

const CHANNEL_ICON = {
  chat: IconMessageCircle,
  email: IconMail,
  call: IconPhone,
} as const;

const STATUS_LABEL: Record<HelpChannelStatus, string> = {
  online: "Online",
  away: "Away",
  offline: "Offline",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const index = normalize(text).indexOf(normalize(q));
  if (index < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-[3px] bg-warning/20 px-px text-foreground">
        {text.slice(index, index + q.length)}
      </mark>
      {text.slice(index + q.length)}
    </>
  );
}

/** A support home: search, topics, popular articles, FAQ and ways to reach a person. */
export function HelpCenter({
  data,
  onArticleSelect,
  onContact,
  shortcut = true,
  className,
  ...props
}: HelpCenterProps) {
  const [query, setQuery] = React.useState("");
  const [topic, setTopic] = React.useState<string | null>(null);
  const [mac, setMac] = React.useState(true);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const contactRef = React.useRef<HTMLElement>(null);
  const id = React.useId();

  React.useEffect(() => {
    setMac(/mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent));
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const topicsById = React.useMemo(
    () => new Map(data.topics.map((t) => [t.id, t])),
    [data.topics],
  );
  const counts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const a of data.articles) map.set(a.topic, (map.get(a.topic) ?? 0) + 1);
    return map;
  }, [data.articles]);

  const q = normalize(query.trim());
  const searching = q.length > 0;
  const results = data.articles.filter((a) => {
    if (topic && a.topic !== topic) return false;
    if (!searching) return topic ? true : Boolean(a.popular);
    const haystack = normalize(
      `${a.title} ${a.summary ?? ""} ${topicsById.get(a.topic)?.title ?? ""}`,
    );
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
  const activeTopic = topic ? topicsById.get(topic) : undefined;

  const listTitle = searching
    ? `${results.length} ${results.length === 1 ? "result" : "results"}`
    : activeTopic
      ? activeTopic.title
      : "Popular articles";
  const listDescription = searching
    ? `For “${query.trim()}”${activeTopic ? ` in ${activeTopic.title}` : ""}`
    : activeTopic
      ? `${counts.get(activeTopic.id) ?? 0} articles`
      : "What other studios read this week";

  const selectTopic = (next: string) => {
    setTopic((current) => (current === next ? null : next));
  };

  const focusContact = () => {
    contactRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    contactRef.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  };

  return (
    <section
      data-slot="help-center"
      aria-label={data.title}
      className={cn(
        "@container/help flex min-w-0 flex-col gap-4 text-foreground",
        className,
      )}
      {...props}
    >
      <div
        data-slot="help-center-hero"
        className="flex flex-col items-center gap-5 rounded-2xl border bg-card px-5 py-10 text-center text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] @2xl/help:py-14"
      >
        <span
          aria-hidden="true"
          className={cn(TILE, "size-10 rounded-xl [&_svg]:size-5")}
          style={{ backgroundImage: `linear-gradient(180deg, ${TONES.blue[0]}, ${TONES.blue[1]})` }}
        >
          <IconLifebuoy stroke={2} />
        </span>
        <div className="flex max-w-xl flex-col gap-1.5">
          <h2 className="text-2xl font-medium tracking-tight @2xl/help:text-[28px]">
            {data.title}
          </h2>
          {data.subtitle ? (
            <p className="text-[14px] text-muted-foreground">{data.subtitle}</p>
          ) : null}
        </div>
        <div className="relative w-full max-w-xl">
          <SearchField
            ref={inputRef}
            label="Search help articles"
            value={query}
            onValueChange={setQuery}
            placeholder={data.searchPlaceholder ?? "Search articles…"}
            aria-controls={`${id}-results`}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query) {
                event.stopPropagation();
                setQuery("");
              }
            }}
            className="h-12 rounded-xl border-border ps-10 pe-16 text-[15px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:text-[15px] dark:bg-muted/40"
            containerClassName="[&>svg]:start-3.5 [&>svg]:size-[18px]"
          />
          {!query ? (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute end-3 top-1/2 inline-flex h-6 -translate-y-1/2 items-center gap-0.5 rounded-md border bg-muted/60 px-1.5 font-sans text-[12px] font-medium text-muted-foreground"
            >
              {mac ? "⌘" : "Ctrl"}
              <span>K</span>
            </kbd>
          ) : null}
        </div>
        {data.suggestions?.length ? (
          <div className="flex max-w-xl flex-wrap items-center justify-center gap-1.5 text-[12px]">
            <span className="me-1 text-muted-foreground">Popular:</span>
            {data.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s);
                  inputRef.current?.focus();
                }}
                className="h-7 rounded-full border bg-card px-2.5 text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {s}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div
        data-slot="help-center-topics"
        role="group"
        aria-label="Browse by topic"
        className="grid gap-3 @lg/help:grid-cols-2 @4xl/help:grid-cols-3"
      >
        {data.topics.map((t) => {
          const [from, to] = TONES[t.tone ?? "blue"];
          const selected = topic === t.id;
          const count = counts.get(t.id) ?? 0;
          return (
            <button
              key={t.id}
              type="button"
              data-slot="help-center-topic"
              aria-pressed={selected}
              onClick={() => selectTopic(t.id)}
              className={cn(
                "group/topic flex min-w-0 items-start gap-3.5 rounded-2xl border bg-card p-4 text-start text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-[background-color,border-color,box-shadow] duration-150 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none dark:hover:bg-white/[0.03]",
                selected &&
                  "border-foreground/70 bg-muted/40 shadow-[0_0_0_1px_var(--color-foreground)] dark:border-foreground/60 dark:bg-white/[0.04]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(TILE, "size-9 rounded-[10px] [&_svg]:size-[18px]")}
                style={{ backgroundImage: `linear-gradient(180deg, ${from}, ${to})` }}
              >
                {t.icon}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[14px] font-medium">{t.title}</span>
                  <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums">
                    {count} {count === 1 ? "article" : "articles"}
                  </span>
                </span>
                <span className="line-clamp-2 text-[13px] leading-5 text-muted-foreground">
                  {t.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid min-w-0 gap-4 @4xl/help:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <div
            data-slot="help-center-articles"
            className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
          >
            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
              <div className="min-w-0" aria-live="polite">
                <h3 className="text-[15px] font-medium">{listTitle}</h3>
                <p className="truncate text-[13px] text-muted-foreground">{listDescription}</p>
              </div>
              {activeTopic ? (
                <button
                  type="button"
                  onClick={() => setTopic(null)}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border bg-card px-2.5 text-[12px] font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {activeTopic.title}
                  <IconX aria-hidden="true" size={12} stroke={2} />
                  <span className="sr-only">Clear topic</span>
                </button>
              ) : null}
            </div>
            {results.length > 0 ? (
              <ul id={`${id}-results`} className="flex flex-col px-2 pb-2">
                {results.map((a) => {
                  const t = topicsById.get(a.topic);
                  const content = (
                    <>
                      <span
                        aria-hidden="true"
                        className="hidden size-8 shrink-0 place-items-center rounded-lg border bg-muted/40 text-muted-foreground @md/help:grid dark:bg-white/[0.03]"
                      >
                        <IconFileText size={15} stroke={1.75} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="line-clamp-2 text-[14px] font-medium @md/help:truncate">
                          <Highlight text={a.title} query={query} />
                        </span>
                        <span className="truncate text-[12px] text-muted-foreground">
                          {searching && a.summary ? (
                            <Highlight text={a.summary} query={query} />
                          ) : (
                            t?.title
                          )}
                          <span className="tabular-nums @md/help:hidden"> · {a.readTime} min</span>
                        </span>
                      </span>
                      <span className="hidden shrink-0 text-[12px] text-muted-foreground tabular-nums @md/help:inline">
                        {a.readTime} min read
                      </span>
                      <IconChevronRight
                        aria-hidden="true"
                        size={16}
                        stroke={1.75}
                        className="shrink-0 text-muted-foreground transition-transform duration-150 group-hover/article:translate-x-0.5 motion-reduce:transition-none"
                      />
                    </>
                  );
                  const cls =
                    "group/article flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-start outline-none transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.04]";
                  return (
                    <li key={a.id} data-slot="help-center-article">
                      {a.href ? (
                        <a href={a.href} className={cls}>
                          {content}
                        </a>
                      ) : (
                        <button type="button" onClick={() => onArticleSelect?.(a)} className={cls}>
                          {content}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div
                id={`${id}-results`}
                data-slot="help-center-empty"
                className="mx-5 mb-5 flex flex-col items-center gap-3 rounded-xl border border-dashed px-5 py-10 text-center"
              >
                <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                  <IconSearch aria-hidden="true" size={18} stroke={1.75} />
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-[14px] font-medium">No articles match “{query.trim()}”</p>
                  <p className="text-[13px] text-muted-foreground">
                    Try fewer or different words, or ask the support team directly.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="inline-flex h-8 items-center rounded-xl border bg-card px-3 text-[13px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Clear search
                  </button>
                  <button
                    type="button"
                    onClick={focusContact}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-foreground px-3 text-[13px] font-medium text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Contact support
                    <IconArrowRight aria-hidden="true" size={14} stroke={2} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <Faq faqs={data.faqs} />
        </div>

        <aside
          ref={contactRef}
          data-slot="help-center-contact"
          aria-label={data.contact.title}
          className="flex min-w-0 flex-col gap-4 self-start rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium">{data.contact.title}</h3>
            {data.contact.description ? (
              <p className="text-[13px] text-muted-foreground">{data.contact.description}</p>
            ) : null}
          </div>
          <ul className="flex flex-col gap-2">
            {data.contact.channels.map((c, index) => {
              const Icon = CHANNEL_ICON[c.kind];
              const primary = index === 0;
              const action = cn(
                "inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-xl px-3 text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                primary
                  ? "bg-foreground text-background hover:bg-foreground/90"
                  : "border bg-card hover:bg-muted",
              );
              return (
                <li
                  key={c.id}
                  data-slot="help-center-channel"
                  data-status={c.status}
                  className="flex flex-col gap-3 rounded-xl border bg-muted/40 p-3.5 dark:bg-white/[0.02]"
                >
                  <div className="flex items-start gap-3">
                    <span className="relative grid size-9 shrink-0 place-items-center rounded-[10px] border bg-card text-foreground">
                      <Icon aria-hidden="true" size={17} stroke={1.75} />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-card",
                          c.status === "online"
                            ? "bg-success"
                            : c.status === "away"
                              ? "bg-warning"
                              : "bg-muted-foreground/50",
                        )}
                      >
                        {c.status === "online" ? (
                          <span className="absolute inset-0 rounded-full bg-success opacity-60 motion-safe:animate-ping" />
                        ) : null}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-[14px] font-medium">
                        {c.title}
                        <span
                          className={cn(
                            "text-[12px] font-normal",
                            c.status === "online" ? "text-success" : "text-muted-foreground",
                          )}
                        >
                          {STATUS_LABEL[c.status]}
                        </span>
                      </p>
                      {c.detail ? (
                        <p className="truncate text-[12px] text-muted-foreground">{c.detail}</p>
                      ) : null}
                      <p className="text-[12px] text-muted-foreground tabular-nums">{c.responseTime}</p>
                    </div>
                  </div>
                  {c.href ? (
                    <a href={c.href} className={action}>
                      {c.actionLabel}
                    </a>
                  ) : (
                    <button type="button" onClick={() => onContact?.(c)} className={action}>
                      {c.actionLabel}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </section>
  );
}

function Faq({ faqs }: { faqs: HelpFaq[] }) {
  const [open, setOpen] = React.useState<string | null>(faqs[0]?.id ?? null);
  const id = React.useId();
  if (faqs.length === 0) return null;
  return (
    <div
      data-slot="help-center-faq"
      className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
    >
      <div className="px-5 pt-5 pb-2">
        <h3 className="text-[15px] font-medium">Frequently asked</h3>
      </div>
      <div className="flex flex-col px-5 pb-2">
        {faqs.map((f, index) => {
          const expanded = open === f.id;
          const buttonId = `${id}-q-${index}`;
          const panelId = `${id}-a-${index}`;
          return (
            <div key={f.id} data-slot="help-center-faq-item" className="border-b last:border-b-0">
              <h4>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? null : f.id)}
                  className="flex w-full items-center justify-between gap-4 rounded-md py-3.5 text-start text-[14px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {f.question}
                  <IconChevronDown
                    aria-hidden="true"
                    size={16}
                    stroke={1.75}
                    className={cn(
                      "shrink-0 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none",
                      expanded && "rotate-180",
                    )}
                  />
                </button>
              </h4>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                inert={!expanded}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
                  expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="pe-8 pb-4 text-[13px] leading-[22px] text-muted-foreground">
                    {f.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Sample data --------------------------------------------------------------- */

/** Fictional help center for Acme Studio's client portal. Topic counts are derived from `articles`. */
export const sampleHelpCenter: HelpCenterData = {
  title: "How can we help?",
  subtitle: "Guides and answers for working with Acme Studio, from first brief to final handoff.",
  searchPlaceholder: "Search for briefs, invoices, file handoff…",
  suggestions: ["Invite a teammate", "Download source files", "Change billing email"],
  topics: [
    { id: "start", title: "Getting started", description: "Set up your workspace, invite your team and send your first brief.", icon: <IconRocket stroke={2} />, tone: "blue" },
    { id: "projects", title: "Projects & briefs", description: "Scope work, track milestones and keep feedback in one thread.", icon: <IconBrush stroke={2} />, tone: "violet" },
    { id: "reviews", title: "Design reviews", description: "Comment on frames, approve rounds and compare versions.", icon: <IconBook stroke={2} />, tone: "teal" },
    { id: "files", title: "Files & handoff", description: "Download source files, specs and exported assets.", icon: <IconFolders stroke={2} />, tone: "amber" },
    { id: "billing", title: "Billing & invoices", description: "Pay invoices, update payment details and read your retainer.", icon: <IconCreditCard stroke={2} />, tone: "lime" },
    { id: "team", title: "Team & permissions", description: "Manage roles, guests and who can approve work.", icon: <IconUsersGroup stroke={2} />, tone: "rose" },
  ],
  articles: [
    { id: "a1", topic: "start", title: "Set up your client workspace", readTime: 3, summary: "Name your workspace, add a logo and choose who gets notified.", popular: true },
    { id: "a2", topic: "start", title: "Invite a teammate to your workspace", readTime: 2, summary: "Send invites by email and pick a role for each person." },
    { id: "a3", topic: "start", title: "Write a brief that gets results", readTime: 6, summary: "Goals, audience, constraints and the examples that help us most." },
    { id: "a4", topic: "projects", title: "How milestones and rounds work", readTime: 4, summary: "Each milestone includes two review rounds before sign-off.", popular: true },
    { id: "a5", topic: "projects", title: "Request a change to project scope", readTime: 3, summary: "Ask for new screens or features and see the estimate before approving." },
    { id: "a6", topic: "projects", title: "Pause or reschedule a project", readTime: 2, summary: "Hold work between milestones without losing your slot." },
    { id: "a7", topic: "reviews", title: "Leave feedback on a design", readTime: 3, summary: "Pin comments to frames, mention people and resolve threads.", popular: true },
    { id: "a8", topic: "reviews", title: "Approve a review round", readTime: 2, summary: "Sign off a round so the studio can move to the next milestone." },
    { id: "a9", topic: "reviews", title: "Compare two versions side by side", readTime: 2, summary: "Overlay or swipe between rounds to see what changed." },
    { id: "a10", topic: "files", title: "Download source files after handoff", readTime: 2, summary: "Get Figma files, fonts and exported assets as one archive.", popular: true },
    { id: "a11", topic: "files", title: "Export specs for your developers", readTime: 4, summary: "Share tokens, redlines and component specs with your engineers." },
    { id: "a12", topic: "files", title: "Where final assets are stored", readTime: 1, summary: "Handoff files stay available for 24 months after a project closes." },
    { id: "a13", topic: "billing", title: "Understand your monthly retainer", readTime: 5, summary: "What the retainer covers, rollover hours and overage rates.", popular: true },
    { id: "a14", topic: "billing", title: "Change billing email or payment method", readTime: 2, summary: "Update the card, bank details or the inbox that receives invoices." },
    { id: "a15", topic: "billing", title: "Download invoices and receipts", readTime: 1, summary: "Get PDF invoices for any month, with tax details." },
    { id: "a16", topic: "team", title: "Roles and what they can do", readTime: 3, summary: "Owners, approvers, editors and guests compared." },
    { id: "a17", topic: "team", title: "Add a guest reviewer", readTime: 2, summary: "Let a stakeholder comment on one project without a full seat." },
  ],
  faqs: [
    { id: "f1", question: "How long does a typical review round take?", answer: "Most rounds close within three working days. The studio posts revisions within two working days of your feedback, and you can approve or comment from any device." },
    { id: "f2", question: "Can I add more people without paying for seats?", answer: "Yes. Guest reviewers are free and can comment on the projects you share with them. Only people who approve work or manage billing need a full seat." },
    { id: "f3", question: "What happens to unused retainer hours?", answer: "Up to 10 unused hours roll over to the next month. Anything above that expires at the end of the billing period, and your invoice shows the balance." },
    { id: "f4", question: "Do we own the final designs?", answer: "You own everything delivered at handoff, including source files, once the related invoice is paid. Fonts and stock assets keep their own licences." },
  ],
  contact: {
    title: "Still need help?",
    description: "Our support team works with studio clients every day.",
    channels: [
      { id: "chat", kind: "chat", title: "Live chat", detail: "Mon–Fri, 8:00–18:00 PT", responseTime: "Replies in about 2 min", status: "online", actionLabel: "Start a chat" },
      { id: "email", kind: "email", title: "Email", detail: "support@acme.studio", responseTime: "Replies within 4 hours", status: "online", actionLabel: "Send an email", href: "mailto:support@acme.studio" },
    ],
  },
};
