import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  IconArrowUpRight,
  IconSearch,
  IconChartBar,
  IconForms,
  IconLayoutDashboard,
  IconSettings,
} from "@tabler/icons-react";
import workspacePages from "@/data/workspace/pages.json";
import workspaceNavigation from "@/data/workspace/navigation.json";
import { SearchField } from "@/registry/overtrue/search-field";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { Example } from "./examples";
import { FitPreview } from "./fit-preview";
import { ExampleThumb } from "./example-thumbs";

type NavEntry = {
  title: string;
  href?: string;
  section?: string;
  children?: NavEntry[];
};
type Entry = { path: string; title: string; group: string };

/** Workspace pages grouped the way the workspace navigation groups them. */
const exampleSections = (workspaceNavigation as NavEntry[]).reduce<
  { label: string; entries: Entry[] }[]
>((sections, menu) => {
  const label = menu.section ?? "Workspace";
  let section = sections.find((entry) => entry.label === label);
  if (!section) {
    section = { label, entries: [] };
    sections.push(section);
  }
  const visit = (item: NavEntry, group: string) => {
    if (item.href?.endsWith(".html")) {
      const file = item.href.replace(/^\.\//, "").replace(/\.html$/, "");
      const path = file === "index" ? "/" : `/${file}`;
      const page = workspacePages.find((entry) => entry.path === path);
      section!.entries.push({ path, title: page?.title ?? item.title, group });
    }
    item.children?.forEach((child) =>
      visit(child, item === menu ? menu.title : group),
    );
  };
  visit(menu, menu.title);
  return sections;
}, []);

const sectionId = (label: string) => label.toLowerCase();

const shortcuts = [
  { name: "Dashboard", path: "/", Icon: IconLayoutDashboard },
  { name: "Forms", path: "/form-elements", Icon: IconForms },
  { name: "Charts", path: "/charts", Icon: IconChartBar },
  { name: "Settings", path: "/settings", Icon: IconSettings },
];

/** Keeps the search box responsive while the URL follows (see Catalog). */
function useUrlDraft(value: string, commit: (value: string) => void) {
  const [draft, setDraft] = useState(value);
  const committed = useRef(value);
  useEffect(() => {
    if (value === committed.current) return;
    committed.current = value;
    setDraft(value);
  }, [value]);
  const change = (next: string) => {
    committed.current = next;
    setDraft(next);
    commit(next);
  };
  return [draft, change] as const;
}

export function ExamplesGallery() {
  const [params, setParams] = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const query = params.get("q") ?? "";
  const requested = params.get("section") ?? "all";
  const filter = exampleSections.some(
    (section) => sectionId(section.label) === requested,
  )
    ? requested
    : "all";
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const [queryDraft, setQueryDraft] = useUrlDraft(query, (value) =>
    update("q", value),
  );
  const term = query.trim().toLowerCase();
  const pages = workspacePages.filter((page) =>
    `${page.title} ${page.path}`.toLowerCase().includes(term),
  );
  const visible = exampleSections
    .map((section) => ({
      ...section,
      entries: section.entries.filter((entry) =>
        pages.some((page) => page.path === entry.path),
      ),
    }))
    .filter((section) => section.entries.length);
  const shown = visible.filter(
    (section) => filter === "all" || sectionId(section.label) === filter,
  );
  const shownCount = shown.reduce(
    (total, section) => total + section.entries.length,
    0,
  );
  const options = [
    { value: "all", label: "All", count: pages.length },
    ...exampleSections.map((section) => ({
      value: sectionId(section.label),
      label: section.label,
      count:
        visible.find((entry) => entry.label === section.label)?.entries
          .length ?? 0,
    })),
  ];
  return (
    <main className="dx dx-examples">
      <header className="dx-page-head">
        <p className="dx-eyebrow">Examples</p>
        <h1>A whole studio, page by page.</h1>
        <p className="dx-lead">
          {workspacePages.length} pages from Acme Studio, a sample workspace:
          project boards, client records, billing, settings, and the everyday
          details in between.
        </p>
      </header>

      <section className="dx-feature" aria-labelledby="acme-studio">
        <div className="dx-feature-copy">
          <span className="dx-pill">
            <span aria-hidden="true" />
            Runs locally · sample data
          </span>
          <h2 id="acme-studio">Acme Studio</h2>
          <p>
            A complete sample workspace with navigation, forms, charts, and
            settings. Open it to see every component working together.
          </p>
          <div className="dx-actions">
            <a className="dx-button is-primary" href="/workspace/">
              Open Acme Studio
              <IconArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <nav className="dx-feature-links" aria-label="Jump into Acme Studio">
            {shortcuts.map(({ name, path, Icon }) => (
              <a key={name} href={`/workspace/#${path}`}>
                <Icon size={16} stroke={1.75} aria-hidden="true" />
                {name}
                <IconArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        <div className="dx-feature-preview" inert aria-hidden="true">
          <div className="dx-window-bar">
            <span />
            <span />
            <span />
            <small>acme.studio / overview</small>
          </div>
          <FitPreview width={1100} height={680} fit="crop-tall">
            <div className="example-dashboard-crop">
              <Example name="dashboard" />
            </div>
          </FitPreview>
        </div>
      </section>

      <div className="dx-toolbar">
        <div className="dx-segment-scroll">
          <SegmentedControl
            aria-label="Filter by section"
            className="max-w-none"
            value={filter}
            onValueChange={(value) =>
              update("section", value === "all" ? "" : value)
            }
            options={options.map((option) => ({
              value: option.value,
              label: (
                <>
                  {option.label}
                  <span className="dx-count">{option.count}</span>
                </>
              ),
            }))}
          />
        </div>
        <p className="sr-only" role="status">
          {shownCount} workspace examples
        </p>
        <SearchField
          ref={search}
          containerClassName="dx-search"
          label="Search pages"
          placeholder="Find a page…"
          value={queryDraft}
          onValueChange={setQueryDraft}
          autoComplete="off"
          spellCheck={false}
          name="q"
        />
      </div>

      {shown.map((section) => {
        const groups = [...new Set(section.entries.map((entry) => entry.group))];
        const id = `examples-${sectionId(section.label)}`;
        return (
          <section key={section.label} className="dx-ex-section" aria-labelledby={id}>
            <div className="dx-ex-heading">
              <h2 id={id}>
                {section.label}
                <span>{section.entries.length}</span>
              </h2>
              <p>{groups.join(" · ")}</p>
            </div>
            <div className="example-list dx-ex-grid">
              {section.entries.map((entry) => (
                <a key={entry.path} href={`/workspace/#${entry.path}`}>
                  <span className="dx-ex-thumb">
                    <ExampleThumb path={entry.path} />
                  </span>
                  <span className="dx-ex-body">
                    <span>
                      <strong>{entry.title}</strong>
                      <small>{entry.group}</small>
                    </span>
                    <IconArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        );
      })}
      {!shownCount && (
        <div className="dx-empty">
          <span className="dx-tile" aria-hidden="true">
            <IconSearch size={18} stroke={1.75} />
          </span>
          <h2>No matching pages.</h2>
          <p>Try a different page name, or clear your search.</p>
          <button
            type="button"
            className="dx-button"
            onClick={() => {
              const next = new URLSearchParams(window.location.search);
              next.delete("q");
              next.delete("section");
              setParams(next, { replace: true });
              search.current?.focus();
            }}
          >
            Clear search
          </button>
        </div>
      )}
    </main>
  );
}
