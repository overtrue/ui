import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { IconArrowRight } from "@tabler/icons-react";
import {
  componentCount,
  blockCount,
  cardCount,
  componentCategories,
} from "./catalog";

/** Page header for the /components and /blocks indexes. */
export function CollectionIntro({
  blocks = false,
  children,
}: {
  blocks?: boolean;
  /** Replaces the default figures on the right, e.g. collection shortcuts. */
  children?: ReactNode;
}) {
  return (
    <header className="cx-intro">
      <div className="cx-intro-copy">
        <p className="cx-eyebrow">
          {blocks ? "Composed interfaces" : "Component library"}
        </p>
        <h1>{blocks ? "Blocks" : "Components"}</h1>
        <p className="cx-lede">
          {blocks
            ? `${blockCount} composed interfaces and ${cardCount} cards from the workspace examples. Install one, then adapt the layout, fields, and actions to your product.`
            : `${componentCount} charts, metrics, tables, and the details in between. Live previews, full source, and a one-line install. Ready to make your own.`}
        </p>
        <Link className="cx-text-link" to="/docs">
          Installation guide <IconArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
      {children ?? (
        <dl className="cx-ledger">
          <div>
            <dt>Components</dt>
            <dd>{componentCount}</dd>
          </div>
          <div>
            <dt>Categories</dt>
            <dd>{componentCategories.length}</dd>
          </div>
          <div>
            <dt>Blocks</dt>
            <dd>{blockCount}</dd>
          </div>
        </dl>
      )}
    </header>
  );
}
