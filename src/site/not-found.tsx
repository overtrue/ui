import { Link, useLocation } from "react-router-dom";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBook2,
  IconComponents,
  IconLayoutDashboard,
  IconSearch,
  IconStack2,
} from "@tabler/icons-react";
import { componentCount, blockCount } from "./catalog";
import workspacePages from "@/data/workspace/pages.json";

const destinations = [
  {
    to: "/components",
    title: "Components",
    text: `${componentCount} editable building blocks`,
    Icon: IconComponents,
  },
  {
    to: "/blocks",
    title: "Blocks",
    text: `${blockCount} complete working areas`,
    Icon: IconStack2,
  },
  {
    to: "/docs",
    title: "Documentation",
    text: "Install, theme, and extend",
    Icon: IconBook2,
  },
  {
    to: "/examples",
    title: "Examples",
    text: `${workspacePages.length} workspace pages`,
    Icon: IconLayoutDashboard,
  },
];

function openSearch() {
  document.querySelector<HTMLButtonElement>(".site-search-trigger")?.click();
}

export function NotFoundView({
  title = "Page not found",
  text = "The address may be mistyped, or the page may have moved. Try one of these instead.",
  action = { to: "/", label: "Back to home" },
}: {
  title?: string;
  text?: string;
  action?: { to: string; label: string };
}) {
  const { pathname } = useLocation();
  return (
    <main className="dx-404">
      <div className="dx-404-hero">
        <div className="dx-404-glyph" aria-hidden="true">
          404
        </div>
        <p className="dx-eyebrow">Error 404</p>
        <h1>{title}</h1>
        <p className="dx-404-text">{text}</p>
        <p className="dx-404-path">
          <span>Requested</span>
          <code>{pathname}</code>
        </p>
        <div className="dx-actions">
          <Link className="dx-button is-primary" to={action.to}>
            {action.label}
            <IconArrowRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" className="dx-button is-ghost" onClick={openSearch}>
            <IconSearch size={16} aria-hidden="true" />
            Search the site
          </button>
        </div>
      </div>
      <nav className="dx-404-links" aria-label="Popular destinations">
        {destinations.map(({ to, title, text, Icon }) => (
          <Link key={to} to={to}>
            <span className="dx-tile" aria-hidden="true">
              <Icon size={18} stroke={1.75} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
            <IconArrowUpRight size={15} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </main>
  );
}
