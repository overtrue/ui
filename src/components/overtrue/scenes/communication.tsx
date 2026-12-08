import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { SplitView } from "@/registry/overtrue/split-view";
import { AvatarStack } from "@/registry/overtrue/avatar-stack";
import {
  IconArchive,
  IconArrowBackUp,
  IconBrandX,
  IconCalendarEvent,
  IconCopy,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDownload,
  IconFileTypePdf,
  IconFileTypeZip,
  IconHash,
  IconInbox,
  IconMail,
  IconMailOpened,
  IconMailPlus,
  IconPaperclip,
  IconPhone,
  IconPin,
  IconSend,
  IconStar,
  IconStarFilled,
  IconUsers,
  IconWorld,
  IconNews,
} from "@tabler/icons-react";
import { team } from "@/data/workspace/studio";
import {
  Scene,
  SceneCard,
  Avatar,
  SearchField,
  Action,
  FilterTabs,
} from "./shared";

type Label = "Client" | "Project" | "Studio" | "Finance";
const labelColor: Record<Label, string> = {
  Client: "var(--color-chart-1)",
  Project: "var(--color-chart-2)",
  Studio: "var(--color-chart-4)",
  Finance: "var(--color-chart-3)",
};
const labelStyle = (label: Label) =>
  ({ "--cp-label": labelColor[label] }) as CSSProperties;

const threads: {
  person: (typeof team)[number];
  subject: string;
  body: string[];
  time: string;
  date: string;
  unread: boolean;
  starred: boolean;
  label: Label;
  count?: number;
  attachments?: { name: string; size: string; kind: "pdf" | "zip" }[];
}[] = [
  {
    person: team[2],
    subject: "Visitor experience review: the arrival experience",
    body: [
      "The interview notes point to one clear opportunity: make the first five minutes feel effortless. Visitors who found the ticket desk within a minute rated the whole visit a full point higher.",
      "I have added the arrival journey and three wayfinding directions to the project. Concept B handles the entrance best, but it asks the most of the signage budget.",
      "Can you review the proposed sequence before Wednesday? I would like to send it to the client on Thursday morning.",
    ],
    time: "10:42",
    date: "Today, 10:42",
    unread: true,
    starred: true,
    label: "Client",
    count: 3,
    attachments: [
      { name: "Arrival-journey.pdf", size: "2.4 MB", kind: "pdf" },
      { name: "Wayfinding-directions.pdf", size: "6.1 MB", kind: "pdf" },
    ],
  },
  {
    person: team[1],
    subject: "Member portal staging is ready",
    body: [
      "The permissions update is now available in staging. Editors can manage their own collections, and reviewers have a focused read-only view.",
      "I have included a short walkthrough in the handover notes. The only open item is the invitation email copy, which Nora is finishing today.",
    ],
    time: "09:18",
    date: "Today, 09:18",
    unread: true,
    starred: false,
    label: "Project",
  },
  {
    person: team[6],
    subject: "September invoices ready for review",
    body: [
      "Five of six September invoices are out. The Community hub deposit is still a draft. Could you check the scope line before I send it?",
      "Supply company is three days overdue; I will send a friendly reminder tomorrow unless you would rather call them.",
    ],
    time: "08:55",
    date: "Today, 08:55",
    unread: true,
    starred: false,
    label: "Finance",
  },
  {
    person: team[4],
    subject: "Identity files for Ceramics studio",
    body: [
      "The final exports are ready. The package includes print artwork, digital assets, and a one-page guide to the new identity.",
      "Please check the project folder before we share it with the client.",
    ],
    time: "Yesterday",
    date: "Yesterday, 17:24",
    unread: false,
    starred: true,
    label: "Client",
    count: 2,
    attachments: [
      { name: "ceramics-identity-v3.zip", size: "48 MB", kind: "zip" },
    ],
  },
  {
    person: team[5],
    subject: "Our October planning session",
    body: [
      "Let’s use the first half hour to look at capacity, then agree on the two studio improvements we want to make next.",
      "Add any decisions you need help with to the agenda.",
    ],
    time: "Yesterday",
    date: "Yesterday, 11:02",
    unread: false,
    starred: false,
    label: "Studio",
  },
  {
    person: team[3],
    subject: "Community hub kickoff notes",
    body: [
      "Kickoff went well. The client wants a soft launch for members in November and a public launch in January.",
      "I have drafted the scope and the first three milestones. Happy to walk through them on Thursday.",
    ],
    time: "Mon",
    date: "Monday, 16:40",
    unread: false,
    starred: false,
    label: "Client",
  },
  {
    person: team[7],
    subject: "Editorial system handover",
    body: [
      "The editorial system is complete and the style guide is live. I have recorded a twelve-minute tour for the press team.",
      "Let me know if anything is missing before we close the project.",
    ],
    time: "Sep 18",
    date: "September 18, 14:10",
    unread: false,
    starred: false,
    label: "Project",
  },
];

