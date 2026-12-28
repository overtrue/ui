import { useCopyText } from "@/registry/overtrue/use-copy";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { documents } from "@/data/workspace/studio";
import { Link, useSearchParams } from "react-router-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook2,
  IconBriefcase,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconClock,
  IconAlertCircle,
  IconCopy,
  IconDownload,
  IconFileText,
  IconKey,
  IconLifebuoy,
  IconMessageCircle,
  IconQuote,
  IconThumbDown,
  IconThumbUp,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { Scene, SceneCard, SearchField, Go, Person, Avatar } from "./shared";

const questions = [
  [
    "How should we organize a new project?",
    "Start with a short brief, one owner, and the next milestone. Add deliverables and supporting files as the work becomes clearer. A useful project is one the whole team can understand.",
    "Projects",
  ],
  [
    "Who can see a client project?",
    "Only workspace members with access to that project. Invite a client as a guest when they need to review work, and keep internal discussions in the team space.",
    "Access",
  ],
  [
    "Where should final files live?",
    "Keep the approved files in the project’s handover folder. Include a short readme with file formats, usage guidance, and a contact for follow-up questions.",
    "Files",
  ],
  [
    "Can we change the delivery date?",
    "Yes. Update the milestone, explain the reason in the project activity, and confirm the new date with the client. Everyone should see the same expectation.",
    "Projects",
  ],
  [
    "How do we make a useful review request?",
    "Share enough context to understand the work, ask one specific question, and say when you need an answer. The best feedback starts with a clear invitation.",
    "Reviews",
  ],
  [
    "What happens when a project is complete?",
    "Publish the handover, record the decisions, and archive the project. The team can still search it later when a similar question comes up.",
    "Projects",
  ],
];

const categoryIcon: Record<string, ReactNode> = {
  "Studio practice": <IconBook2 size={16} stroke={1.75} />,
  "Ways of working": <IconUsers size={16} stroke={1.75} />,
  "Workspace guide": <IconKey size={16} stroke={1.75} />,
  Operations: <IconBriefcase size={16} stroke={1.75} />,
};
const categoryTone: Record<string, string> = {
  "Studio practice": "blue",
  "Ways of working": "violet",
  "Workspace guide": "teal",
  Operations: "amber",
};

