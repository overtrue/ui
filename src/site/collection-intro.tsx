import { Link } from "react-router-dom";
import { IconArrowDown, IconArrowRight } from "@tabler/icons-react";
import { componentCount, blockCount, cardCount } from "./catalog";

export function CollectionIntro({ blocks }: { blocks: boolean }) {
  return (
    <header className="cx-intro">
      <h1>{blocks ? "Blocks" : "Components"}</h1>
      <div>
        <p className="cx-lede">
          {blocks
            ? "Try a complete workflow or pick a single card. Each comes with sample data and editable source."
            : `Try ${componentCount} components in the browser. Inspect the source and install just what you need.`}
        </p>
        <nav
          className="cx-shortcuts"
          aria-label={blocks ? "Block collections" : "Component resources"}
        >
          {blocks ? (
            <>
              <a href="#composed-blocks" className="cx-text-link">
                Composed blocks{" "}
                <span className="text-muted-foreground tabular-nums">
                  {blockCount}
                </span>{" "}
                <IconArrowDown size={14} aria-hidden="true" />
              </a>
              <a href="#card-collection-title" className="cx-text-link">
                Card patterns{" "}
                <span className="text-muted-foreground tabular-nums">
                  {cardCount}
                </span>{" "}
                <IconArrowDown size={14} aria-hidden="true" />
              </a>
            </>
          ) : (
            <Link className="cx-text-link" to="/blocks">
              Browse blocks <IconArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          <Link className="cx-text-link" to="/docs">
            Installation guide <IconArrowRight size={14} aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