const folders = [
  { id: "Inbox", icon: <IconInbox size={16} /> },
  { id: "Unread", icon: <IconMail size={16} /> },
  { id: "Starred", icon: <IconStar size={16} /> },
  { id: "Archived", icon: <IconArchive size={16} /> },
];

export function Inbox() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("Inbox");
  const [label, setLabel] = useState<Label | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [savedReplies, setSavedReplies] = useState<Record<number, boolean>>({});
  const [archived, setArchived] = useState<number[]>([]);
  const [read, setRead] = useState<number[]>([]);
  const [starred, setStarred] = useState<number[]>(
    threads.flatMap((t, i) => (t.starred ? [i] : [])),
  );
  const isUnread = (index: number) =>
    threads[index].unread && !read.includes(index);
  const inFolder = (index: number, name: string) =>
    name === "Archived"
      ? archived.includes(index)
      : !archived.includes(index) &&
        (name !== "Unread" || isUnread(index)) &&
        (name !== "Starred" || starred.includes(index));
  const visible = threads
    .map((thread, index) => ({ ...thread, index }))
    .filter(
      (t) =>
        inFolder(t.index, folder) &&
        (!label || t.label === label) &&
        (t.subject + t.person.name)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  const active =
    selected !== null && visible.some((t) => t.index === selected)
      ? selected
      : visible[0]?.index;
  const thread = active === undefined ? undefined : threads[active];
  const unreadCount = threads.filter(
    (_, i) => isUnread(i) && !archived.includes(i),
  ).length;
  const pickFolder = (value: string) => {
    setFolder(value);
    setSelected(null);
  };
  return (
    <Scene
      id="email-inbox"
      title="Inbox"
      description="Client feedback, project updates, and decisions in one place."
      actions={
        <Link to="/emails" className="scene-button is-primary">
          <IconMailPlus size={16} />
          Compose
        </Link>
      }
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Email</span>
        <Link to="/chat">Team chat</Link>
        <Link to="/emails">Templates</Link>
        <Link to="/signatures">Signature</Link>
        <span className="scene-tabs-context">hello@acme.example</span>
      </div>
      <div className="cp-mail">
        <nav className="cp-mail-rail" aria-label="Mailboxes">
          <ul>
            {folders.map((item) => {
              const count = threads.filter((_, i) =>
                item.id === "Inbox" ? inFolder(i, "Unread") : inFolder(i, item.id),
              ).length;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={folder === item.id ? "true" : undefined}
                    onClick={() => pickFolder(item.id)}
                  >
                    {item.icon}
                    <span>{item.id}</span>
                    {count > 0 && <b>{count}</b>}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="cp-rail-heading">Labels</p>
          <ul>
            {(Object.keys(labelColor) as Label[]).map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={label === name}
                  onClick={() => {
                    setLabel(label === name ? null : name);
                    setSelected(null);
                  }}
                >
                  <i className="cp-label-dot" style={labelStyle(name)} />
                  <span>{name}</span>
                  <b>{threads.filter((t) => t.label === name).length}</b>
                </button>
              </li>
            ))}
          </ul>
          <div className="cp-rail-storage">
            <div className="cp-ticks" aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => (
                <i key={i} data-on={i < 5 || undefined} />
              ))}
            </div>
            <small>4.6 GB of 15 GB used</small>
          </div>
        </nav>
        <SplitView
          className="cp-mail-split"
          listLabel="Conversations"
          detailLabel="Selected conversation"
          selected={selected !== null && !!thread}
          onBack={() => setSelected(null)}
          list={
            <>
              <div className="cp-list-head">
                <div className="cp-list-title">
                  <h2>{label ? `${label} · ${folder}` : folder}</h2>
                  <span>
                    {folder === "Inbox"
                      ? `${unreadCount} unread`
                      : `${visible.length} conversations`}
                  </span>
                </div>
                <SearchField
                  ref={searchRef}
                  value={query}
                  onChange={(value) => {
                    setQuery(value);
                    setSelected(null);
                  }}
                  placeholder="Search messages…"
                />
                <div className="cp-list-tabs">
                  <FilterTabs
                    items={folders.map((item) => item.id)}
                    value={folder}
                    onChange={pickFolder}
                  />
                </div>
              </div>
              <div className="cp-thread-list">
                {visible.map((t) => {
                  const unread = isUnread(t.index);
                  return (
                    <button
                      type="button"
                      key={t.index}
                      className="cp-thread"
                      data-unread={unread || undefined}
                      aria-pressed={active === t.index}
                      onClick={() => {
                        setSelected(t.index);
                        if (folder !== "Unread")
                          setRead((current) => [
                            ...new Set([...current, t.index]),
                          ]);
                      }}
                    >
                      <Avatar name={t.person.name} size={36} />
                      <span className="cp-thread-body">
                        <span className="cp-thread-top">
                          <strong>{t.person.name}</strong>
                          {t.count && (
                            <span className="cp-thread-count">{t.count}</span>
                          )}
                          <time>{t.time}</time>
                        </span>
                        <span className="cp-thread-subject">{t.subject}</span>
                        <span className="cp-thread-preview">{t.body[0]}</span>
                        <span className="cp-thread-tags">
                          <span className="cp-label" style={labelStyle(t.label)}>
                            {t.label}
                          </span>
                          {t.attachments && (
                            <span className="cp-thread-icon">
                              <IconPaperclip size={13} aria-hidden="true" />
                              {t.attachments.length}
                            </span>
                          )}
                          {drafts[t.index] && (
                            <span className="cp-thread-draft">Draft</span>
                          )}
                          {starred.includes(t.index) && (
                            <IconStarFilled
                              size={13}
                              className="cp-thread-star"
                              aria-label="Starred"
                            />
                          )}
                        </span>
                      </span>
                      {unread && (
                        <span className="cp-unread-dot">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  );
                })}
                {!visible.length && (
                  <div className="cp-empty">
                    <span className="cp-icon-tile is-quiet is-lg">
                      <IconMail />
                    </span>
                    <h3>No conversations</h3>
                    <p>
                      {query
                        ? "Try another name or subject."
                        : "You're all caught up in this view."}
                    </p>
                    {query && (
                      <Action
                        onClick={() => {
                          setQuery("");
                          searchRef.current?.focus();
                        }}
                      >
                        Clear search
                      </Action>
                    )}
                  </div>
                )}
              </div>
            </>
          }
        >
          {thread && active !== undefined ? (
            <div className="cp-read">
              <header className="cp-read-toolbar">
                <div>
                  <button
                    type="button"
                    className="cp-icon-button"
                    aria-label={folder === "Archived" ? "Restore" : "Archive"}
                    title={folder === "Archived" ? "Restore" : "Archive"}
                    onClick={() => {
                      setArchived((current) =>
                        folder === "Archived"
                          ? current.filter((index) => index !== active)
                          : [...current, active],
                      );
                      setSelected(null);
                    }}
                  >
                    <IconArchive size={17} />
                  </button>
                  <button
                    type="button"
                    className="cp-icon-button"
                    aria-pressed={starred.includes(active)}
                    aria-label="Star"
                    title="Star"
                    onClick={() =>
                      setStarred((current) =>
                        current.includes(active)
                          ? current.filter((i) => i !== active)
                          : [...current, active],
                      )
                    }
                  >
                    {starred.includes(active) ? (
                      <IconStarFilled size={17} />
                    ) : (
                      <IconStar size={17} />
                    )}
                  </button>
                  <button
                    type="button"
                    className="cp-icon-button"
                    aria-label="Mark as unread"
                    title="Mark as unread"
                    disabled={!thread.unread || !read.includes(active)}
                    onClick={() =>
                      setRead((current) => current.filter((i) => i !== active))
                    }
                  >
                    <IconMailOpened size={17} />
                  </button>
                </div>
                <span className="cp-muted">
                  {visible.findIndex((t) => t.index === active) + 1} of{" "}
                  {visible.length}
                </span>
              </header>
              <article className="cp-read-body">
                <div className="cp-read-subject">
                  <h2>{thread.subject}</h2>
                  <span className="cp-label" style={labelStyle(thread.label)}>
                    {thread.label}
                  </span>
                </div>
                <div className="cp-read-from">
                  <Avatar name={thread.person.name} size={40} />
                  <div>
                    <strong>{thread.person.name}</strong>
                    <span>{thread.person.email}</span>
                    <small>to Maya Okafor</small>
                  </div>
                  <time>{thread.date}</time>
                </div>
                <div className="cp-read-text">
                  <p>Hi Maya,</p>
                  {thread.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  <p>
                    Thanks,
                    <br />
                    {thread.person.name.split(" ")[0]}
                  </p>
                </div>
                {thread.attachments && (
                  <ul className="cp-attachments" aria-label="Attachments">
                    {thread.attachments.map((file) => (
                      <li key={file.name}>
                        <span
                          className={`cp-file-icon is-${file.kind}`}
                          aria-hidden="true"
                        >
                          {file.kind === "pdf" ? (
                            <IconFileTypePdf size={18} />
                          ) : (
                            <IconFileTypeZip size={18} />
                          )}
                        </span>
                        <span>
                          <strong>{file.name}</strong>
                          <small>{file.size}</small>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
              <form
                className="cp-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (drafts[active]?.trim())
                    setSavedReplies((current) => ({
                      ...current,
                      [active]: true,
                    }));
                }}
              >
                <label htmlFor="inbox-reply">
                  <IconArrowBackUp size={15} aria-hidden="true" />
                  Reply to {thread.person.name}
                </label>
                <textarea
                  id="inbox-reply"
                  required
                  rows={3}
                  placeholder="Write a reply…"
                  value={drafts[active] ?? ""}
                  onChange={(event) => {
                    setDrafts((current) => ({
                      ...current,
                      [active]: event.target.value,
                    }));
                    setSavedReplies((current) => ({
                      ...current,
                      [active]: false,
                    }));
                  }}
                />
                <div className="cp-composer-bar">
                  <small>
                    {savedReplies[active] ? (
                      <span role="status">
                        Reply saved in this demo session. No email was sent.
                      </span>
                    ) : (
                      "Drafts are kept while this page is open"
                    )}
                  </small>
                  <Action primary type="submit">
                    <IconSend size={15} />
                    Save reply draft
                  </Action>
                </div>
              </form>
            </div>
          ) : (
            <div className="cp-empty is-detail">
              <span className="cp-icon-tile is-quiet is-lg">
                <IconMail />
              </span>
              <h2>No conversation selected</h2>
              <p>Choose a conversation to read and reply.</p>
            </div>
          )}
        </SplitView>
      </div>
    </Scene>
  );
}

type ChatMessage = {
  person: (typeof team)[number];
  time: string;
  text: string;
  reactions?: [string, number][];
  file?: { name: string; size: string; kind: "pdf" | "zip" };
};
const channels: {
  name: string;
  topic: string;
  unread: number;
  members: number;
  messages: ChatMessage[];
}[] = [
  {
    name: "studio-general",
    topic: "Announcements & everyday studio work",
    unread: 0,
    members: 8,
    messages: [
      {
        person: team[5],
        time: "09:02",
        text: "Morning all! October planning is on Thursday at 10:00. The agenda is open for comments until Friday.",
        reactions: [["👍", 4]],
      },
      {
        person: team[0],
        time: "09:15",
        text: "Thanks Alina. I’ll bring the capacity numbers: we’re at 75% across the team this week, with Leo over by four hours.",
      },
      {
        person: team[1],
        time: "09:21",
        text: "Staging is connected. Preview builds now include the latest member data.",
        reactions: [["🎉", 3]],
      },
      {
        person: team[4],
        time: "10:04",
        text: "The final identity package for Ceramics studio is uploaded: 12 assets, print and screen exports.",
        file: { name: "ceramics-identity-v3.zip", size: "48 MB", kind: "zip" },
        reactions: [["❤️", 2], ["🙌", 1]],
      },
      {
        person: team[2],
        time: "10:31",
        text: "Six research interviews added. Recruiting for the first discovery round is complete.",
      },
    ],
  },
  {
    name: "culture-venue",
    topic: "Visitor experience · client review Wednesday",
    unread: 3,
    members: 4,
    messages: [
      {
        person: team[0],
        time: "09:40",
        text: "Three wayfinding concepts are ready for client review.",
        file: { name: "wayfinding-concepts.pdf", size: "6.1 MB", kind: "pdf" },
      },
      {
        person: team[2],
        time: "09:52",
        text: "The interviews point to the first five minutes. Concept B handles the arrival best.",
        reactions: [["💯", 2]],
      },
      {
        person: team[3],
        time: "10:10",
        text: "The client asked to move the review to Wednesday at 14:00. I’ve updated the invite.",
        reactions: [["👍", 2]],
      },
      { person: team[0], time: "10:12", text: "Perfect, that works for me." },
    ],
  },
  {
    name: "member-collective",
    topic: "Member portal · staging handover",
    unread: 1,
    members: 3,
    messages: [
      {
        person: team[1],
        time: "08:50",
        text: "The permissions update is live in staging. Editors can manage their own collections.",
      },
      {
        person: team[7],
        time: "09:30",
        text: "Copy for the onboarding emails is in the doc and ready for a pass.",
      },
      { person: team[1], time: "09:34", text: "On it after lunch." },
    ],
  },
  {
    name: "ceramics-studio",
    topic: "Identity · handover Friday",
    unread: 0,
    members: 3,
    messages: [
      {
        person: team[4],
        time: "11:20",
        text: "Handover call is booked for Friday at 15:00.",
      },
      {
        person: team[6],
        time: "11:45",
        text: "Invoice INV-26-186 is paid. Thanks, everyone!",
        reactions: [["🎉", 5]],
      },
    ],
  },
];
const presence = ["online", "online", "away", "online", "online", "offline", "away", "offline"];

export function Chat() {
  const [selected, setSelected] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [messages, setMessages] = useState<Record<number, string[]>>({});
  const active = selected ?? 0;
  const channel = channels[active];
  const draft = drafts[active] ?? "";
  const send = () => {
    if (!draft.trim()) return;
    setMessages((current) => ({
      ...current,
      [active]: [...(current[active] ?? []), draft.trim()],
    }));
    setDrafts((current) => ({ ...current, [active]: "" }));
  };
  const files = channel.messages.flatMap((m) => (m.file ? [m.file] : []));
  return (
    <Scene
      id="chat"
      title="Team conversations"
      description="Keep project discussions close to the work."
    >
      <div className="scene-page-tabs">
        <Link to="/email-inbox">Email</Link>
        <span aria-current="page">Team chat</span>
        <Link to="/emails">Templates</Link>
        <span className="scene-tabs-context">8 members · 4 online</span>
      </div>
      <SplitView
        className="cp-chat"
        listLabel="Channels"
        detailLabel="Channel messages"
        selected={selected !== null}
        onBack={() => setSelected(null)}
        list={
          <div className="cp-chat-side">
            <p className="cp-rail-heading">
              Channels <span>{channels.length}</span>
            </p>
            <ul className="cp-channel-list">
              {channels.map((item, index) => (
                <li key={item.name}>
                  <button
                    type="button"
                    aria-current={active === index ? "true" : undefined}
                    data-unread={(item.unread > 0 && active !== index) || undefined}
                    onClick={() => setSelected(index)}
                  >
                    <IconHash size={16} aria-hidden="true" />
                    <span>{item.name}</span>
                    {drafts[index] ? (
                      <small className="cp-thread-draft">Draft</small>
                    ) : item.unread > 0 && active !== index ? (
                      <b aria-label={`${item.unread} unread`}>{item.unread}</b>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
            <p className="cp-rail-heading">Team</p>
            <ul className="cp-presence-list">
              {team.slice(1, 8).map((person, i) => (
                <li key={person.id}>
                  <span className="cp-presence" data-state={presence[i + 1]}>
                    <Avatar name={person.name} size={26} />
                  </span>
                  <span>
                    {person.name}
                    <small>{presence[i + 1]}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        }
      >
        <section className="cp-chat-main">
          <header className="cp-chat-head">
            <span className="cp-icon-tile is-quiet" aria-hidden="true">
              <IconHash />
            </span>
            <div>
              <h2>{channel.name}</h2>
              <small>{channel.topic}</small>
            </div>
            <AvatarStack
              max={4}
              members={team.slice(0, channel.members).map((p) => ({
                id: p.id,
                name: p.name,
                image: `/assets/overtrue/people/${p.id}.svg`,
              }))}
            />
          </header>
          <div className="cp-chat-body">
            <div
              className="cp-chat-messages"
              role="log"
              aria-label={`${channel.name} messages`}
            >
              <div className="cp-day">
                <span>Today</span>
              </div>
              {channel.messages.map((message, index) => (
                <article key={index} className="cp-message">
                  <Avatar name={message.person.name} size={34} />
                  <div>
                    <p className="cp-message-meta">
                      <strong>{message.person.name}</strong>
                      <time>{message.time}</time>
                    </p>
                    <p>{message.text}</p>
                    {message.file && (
                      <div className="cp-attachments is-inline">
                        <span
                          className={`cp-file-icon is-${message.file.kind}`}
                          aria-hidden="true"
                        >
                          {message.file.kind === "pdf" ? (
                            <IconFileTypePdf size={18} />
                          ) : (
                            <IconFileTypeZip size={18} />
                          )}
                        </span>
                        <span>
                          <strong>{message.file.name}</strong>
                          <small>{message.file.size}</small>
                        </span>
                      </div>
                    )}
                    {message.reactions && (
                      <div className="cp-reactions">
                        {message.reactions.map(([emoji, count]) => (
                          <span
                            key={emoji}
                            aria-label={`${count} reacted ${emoji}`}
                          >
                            {emoji} <b>{count}</b>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {(messages[active] ?? []).map((message, index) => (
                <article key={`own-${index}`} className="cp-message">
                  <Avatar name={team[0].name} size={34} />
                  <div>
                    <p className="cp-message-meta">
                      <strong>{team[0].name}</strong>
                      <time>Just now</time>
                    </p>
                    <p>{message}</p>
                  </div>
                </article>
              ))}
            </div>
            <aside className="cp-chat-info" aria-label="Channel details">
              <h3>About</h3>
              <p>{channel.topic}</p>
              <dl>
                <div>
                  <dt>
                    <IconUsers size={14} aria-hidden="true" /> Members
                  </dt>
                  <dd>{channel.members}</dd>
                </div>
                <div>
                  <dt>
                    <IconCalendarEvent size={14} aria-hidden="true" /> Created
                  </dt>
                  <dd>Mar 2026</dd>
                </div>
              </dl>
              <h3>
                <IconPin size={14} aria-hidden="true" /> Pinned files
              </h3>
              {files.length ? (
                <ul className="cp-pinned">
                  {files.map((file) => (
                    <li key={file.name}>
                      <span
                        className={`cp-file-icon is-${file.kind}`}
                        aria-hidden="true"
                      >
                        {file.kind === "pdf" ? (
                          <IconFileTypePdf size={16} />
                        ) : (
                          <IconFileTypeZip size={16} />
                        )}
                      </span>
                      <span>
                        <strong>{file.name}</strong>
                        <small>{file.size}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No pinned files yet.</p>
              )}
            </aside>
          </div>
          <form
            className="cp-composer is-chat"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <label htmlFor="chat-message" className="sr-only">
              Message #{channel.name}
            </label>
            <textarea
              id="chat-message"
              required
              rows={2}
              value={draft}
              onChange={(event) =>
                setDrafts((current) => ({
                  ...current,
                  [active]: event.target.value,
                }))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder={`Message #${channel.name}`}
            />
            <div className="cp-composer-bar">
              <small>
                <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd>{" "}
                for a new line
              </small>
              <Action type="submit" primary>
                <IconSend size={15} />
                Send
              </Action>
            </div>
          </form>
        </section>
      </SplitView>
    </Scene>
  );
}

const templates = [
  {
    id: "review",
    name: "Review request",
    icon: <IconSend size={16} />,
    subject: "Visitor concepts are ready for review",
    body: "The latest concepts are ready. Please review the visual direction and leave feedback before September 25.",
  },
  {
    id: "invite",
    name: "Project invitation",
    icon: <IconUsers size={16} />,
    subject: "You’ve been invited to Visitor experience",
    body: "Maya invited you to join the project. Open the workspace to see the brief, meet the team, and review the next deliverables.",
  },
  {
    id: "digest",
    name: "Weekly digest",
    icon: <IconNews size={16} />,
    subject: "This week at Acme Studio",
    body: "Two deliverables are ready for review. The Visitor concepts are awaiting feedback, and the identity handover is prepared for approval.",
  },
];

export function Emails() {
  const [selected, setSelected] = useState("review");
  const [drafts, setDrafts] = useState<
    Record<string, { subject: string; body: string }>
  >({});
  const [recipient, setRecipient] = useState("alex@client.example");
  const [device, setDevice] = useState("Desktop");
  const template = templates.find((item) => item.id === selected)!;
  const draft = drafts[selected] ?? template;
  const setDraft = (patch: Partial<{ subject: string; body: string }>) =>
    setDrafts((items) => ({
      ...items,
      [selected]: { subject: draft.subject, body: draft.body, ...patch },
    }));
  return (
    <Scene
      id="emails"
      title="Email templates"
      description="Prepare consistent project messages and preview them before handover."
      actions={
        <a
          className="scene-button"
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(`Subject: ${draft.subject}\nTo: ${recipient}\n\n${draft.body}\n\nAcme Studio`)}`}
          download={`${selected}-template.txt`}
        >
          <IconDownload size={16} />
          Download template
        </a>
      }
    >
      <nav className="scene-page-tabs">
        <a href="#/emails" aria-current="page">
          Templates
        </a>
        <a href="#/signatures">Team signature</a>
        <span className="scene-tabs-context">{templates.length} templates</span>
      </nav>
      <div className="cp-editor-grid">
        <SceneCard title="Template" description="Pick a message, then edit it">
          <div
            className="cp-template-list"
            role="radiogroup"
            aria-label="Template"
          >
            {templates.map((item) => (
              <button
                type="button"
                role="radio"
                aria-checked={selected === item.id}
                key={item.id}
                onClick={() => setSelected(item.id)}
              >
                <span className="cp-icon-tile is-quiet" aria-hidden="true">
                  {item.icon}
                </span>
                <span>
                  <strong>{item.name}</strong>
                  <small>{(drafts[item.id] ?? item).subject}</small>
                </span>
                {drafts[item.id] && <span className="cp-thread-draft">Edited</span>}
              </button>
            ))}
          </div>
          <form
            className="scene-form cp-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <label>
              Preview recipient
              <input
                type="email"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </label>
            <label>
              Subject
              <input
                value={draft.subject}
                onChange={(e) => setDraft({ subject: e.target.value })}
              />
            </label>
            <label>
              Message
              <textarea
                rows={5}
                value={draft.body}
                onChange={(e) => setDraft({ body: e.target.value })}
              />
            </label>
            <small className="cp-muted">This preview does not send email.</small>
          </form>
        </SceneCard>
        <section className="cp-preview" aria-label="Email preview">
          <header className="cp-preview-bar">
            <h2>Preview</h2>
            <div className="cp-device">
              <FilterTabs
                items={["Desktop", "Mobile"]}
                value={device}
                onChange={setDevice}
              />
              {device === "Desktop" ? (
                <IconDeviceDesktop size={16} aria-hidden="true" />
              ) : (
                <IconDeviceMobile size={16} aria-hidden="true" />
              )}
            </div>
          </header>
          <dl className="cp-preview-meta">
            <div>
              <dt>From</dt>
              <dd>
                Acme Studio <span>&lt;hello@acme.example&gt;</span>
              </dd>
            </div>
            <div>
              <dt>To</dt>
              <dd>{recipient || "Preview recipient"}</dd>
            </div>
            <div>
              <dt>Subject</dt>
              <dd>
                <strong>{draft.subject}</strong>
              </dd>
            </div>
          </dl>
          <div className="cp-preview-canvas">
            <div
              className="cp-email-doc"
              data-device={device.toLowerCase()}
            >
              <div className="cp-brand">
                <span className="cp-brand-mark" aria-hidden="true">
                  A
                </span>
                <strong>Acme Studio</strong>
              </div>
              <h3>{draft.subject}</h3>
              <p>{draft.body}</p>
              <div className="cp-email-project">
                <img src="/assets/overtrue/coastal-center.png" alt="" />
                <div>
                  <strong>Visitor experience</strong>
                  <small>Culture venue · 3 concepts · due Sep 25</small>
                </div>
              </div>
              <a href="#/datagrid" className="cp-email-cta">
                Open project
              </a>
              <footer>
                You’re receiving this sample as a project collaborator.
                <br />
                Acme Studio · 24 Workshop Lane, London
              </footer>
            </div>
          </div>
        </section>
      </div>
    </Scene>
  );
}

export function Signatures() {
  const [name, setName] = useState("Maya Okafor"),
    [role, setRole] = useState("Design director"),
    [email, setEmail] = useState("hello@acme.example"),
    [phone, setPhone] = useState("+44 20 7946 0321"),
    [style, setStyle] = useState("Classic"),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState(false);
  const text = `${name}\n${role} · Acme Studio\n${email}\n${phone}`;
  return (
    <Scene
      id="signatures"
      title="Team email signature"
      description="Keep contact details consistent across client conversations."
    >
      <nav className="scene-page-tabs">
        <a href="#/emails">Templates</a>
        <a href="#/signatures" aria-current="page">
          Team signature
        </a>
        <span className="scene-tabs-context">Used by 8 members</span>
      </nav>
      <div className="cp-editor-grid">
        <SceneCard title="Signature details" description="Shown under every email you send">
          <form
            className="scene-form cp-form"
            onSubmit={(e) => e.preventDefault()}
            onChange={() => {
              setCopied(false);
              setCopyError(false);
            }}
          >
            <div className="cp-field-row">
              <label>
                Full name
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Role
                <input value={role} onChange={(e) => setRole(e.target.value)} />
              </label>
            </div>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </label>
            <div className="cp-field">
              <span className="cp-field-label">Layout</span>
              <FilterTabs
                items={["Classic", "Compact"]}
                value={style}
                onChange={setStyle}
              />
            </div>
            <div className="scene-form-footer">
              <Action
                primary
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(text);
                    setCopied(true);
                    setCopyError(false);
                  } catch {
                    setCopied(false);
                    setCopyError(true);
                  }
                }}
              >
                <IconCopy size={16} />
                Copy signature
              </Action>
              {copied && (
                <span role="status" className="cp-muted">
                  Signature copied.
                </span>
              )}
            </div>
            {copyError && (
              <label>
                Copy manually
                <textarea
                  readOnly
                  value={text}
                  onFocus={(e) => e.target.select()}
                />
                <small role="status">
                  Clipboard access is unavailable. Select and copy the signature
                  above.
                </small>
              </label>
            )}
          </form>
        </SceneCard>
        <div className="cp-stack">
        <section className="cp-preview" aria-label="Live preview">
          <header className="cp-preview-bar">
            <h2>Live preview</h2>
            <span className="cp-muted">As your clients see it</span>
          </header>
          <dl className="cp-preview-meta">
            <div>
              <dt>To</dt>
              <dd>alex@client.example</dd>
            </div>
            <div>
              <dt>Subject</dt>
              <dd>
                <strong>Notes from today’s review</strong>
              </dd>
            </div>
          </dl>
          <div className="cp-preview-canvas is-plain">
            <div className="cp-signature-mail">
              <p>Hi Alex,</p>
              <p>
                Thanks for the time today. The notes and next steps are in the
                project workspace; I’ll share the revised concepts on Friday.
              </p>
              <p>Best,</p>
              <div className="cp-signature" data-style={style.toLowerCase()}>
                <Avatar name="Maya Okafor" size={style === "Classic" ? 56 : 40} />
                <div>
                  <strong>{name || "Your name"}</strong>
                  <span>
                    {role || "Role"} · <b>Acme Studio</b>
                  </span>
                  <ul>
                    <li>
                      <IconMail size={13} aria-hidden="true" />
                      {email}
                    </li>
                    <li>
                      <IconPhone size={13} aria-hidden="true" />
                      {phone}
                    </li>
                    <li>
                      <IconWorld size={13} aria-hidden="true" />
                      acme.example
                    </li>
                    {style === "Classic" && (
                      <li>
                        <IconBrandX size={13} aria-hidden="true" />
                        @acmestudio
                      </li>
                    )}
                  </ul>
                  {style === "Classic" && (
                    <small>Independent thinking. Useful work.</small>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        <SceneCard
          title="Rollout"
          description="Members using the shared signature"
          action={<span className="cp-muted">Updated Sep 21</span>}
        >
          <div className="cp-rollout">
            <AvatarStack
              max={8}
              members={team.map((p) => ({
                id: p.id,
                name: p.name,
                image: `/assets/overtrue/people/${p.id}.svg`,
              }))}
            />
            <p>
              <strong>6 of 8</strong> members synced · June and Tomas will get
              it on their next sign-in
            </p>
          </div>
          <div className="cp-ticks" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} data-on={i < 6 || undefined} />
            ))}
          </div>
        </SceneCard>
        </div>
      </div>
    </Scene>
  );
}