/** Wraps every match of `query` in a <mark>, case-insensitively. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  let at = lower.indexOf(needle);
  while (at !== -1) {
    parts.push(text.slice(from, at));
    parts.push(<mark key={at}>{text.slice(at, at + q.length)}</mark>);
    from = at + q.length;
    at = lower.indexOf(needle, from);
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
}

export function Knowledge({ id = "search-results" }: { id?: string }) {
  const faq = id === "faq";
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(
    () => new URLSearchParams(location.hash.split("?")[1]).get("query") ?? "",
  );
  const [category, setCategory] = useState("All guides");
  const q = query.trim().toLowerCase();
  const matchingQuestions = questions.filter((question) =>
    question.join(" ").toLowerCase().includes(q),
  );
  const searchable = documents.filter((document) =>
    `${document.title} ${document.summary}`.toLowerCase().includes(q),
  );
  const matchingDocuments = searchable.filter(
    (document) => category === "All guides" || document.category === category,
  );
  const categories = [
    "All guides",
    ...new Set(documents.map((document) => document.category)),
  ];
  const count = faq ? matchingQuestions.length : matchingDocuments.length;
  return (
    <Scene
      id={id}
      eyebrow="Knowledge"
      title={faq ? "Workspace help" : "Studio handbook"}
      description="Practical guidance, shared standards, and answers from the team."
      meta={
        <>
          <span>
            <IconBook2 size={15} />
            {documents.length} guides
          </span>
          <span>
            <IconLifebuoy size={15} />
            {questions.length} answers
          </span>
          <span>
            <IconClock size={15} />
            Updated Sep 18, 2026
          </span>
        </>
      }
      actions={<Go to="/chat">Ask the team</Go>}
    >
      <div className="scene-page-tabs">
        <Link to="/search-results" aria-current={!faq ? "page" : undefined}>
          Handbook
        </Link>
        <Link to="/faq" aria-current={faq ? "page" : undefined}>
          Questions & answers
        </Link>
        <Link to="/text-features">Working principles</Link>
      </div>
      <div className="cl-split">
        <div className="cl-stack">
          <section className="scene-card cl-list-card">
            <header className="cl-list-head">
              <div>
                <h2>{faq ? "Frequently asked" : "Guides"}</h2>
                <p role="status">
                  {q
                    ? `${count} ${count === 1 ? "result" : "results"} for “${query.trim()}”`
                    : faq
                      ? `${count} answers from the studio team`
                      : `${count} guides · ${category}`}
                </p>
              </div>
              <SearchField
                ref={searchRef}
                value={query}
                onChange={setQuery}
                placeholder={faq ? "Search answers…" : "Search the handbook…"}
              />
            </header>
            {faq ? (
              <div className="cl-faq">
                {matchingQuestions.map(([question, answer, topic], index) => (
                  <details key={question} open={index === 0 || undefined}>
                    <summary>
                      <span className="cl-faq-index" aria-hidden="true">
                        {String(questions.findIndex((x) => x[0] === question) + 1).padStart(2, "0")}
                      </span>
                      <span className="cl-faq-question">
                        <Highlight text={question} query={query} />
                      </span>
                      <span className="cl-chip">{topic}</span>
                      <IconChevronDown
                        className="cl-faq-chevron"
                        size={16}
                        aria-hidden="true"
                      />
                    </summary>
                    <p>
                      <Highlight text={answer} query={query} />
                    </p>
                  </details>
                ))}
              </div>
            ) : (
              <div className="cl-doc-list">
                {matchingDocuments.map((document) => (
                  <Link
                    key={document.title}
                    to={`/prose?guide=${documents.indexOf(document)}`}
                  >
                    <span
                      className="cl-icon-tile"
                      data-tone={categoryTone[document.category]}
                    >
                      {categoryIcon[document.category] ?? (
                        <IconFileText size={16} />
                      )}
                    </span>
                    <span className="cl-doc-body">
                      <span className="cl-doc-kicker">{document.category}</span>
                      <strong>
                        <Highlight text={document.title} query={query} />
                      </strong>
                      <span className="cl-doc-summary">
                        <Highlight text={document.summary} query={query} />
                      </span>
                      <span className="cl-doc-meta">
                        <Avatar name="Nora Jensen" size={18} />
                        Nora Jensen
                        <i aria-hidden="true" />
                        {document.read}
                        <i aria-hidden="true" />
                        Updated Sep 18
                      </span>
                    </span>
                    <IconChevronRight
                      className="cl-doc-chevron"
                      size={16}
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
            {!count && (
              <div className="cl-empty">
                <span className="cl-icon-tile">
                  <IconFileText size={16} />
                </span>
                <h3>No results for “{query}”</h3>
                <p>Try a shorter phrase or browse all guides.</p>
                <button
                  type="button"
                  className="scene-button"
                  onClick={() => {
                    setQuery("");
                    setCategory("All guides");
                    searchRef.current?.focus();
                  }}
                >
                  Clear search
                </button>
              </div>
            )}
            {faq && (
              <footer className="cl-list-foot">
                <span className="cl-icon-tile" data-tone="violet">
                  <IconMessageCircle size={16} />
                </span>
                <div>
                  <strong>Still need help?</strong>
                  <p>The studio team answers within one working day.</p>
                </div>
                <Go to="/chat">Ask a question</Go>
              </footer>
            )}
          </section>
        </div>
        <aside className="cl-stack">
          {!faq && (
            <SceneCard title="Collections">
              <div className="cl-nav-list" role="group" aria-label="Collections">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    <span
                      className="cl-swatch"
                      data-tone={categoryTone[item] ?? "ink"}
                      aria-hidden="true"
                    />
                    {item}
                    <span className="cl-count">
                      {item === "All guides"
                        ? searchable.length
                        : searchable.filter((d) => d.category === item).length}
                    </span>
                  </button>
                ))}
              </div>
            </SceneCard>
          )}
          {faq && (
            <SceneCard title="Popular guides">
              <div className="cl-link-list">
                {documents.slice(0, 3).map((document, index) => (
                  <Link key={document.title} to={`/prose?guide=${index}`}>
                    <span>{document.title}</span>
                    <small>{document.read}</small>
                  </Link>
                ))}
              </div>
            </SceneCard>
          )}
          <SceneCard title="Handbook owner">
            <div className="cl-stack is-tight">
              <Person name="Nora Jensen" subtitle="Content strategy" />
              <p className="cl-muted">
                Bring questions and suggested updates to the weekly studio
                review.
              </p>
            </div>
          </SceneCard>
          <SceneCard title="New to the workspace?">
            <div className="cl-stack is-tight">
              <p className="cl-muted">
                Start with a project brief, one owner, and a clear next
                milestone.
              </p>
              <Go to="/onboarding">Workspace setup</Go>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const guideSections = [
  [
    [
      "Start with the context",
      "A good handover explains what changed, why it changed, and what matters next. Connect the final deliverables to the decisions that shaped them. Someone who wasn’t in the room should still be able to understand the result.",
      "Name the audience, the agreed outcome, and the constraints that still matter. Link to the original brief for the longer story.",
    ],
    [
      "Make the files easy to use",
      "Separate source files from ready-to-use exports. Use names that describe what a file contains. Include the formats people will actually need.",
      "Add a short readme, approved artwork, usage permissions, and a named contact for questions. Check that links work for the people receiving them.",
    ],
    [
      "Keep decisions close",
      "Record choices that are expensive to rediscover: why a direction was selected, what was left out, and which assumptions still need testing.",
      "A short decision record is more useful than a transcript of every meeting. Include the decision, its owner, and the evidence behind it.",
    ],
    [
      "Agree on the next step",
      "Walk through the handover with the people who will use it. Ask them to find a file, explain a decision, and describe the next step.",
      "Treat any hesitation as a chance to make the handover clearer. Agree who maintains the work after delivery.",
    ],
  ],
  [
    [
      "Bring one question",
      "A useful review starts with a decision. Tell the team what you need help with before showing the work.",
      "Share the material in advance and identify the audience, constraints, and current uncertainty.",
    ],
    [
      "Show the work in context",
      "Walk through the task your audience needs to complete. Show the current design and the alternatives you considered.",
      "Keep the review focused on the agreed question. Put unrelated ideas in a follow-up list.",
    ],
    [
      "Separate observations from suggestions",
      "First describe what you noticed and why it matters. Then discuss possible changes.",
      "Use the project goals to evaluate feedback. A preference is useful context, but it is not automatically a requirement.",
    ],
    [
      "Leave with an owner",
      "Write down the decision, the next action, and who will take it forward.",
      "At the next review, begin with the changes made since the previous conversation.",
    ],
  ],
  [
    [
      "Start with the task",
      "Decide what the client needs to do: read a status update, review a deliverable, or contribute directly to the project.",
      "Give them the smallest view that supports that task without exposing unrelated work.",
    ],
    [
      "Choose an access level",
      "A review link suits a single decision. A project invitation suits ongoing collaboration. Workspace membership is for the internal team.",
      "Check whether the client needs to comment or edit before sending the invitation.",
    ],
    [
      "Check the shared material",
      "Open the project as a reviewer. Confirm that files load and that internal notes stay private.",
      "Keep approved deliverables together and explain which version is ready for feedback.",
    ],
    [
      "Review access after delivery",
      "Confirm who should retain access when the engagement ends. Remove temporary invitations and record the handover contact.",
      "Review permissions again whenever a project owner or client contact changes.",
    ],
  ],
  [
    [
      "Define the outcome",
      "Write down what the client needs to achieve and what is outside the initial scope.",
      "Separate known work from assumptions. A short discovery phase can turn the biggest unknowns into a reliable plan.",
    ],
    [
      "Break the work into deliverables",
      "Estimate concrete outputs such as a tested prototype, a content model, or an approved artwork package.",
      "Include review time, revisions, and handover work alongside production time.",
    ],
    [
      "Make uncertainty visible",
      "Use a range while the scope is still changing. Explain which assumptions would move the estimate.",
      "Check team availability and external dependencies before committing to a delivery date.",
    ],
    [
      "Agree the review point",
      "Confirm the estimate with the client and choose a point to review actual progress.",
      "Record scope changes with their time and budget impact so everyone sees the same expectation.",
    ],
  ],
];
const pullQuotes = [
  "Leave the work in a state that makes the next step obvious.",
  "The best feedback starts with a clear invitation, not a finished design.",
  "Give people the smallest view that lets them do their part well.",
  "An estimate is a conversation about uncertainty, not a promise about a date.",
];
const covers = [
  "/assets/overtrue/coastal-center.png",
  "/assets/overtrue/studio-space.png",
  "/assets/overtrue/project-02.webp",
  "/assets/overtrue/material-study.png",
];
const ids = ["context", "files", "decisions", "next"];

function scrollToId(target: string) {
  window.document.getElementById(target)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });
}

export function Article({ id = "prose" }: { id?: string }) {
  const [params] = useSearchParams();
  const requested = Number(params.get("guide") ?? 0);
  const guide =
    Number.isInteger(requested) &&
    requested >= 0 &&
    requested < documents.length
      ? requested
      : 0;
  const document = documents[guide];
  const sections = guideSections[guide];
  const [active, setActive] = useState("context");
  const [progress, setProgress] = useState(0);
  const [helpful, setHelpful] = useState<"yes" | "no" | null>(null);
  const { copy, ok: copied } = useCopyText(location.href);
  const articleRef = useRef<HTMLElement>(null);
  const editorial = id === "editorial-story";
  const specimen = id === "typography";
  useEffect(() => {
    setHelpful(null);
    const update = () => {
      const current = ids
        .map((id) => window.document.getElementById(id))
        .filter((node): node is HTMLElement => Boolean(node))
        .filter((node) => node.getBoundingClientRect().top <= 180)
        .at(-1);
      setActive(current?.id ?? "context");
      const box = articleRef.current?.getBoundingClientRect();
      if (box) {
        const total = box.height - window.innerHeight * 0.6;
        const read = Math.min(
          1,
          Math.max(0, (180 - box.top) / Math.max(total, 1)),
        );
        setProgress(Math.round(read * 100));
      }
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [guide]);
  const previous = guide > 0 ? guide - 1 : null;
  const next = guide < documents.length - 1 ? guide + 1 : null;
  return (
    <Scene
      id={id}
      eyebrow={document.category}
      title={document.title}
      meta={
        <>
          <span>
            <Avatar name="Nora Jensen" size={18} />
            Nora Jensen
          </span>
          <span>
            <IconClock size={15} />
            {document.read}
          </span>
          <span>
            <IconCalendar size={15} />
            Updated Sep 18, 2026
          </span>
        </>
      }
      actions={
        <button
          type="button"
          className="scene-button"
          onClick={copy}
          aria-live="polite"
        >
          {copied ? <IconCheck size={15} /> : copied === false ? <IconAlertCircle size={15} /> : <IconCopy size={15} />}
          {copied === undefined ? "Copy link" : copied ? "Link copied" : "Copy failed"}
        </button>
      }
    >
      <div className="scene-page-tabs">
        <Link to="/search-results">Handbook</Link>
        <span aria-current="page">{document.category}</span>
        <span className="scene-tabs-context">Maintained by Nora Jensen</span>
      </div>
      <div className="cl-read">
        <article
          ref={articleRef}
          className="cl-paper cl-prose"
          data-variant={editorial ? "editorial" : specimen ? "specimen" : undefined}
        >
          {editorial && (
            <figure className="cl-cover">
              <img src={covers[guide]} alt="" />
              <figcaption>
                Acme Studio · Project archive, photographed for the handbook.
              </figcaption>
            </figure>
          )}
          <p className="cl-lead">{document.summary}</p>
          {sections.map(([title, first, second], index) => (
            <Fragment key={title}>
              <section className="cl-section">
                <h2 id={ids[index]}>
                  <span className="cl-section-no" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {title}
                </h2>
                <p>{first}</p>
                <p>{second}</p>
              </section>
              {index === 1 && (
                <figure className="cl-pullquote">
                  <IconQuote size={22} aria-hidden="true" />
                  <blockquote>{pullQuotes[guide]}</blockquote>
                  <figcaption>
                    <Avatar name="Nora Jensen" size={22} />
                    Nora Jensen, Content strategy
                  </figcaption>
                </figure>
              )}
            </Fragment>
          ))}
          {guide === 0 && (
            <section className="cl-section">
              <h3>A predictable folder structure</h3>
              <p>
                Every handover uses the same top-level folders, so people know
                where to look before they open anything. Keep the{" "}
                <code>README.md</code> short and current.
              </p>
              <div className="cl-code">
                <div className="cl-code-bar">
                  <span>Folder structure</span>
                  <small>7 items</small>
                </div>
                <pre>
                  <code>
                    {
                      "handover/\n├── README.md\n├── source/\n├── exports/\n│   ├── print/\n│   └── digital/\n└── guidelines/"
                    }
                  </code>
                </pre>
              </div>
            </section>
          )}
          {specimen && (
            <section className="cl-section">
              <h3>File naming at a glance</h3>
              <div className="cl-table-wrap" tabIndex={0} role="region" aria-label="File naming examples">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Pattern</th>
                      <th>Example</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Source</td>
                      <td><code>project-asset-v03</code></td>
                      <td>visitor-wayfinding-v03.fig</td>
                    </tr>
                    <tr>
                      <td>Export</td>
                      <td><code>asset-format-size</code></td>
                      <td>wordmark-png-2400.png</td>
                    </tr>
                    <tr>
                      <td>Guideline</td>
                      <td><code>topic-guide</code></td>
                      <td>signage-guide.pdf</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <ol>
                <li>Use lowercase words separated by hyphens.</li>
                <li>Put the version last, padded to two digits.</li>
                <li>
                  Press <kbd>⌘</kbd> <kbd>K</kbd> and search a name to check it
                  is unique.
                </li>
              </ol>
            </section>
          )}
          <aside className="cl-callout">
            <strong>In short</strong>
            <ul>
              {sections.map(([title]) => (
                <li key={title}>
                  <IconCheck size={14} aria-hidden="true" />
                  {title}
                </li>
              ))}
            </ul>
          </aside>
          <footer className="cl-article-foot">
            <div className="cl-helpful" role="group" aria-label="Was this guide helpful?">
              <span>
                {helpful
                  ? "Thanks — your answer helps us keep the handbook useful."
                  : "Was this guide helpful?"}
              </span>
              <div>
                <button
                  type="button"
                  aria-pressed={helpful === "yes"}
                  onClick={() => setHelpful("yes")}
                >
                  <IconThumbUp size={15} />
                  Yes
                </button>
                <button
                  type="button"
                  aria-pressed={helpful === "no"}
                  onClick={() => setHelpful("no")}
                >
                  <IconThumbDown size={15} />
                  No
                </button>
              </div>
            </div>
            <nav className="cl-pager" aria-label="More guides">
              {previous !== null ? (
                <Link to={`/${id}?guide=${previous}`}>
                  <small>
                    <IconArrowLeft size={14} />
                    Previous
                  </small>
                  {documents[previous].title}
                </Link>
              ) : (
                <span />
              )}
              {next !== null && (
                <Link to={`/${id}?guide=${next}`} data-align="end">
                  <small>
                    Next
                    <IconArrowRight size={14} />
                  </small>
                  {documents[next].title}
                </Link>
              )}
            </nav>
          </footer>
        </article>
        <aside className="cl-read-aside">
          <nav className="cl-toc" aria-label="In this guide">
            <div className="cl-toc-head">
              <strong>On this page</strong>
              <small>{progress}% read</small>
            </div>
            <div
              className="cl-toc-progress"
              role="progressbar"
              aria-label="Reading progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <ol>
              {sections.map(([title], index) => (
                <li key={ids[index]}>
                  <a
                    href={`#${ids[index]}`}
                    aria-current={active === ids[index] ? "location" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToId(ids[index]);
                    }}
                  >
                    {title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <SceneCard title="Related guides">
            <div className="cl-link-list">
              {documents
                .map((item, index) => ({ item, index }))
                .filter(({ index }) => index !== guide)
                .map(({ item, index }) => (
                  <Link key={item.title} to={`/${id}?guide=${index}`}>
                    <span>{item.title}</span>
                    <small>
                      {item.category} · {item.read}
                    </small>
                  </Link>
                ))}
            </div>
          </SceneCard>
          <SceneCard title="Put it into practice">
            <div className="cl-stack is-tight">
              <p className="cl-muted">
                Use a shared project to keep the brief, files, and next actions
                together.
              </p>
              <Go to="/datagrid">Open a project</Go>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

export function Legal({ id = "license" }: { id?: string }) {
  const license = id === "license";
  const [active, setActive] = useState("");
  const sections = license
    ? [
        {
          id: "use",
          title: "Use and redistribution",
          copy: "The overtrue/ui component source is available under the MIT license. You can use, modify, and distribute it under the terms of that license. Keep the required copyright and license notices with redistributed source.",
        },
        {
          id: "third-party",
          title: "Third-party software",
          copy: "The project includes third-party libraries, icon assets, and adapted styles. Their authors retain their respective rights. The distribution includes the applicable notices.",
        },
        {
          id: "examples",
          title: "Example content",
          copy: "Acme Studio, its people, clients, projects, financial figures, and contact details are fictional examples. They are provided to demonstrate component composition and interface behavior.",
        },
      ]
    : [
        {
          id: "use",
          title: "About this workspace",
          copy: "This is an interactive interface preview. You can explore project records, try forms, and change local demonstration data without creating a real organization or account.",
        },
        {
          id: "data",
          title: "Data and actions",
          copy: "Forms demonstrate interface behavior. They do not create accounts, send messages, process payments, or connect external services. Use fictional details when trying them.",
        },
        {
          id: "storage",
          title: "Local preferences",
          copy: "Theme and consent preferences may be saved in browser storage. Other demonstration records generally last for the current page or workspace session.",
        },
        {
          id: "source",
          title: "Source and licenses",
          copy: "The component source and its third-party dependencies remain subject to their respective licenses. Review the license and attribution files before redistributing source.",
        },
      ];
  const glance = license
    ? [
        {
          title: "Permissions",
          tone: "success",
          items: ["Commercial use", "Modification", "Distribution", "Private use"],
        },
        {
          title: "Conditions",
          tone: "info",
          items: ["Keep the license and copyright notice"],
        },
        {
          title: "Limitations",
          tone: "danger",
          items: ["No liability", "No warranty"],
        },
      ]
    : [
        {
          title: "You can",
          tone: "success",
          items: ["Explore every page", "Try forms with fictional data", "Change local preferences"],
        },
        {
          title: "Kept locally",
          tone: "info",
          items: ["Theme and consent choices"],
        },
        {
          title: "Never happens",
          tone: "danger",
          items: ["Real accounts or payments", "Messages sent to anyone"],
        },
      ];
  useEffect(() => {
    const update = () => {
      const current = sections
        .map((section) => window.document.getElementById(section.id))
        .filter((node): node is HTMLElement => Boolean(node))
        .filter((node) => node.getBoundingClientRect().top <= 200)
        .at(-1);
      setActive(current?.id ?? sections[0].id);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
    // `sections` is derived from the page id, so the id is the only dependency.
  }, [id]);
  return (
    <Scene
      id={id}
      eyebrow="Legal"
      title={license ? "License & attribution" : "Workspace terms"}
      description={
        license
          ? "Source usage, redistribution, and third-party notices."
          : "How this demonstration workspace handles data and actions."
      }
      meta={
        <>
          <span>
            <IconCalendar size={15} />
            Effective September 1, 2026
          </span>
          <span>
            <IconFileText size={15} />
            {license ? "MIT license" : "Demo terms · v2.1"}
          </span>
        </>
      }
      actions={
        <a className="scene-button" href="/LICENSE.txt" download>
          <IconDownload size={15} />
          Download
        </a>
      }
    >
      <nav className="scene-page-tabs">
        <Link to="/license" aria-current={license ? "page" : undefined}>
          License
        </Link>
        <Link
          to="/terms-of-service"
          aria-current={!license ? "page" : undefined}
        >
          Workspace terms
        </Link>
      </nav>
      <div className="cl-read">
        <article className="cl-paper cl-prose">
          <p className="cl-lead">
            {license
              ? "Editable source for your own application. Copy it, change it, ship it — just keep the notice."
              : "A workspace preview with fictional records. Nothing you do here leaves your browser."}
          </p>
          <div className="cl-glance" aria-label="At a glance">
            {glance.map((group) => (
              <div key={group.title} data-tone={group.tone}>
                <strong>{group.title}</strong>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>
                      {group.tone === "danger" ? (
                        <IconX size={14} aria-hidden="true" />
                      ) : (
                        <IconCheck size={14} aria-hidden="true" />
                      )}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {sections.map((section, index) => (
            <section key={section.id} className="cl-section">
              <h2 id={section.id}>
                <span className="cl-section-no" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>
              <p>{section.copy}</p>
            </section>
          ))}
          <div className="cl-files">
            {[
              { href: "/LICENSE.txt", name: "LICENSE.txt", note: "MIT license · Plain text" },
              {
                href: "/THIRD_PARTY_NOTICES.txt",
                name: "THIRD_PARTY_NOTICES.txt",
                note: "Attribution for bundled libraries",
              },
            ].map((file) => (
              <a key={file.href} href={file.href} download>
                <span className="cl-icon-tile">
                  <IconFileText size={16} />
                </span>
                <span>
                  <strong>{file.name}</strong>
                  <small>{file.note}</small>
                </span>
                <IconDownload size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </article>
        <aside className="cl-read-aside">
          <nav className="cl-toc" aria-label="On this page">
            <div className="cl-toc-head">
              <strong>On this page</strong>
            </div>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={active === section.id ? "location" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      scrollToId(section.id);
                    }}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <SceneCard title="Privacy">
            <div className="cl-stack is-tight">
              <p className="cl-muted">
                Review which preferences this workspace keeps in your browser.
              </p>
              <Go to="/cookie-banner">Privacy preferences</Go>
            </div>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
