import { useEffect, useRef, useState } from "react";
import { SearchField } from "@/registry/overtrue/search-field";
import { catalogPath, catalog } from "./catalog";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  IconArrowUpRight,
  IconArrowUp,
  IconChevronDown,
  IconListDetails,
} from "@tabler/icons-react";
import { guides } from "./pages";

const sections = [
  ["introduction", "Introduction"],
  ["installation", "Installation"],
  ["namespace", "Namespace"],
  ["theming", "Theming"],
  ["workspace", "Workspace examples"],
  ["credits", "Credits & license"],
] as const;

function DocsNavigation() {
  const { pathname, hash } = useLocation();
  return (
    <nav className="dx-nav" aria-label="Documentation">
      <p className="dx-nav-label">Getting started</p>
      <div className="dx-nav-links">
        {sections.map(([id, label]) => {
          const active =
            pathname === "/docs" && (hash || "#introduction") === `#${id}`;
          return (
            <Link
              key={id}
              to={`/docs#${id}`}
              className={active ? "active" : undefined}
              aria-current={active ? "location" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </div>
      <p className="dx-nav-label">Handbook</p>
      <div className="dx-nav-links">
        {guides.map((guide) => (
          <NavLink key={guide.slug} to={`/docs/${guide.slug}`}>
            {guide.title}
          </NavLink>
        ))}
        <Link to="/components" className="dx-nav-external">
          Browse components <IconArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}

export function DocsSidebar() {
  return (
    <aside className="docs-sidebar dx-sidebar">
      <DocsNavigation />
    </aside>
  );
}

export function DocsMobileNavigation() {
  const { pathname, hash } = useLocation();
  const current =
    guides.find((guide) => pathname === `/docs/${guide.slug}`)?.title ??
    "Getting started";
  return (
    <details key={`${pathname}${hash}`} className="docs-mobile-contents">
      <summary>
        <span>
          <small>Documentation</small>
          {current}
        </span>
        <IconChevronDown size={16} aria-hidden="true" />
      </summary>
      <DocsNavigation />
    </details>
  );
}

type TocItem = { id: string; title: string };

/** "On this page": the article's h2 headings, with the one being read highlighted. */
export function DocsToc() {
  const { pathname } = useLocation();
  const [items, setItems] = useState<TocItem[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const article = document.querySelector<HTMLElement>(".dx-article");
    if (!article) return;
    const headings = [
      ...article.querySelectorAll<HTMLElement>(
        ":scope > h2[id], :scope > section > h2[id]",
      ),
    ];
    setItems(
      headings.map((heading) => ({
        id: heading.id,
        title: heading.dataset.toc ?? heading.textContent ?? "",
      })),
    );
    let frame = 0;
    const update = () => {
      frame = 0;
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 140) current = heading.id;
      }
      if (bottom && window.scrollY > 0)
        current = headings.at(-1)?.id ?? current;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);
  return (
    <aside className="dx-toc">
      {items.length > 0 && (
        <nav aria-label="On this page">
          <p className="dx-toc-label">
            <IconListDetails size={14} aria-hidden="true" />
            On this page
          </p>
          <ol>
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`${pathname}#${item.id}`}
                  className={item.id === active ? "active" : undefined}
                  aria-current={item.id === active ? "location" : undefined}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ol>
          <div className="dx-toc-footer">
            <a
              href="https://github.com/overtrue/ui/issues"
              target="_blank"
              rel="noreferrer"
            >
              Report an issue
              <IconArrowUpRight size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "auto"
                    : "smooth",
                })
              }
            >
              Back to top
              <IconArrowUp size={13} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </aside>
  );
}

export function ComponentSidebar({
  items,
  collection,
  collectionPath,
}: {
  items: (typeof catalog)[number][];
  collection: string;
  collectionPath: string;
}) {
  const [query, setQuery] = useState("");
  const directory = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    const nav = directory.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || !nav.clientHeight) return;
    const link = active.getBoundingClientRect();
    const bounds = nav.getBoundingClientRect();
    if (link.top < bounds.top || link.bottom > bounds.bottom) {
      nav.scrollTop +=
        link.top - bounds.top - (nav.clientHeight - link.height) / 2;
    }
  }, [pathname, query]);
  const filtered = items.filter((item) =>
    `${item.title} ${item.name} ${item.category}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const groups = [...new Set(filtered.map((item) => item.category))];
  return (
    <aside className="docs-sidebar component-sidebar">
      <Link className="back-link" to={collectionPath}>
        ← All {collection.toLowerCase()}
      </Link>
      <SearchField
        ref={search}
        containerClassName="directory-search"
        label={`Find in ${collection.toLowerCase()}`}
        placeholder={`Find ${collection.toLowerCase()}…`}
        autoComplete="off"
        spellCheck={false}
        name="directory-search"
        value={query}
        onValueChange={setQuery}
      />
      <nav
        ref={directory}
        className="component-sidebar-links"
        aria-label={`${collection} directory`}
      >
        {groups.map((group) => (
          <div key={group}>
            <h2>
              {group}
              <span aria-hidden="true">
                {filtered.filter((item) => item.category === group).length}
              </span>
            </h2>
            {filtered
              .filter((item) => item.category === group)
              .map((item) => (
                <NavLink key={item.name} to={catalogPath(item)}>
                  {item.title}
                </NavLink>
              ))}
          </div>
        ))}
        {!filtered.length && (
          <div className="sidebar-empty">
            <p role="status">No matches.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            >
              Clear search
            </button>
          </div>
        )}
      </nav>
    </aside>
  );
}
