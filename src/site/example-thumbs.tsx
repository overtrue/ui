import type { ReactNode } from "react";

/**
 * Quiet wireframe thumbnails for the workspace gallery. Each page maps to a
 * page "kind"; the drawing only hints at the layout, so 130 cards stay calm.
 */
type Kind =
  | "dashboard"
  | "timeline"
  | "inbox"
  | "calendar"
  | "gallery"
  | "board"
  | "table"
  | "form"
  | "profile"
  | "pricing"
  | "chart"
  | "article"
  | "auth"
  | "status"
  | "map"
  | "ui"
  | "layout";

const kinds: Partial<Record<Kind, string>> = {
  dashboard: "index operations-overview ai-usage finance revenue widgets high-order",
  timeline: "agent-run tracking steps tour",
  inbox: "email-inbox chat activity lists",
  calendar: "fullcalendar",
  gallery:
    "cards gallery photogrid lightbox carousel creative-review artwork-review cards-masonry card-gradients card-actions illustrations avatars icons flags social-icons colors patterns payment-providers",
  board: "tasks sortable",
  table:
    "tasks-list users accounts recurring datagrid datatables tables logs client-overview emails signatures open-positions",
  form: "wizard form-layout settings onboarding form-elements colorpicker dropzone stars-rating wysiwyg pay settings-plan",
  profile: "profile",
  pricing: "pricing pricing-table",
  chart: "spending forecast budgets goals charts-advanced charts uptime progress",
  article:
    "help-center search-results prose editorial-story text-features faq terms-of-service license typography invoice accordion scroll-spy",
  auth: "2-step-verification-code 2-step-verification auth-lock forgot-password sign-in-cover sign-in-illustration sign-in-link sign-in sign-up trial-ended",
  status: "blank empty error-404 error-500 error-maintenance page-loader placeholder",
  map: "map-fullsize maps-vector maps",
};
const lookup = new Map<string, Kind>();
for (const [kind, files] of Object.entries(kinds))
  for (const file of files.split(" ")) lookup.set(file, kind as Kind);

export function thumbKind(path: string): Kind {
  const file = path === "/" ? "index" : path.slice(1);
  if (file.startsWith("layout-")) return "layout";
  return lookup.get(file) ?? "ui";
}

/* Fills are classes so light and dark themes can recolor them. */
const r = (
  x: number,
  y: number,
  w: number,
  h: number,
  c = "a",
  rx = 1.5,
) => <rect x={x} y={y} width={w} height={h} rx={rx} className={`w-${c}`} />;
const lines = (x: number, y: number, widths: number[], gap = 6, c = "b") =>
  widths.map((w, i) => (
    <rect
      key={i}
      x={x}
      y={y + i * gap}
      width={w}
      height={2}
      rx={1}
      className={`w-${c}`}
    />
  ));

function Chrome({
  children,
  variant = "sidebar",
  dark = false,
}: {
  children?: ReactNode;
  variant?: string;
  dark?: boolean;
}) {
  if (variant === "top")
    return (
      <>
        {r(0, 0, 160, 12, dark ? "k" : "s", 0)}
        <circle cx={8} cy={6} r={2.5} className="w-p" />
        {lines(16, 5, [14], 0)}
        {r(36, 5, 12, 2, "b", 1)}
        {r(52, 5, 12, 2, "b", 1)}
        {r(68, 5, 12, 2, "b", 1)}
        {children}
      </>
    );
  const right = variant === "right";
  const w = variant === "narrow" ? 14 : 32;
  return (
    <>
      {r(right ? 160 - w : 0, 0, w, 100, dark ? "k" : "s", 0)}
      <circle cx={(right ? 160 - w : 0) + 7} cy={8} r={2.5} className="w-p" />
      {variant !== "narrow" &&
        lines((right ? 160 - w : 0) + 6, 18, [18, 14, 20, 12, 16], 7)}
      {variant === "narrow" &&
        [18, 26, 34, 42].map((y) => (
          <rect key={y} x={4} y={y} width={6} height={4} rx={1.5} className="w-b" />
        ))}
      {children}
    </>
  );
}

function Body({ kind }: { kind: Kind }) {
  const X = 40;
  switch (kind) {
    case "dashboard":
      return (
        <>
          {lines(X, 9, [28], 0, "d")}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {r(X + i * 38, 17, 34, 17, "c", 2.5)}
              {lines(X + 4 + i * 38, 21, [12, 18], 6, i === 0 ? "p" : "b")}
            </g>
          ))}
          {r(X, 38, 72, 54, "c", 2.5)}
          <path
            d="M44 82 L52 76 L60 78 L68 68 L76 71 L84 60 L92 63 L100 52 L108 55"
            className="w-line"
          />
          <path
            d="M44 82 L52 76 L60 78 L68 68 L76 71 L84 60 L92 63 L100 52 L108 55 L108 88 L44 88 Z"
            className="w-area"
          />
          {r(X + 76, 38, 38, 54, "c", 2.5)}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx={X + 82} cy={46 + i * 11} r={2.5} className="w-b" />
              {lines(X + 87, 45 + i * 11, [20], 0)}
            </g>
          ))}
        </>
      );
    case "timeline":
      return (
        <>
          {lines(X, 9, [34], 0, "d")}
          {r(X, 17, 114, 75, "c", 2.5)}
          {[
            [6, 30, "b"],
            [20, 46, "p"],
            [40, 26, "b"],
            [30, 52, "p"],
            [64, 38, "b"],
            [82, 24, "p"],
          ].map(([x, w, c], i) => (
            <g key={i}>
              {lines(X + 4, 25 + i * 10, [10], 0)}
              {r(X + 18 + (x as number) * 0.9, 23.5 + i * 10, (w as number) * 0.9, 5, c as string, 1.5)}
            </g>
          ))}
        </>
      );
    case "inbox":
      return (
        <>
          {r(X, 9, 42, 83, "c", 2.5)}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              {i === 1 && r(X + 2, 11 + i * 13, 38, 12, "m", 2)}
              <circle cx={X + 7} cy={17 + i * 13} r={2.5} className={i === 1 ? "w-p" : "w-b"} />
              {lines(X + 12, 14 + i * 13, [18, 24], 5)}
            </g>
          ))}
          {r(X + 46, 9, 68, 83, "c", 2.5)}
          {lines(X + 52, 16, [34], 0, "d")}
          {lines(X + 52, 28, [56, 52, 58, 40, 54, 30], 6)}
          {r(X + 52, 76, 56, 10, "m", 2)}
        </>
      );
    case "calendar":
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {r(X, 17, 114, 75, "c", 2.5)}
          {Array.from({ length: 35 }, (_, i) => (
            <rect
              key={i}
              x={X + 3 + (i % 7) * 15.6}
              y={21 + Math.floor(i / 7) * 14}
              width={14}
              height={12}
              rx={1.5}
              className={[9, 17, 24, 30].includes(i) ? "w-p" : [3, 12, 20].includes(i) ? "w-b" : "w-m"}
            />
          ))}
        </>
      );
    case "gallery":
      return (
        <>
          {lines(X, 9, [28], 0, "d")}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              {r(X + (i % 3) * 38.5, 17 + Math.floor(i / 3) * 38, 36, 26, i === 1 ? "p2" : i === 3 ? "g" : "m", 2.5)}
              {lines(X + (i % 3) * 38.5, 46 + Math.floor(i / 3) * 38, [22], 0)}
            </g>
          ))}
        </>
      );
    case "board":
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {[0, 1, 2].map((col) => (
            <g key={col}>
              {r(X + col * 38.5, 17, 36, 75, "m", 2.5)}
              {[0, 1, 2].slice(0, 3 - (col === 2 ? 1 : 0)).map((row) => (
                <g key={row}>
                  {r(X + 2 + col * 38.5, 21 + row * 22, 32, 19, "c", 2)}
                  {lines(X + 6 + col * 38.5, 26 + row * 22, [20, 14], 5)}
                  {row === 0 && r(X + 6 + col * 38.5, 35 + row * 22, 9, 2.5, col === 1 ? "p" : "b", 1)}
                </g>
              ))}
            </g>
          ))}
        </>
      );
    case "table":
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {r(X, 17, 114, 75, "c", 2.5)}
          {r(X, 17, 114, 9, "m", 2.5)}
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              {i > 0 && <rect x={X} y={26 + i * 9.4} width={114} height={0.6} className="w-b" />}
              <circle cx={X + 7} cy={31 + i * 9.4} r={2.2} className="w-b" />
              {lines(X + 13, 30 + i * 9.4, [22], 0)}
              {lines(X + 46, 30 + i * 9.4, [18], 0)}
              {r(X + 76, 28.8 + i * 9.4, 14, 4, i % 3 === 0 ? "p2" : "m", 2)}
              {lines(X + 98, 30 + i * 9.4, [10], 0)}
            </g>
          ))}
        </>
      );
    case "form":
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {r(X, 17, 114, 75, "c", 2.5)}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {lines(X + 6, 23 + i * 17, [16], 0)}
              {r(X + 6, 27 + i * 17, i === 2 ? 46 : 102, 8, "i", 2)}
            </g>
          ))}
          {r(X + 58, 61, 50, 8, "i", 2)}
          {r(X + 82, 80, 26, 7, "p", 2)}
          {r(X + 60, 80, 19, 7, "i", 2)}
        </>
      );
    case "profile":
      return (
        <>
          {r(X, 9, 114, 26, "p2", 2.5)}
          <circle cx={X + 16} cy={36} r={9} className="w-c w-ring" />
          {lines(X + 30, 39, [30, 20], 5, "d")}
          {r(X, 52, 54, 40, "c", 2.5)}
          {lines(X + 5, 58, [34, 40, 28, 36], 6)}
          {r(X + 58, 52, 56, 40, "c", 2.5)}
          {lines(X + 63, 58, [38, 30, 42], 6)}
          {r(X + 63, 80, 20, 6, "p", 2)}
        </>
      );
    case "pricing":
      return (
        <>
          {lines(X + 38, 9, [38], 0, "d")}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {r(X + i * 38.5, 18, 36, 74, "c", 2.5)}
              {i === 1 && <rect x={X + 38.5} y={18} width={36} height={74} rx={2.5} className="w-outline" />}
              {lines(X + 5 + i * 38.5, 24, [14], 0)}
              {r(X + 5 + i * 38.5, 31, 18, 5, "d", 1)}
              {lines(X + 5 + i * 38.5, 44, [24, 20, 26, 18], 6)}
              {r(X + 5 + i * 38.5, 80, 26, 7, i === 1 ? "p" : "i", 2)}
            </g>
          ))}
        </>
      );
    case "chart":
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {r(X, 17, 114, 75, "c", 2.5)}
          {lines(X + 6, 23, [24], 0)}
          {r(X + 6, 28, 20, 5, "d", 1)}
          {[22, 30, 18, 36, 28, 42, 34, 46, 38, 30, 44, 50].map((h, i) => (
            <rect
              key={i}
              x={X + 7 + i * 8.6}
              y={87 - h}
              width={5.4}
              height={h}
              rx={1.4}
              className={i === 11 ? "w-p" : i % 2 ? "w-p2" : "w-b"}
            />
          ))}
        </>
      );
    case "article":
      return (
        <>
          {r(X + 4, 9, 106, 83, "c", 2.5)}
          {lines(X + 14, 17, [26], 0, "p")}
          {r(X + 14, 23, 64, 5, "d", 1)}
          {lines(X + 14, 36, [84, 80, 86, 62], 6)}
          {r(X + 14, 62, 86, 12, "m", 2)}
          {lines(X + 14, 80, [82, 70], 6)}
        </>
      );
    case "map":
      return (
        <>
          {r(X, 9, 114, 83, "c", 2.5)}
          <path
            d="M50 40 q8 -14 22 -10 t18 4 q10 -8 20 0 t14 12 q-4 12 -16 10 t-18 8 q-12 6 -22 -2 t-18 -22 z"
            className="w-m"
          />
          <path d="M112 62 q10 -6 20 0 q6 10 -2 18 q-12 4 -18 -6 z" className="w-m" />
          <path d="M60 70 q6 -4 12 0 q2 8 -4 12 q-8 0 -8 -12 z" className="w-m" />
          {[
            [70, 38],
            [96, 46],
            [124, 70],
            [66, 76],
          ].map(([cx, cy]) => (
            <g key={cx}>
              <circle cx={cx} cy={cy} r={5} className="w-p2" />
              <circle cx={cx} cy={cy} r={2} className="w-p" />
            </g>
          ))}
        </>
      );
    case "ui":
    default:
      return (
        <>
          {lines(X, 9, [30], 0, "d")}
          {r(X, 17, 114, 34, "c", 2.5)}
          {r(X + 6, 23, 22, 7, "p", 2)}
          {r(X + 31, 23, 22, 7, "i", 2)}
          {r(X + 56, 23, 22, 7, "i", 2)}
          {r(X + 6, 36, 12, 4, "p2", 2)}
          {r(X + 21, 36, 14, 4, "m", 2)}
          {r(X + 38, 36, 10, 4, "g", 2)}
          {r(X + 90, 23, 16, 7, "m", 3.5)}
          <circle cx={X + 102} cy={26.5} r={2.6} className="w-p" />
          {r(X, 55, 55, 37, "c", 2.5)}
          {lines(X + 5, 61, [30, 40, 36, 24], 6)}
          {r(X + 59, 55, 55, 37, "c", 2.5)}
          {r(X + 64, 61, 45, 8, "p2", 2)}
          {lines(X + 64, 75, [40, 30], 6)}
        </>
      );
  }
}

function Centered({ kind }: { kind: "auth" | "status" }) {
  if (kind === "status")
    return (
      <>
        <circle cx={80} cy={36} r={13} className="w-m" />
        <circle cx={80} cy={36} r={6} className="w-p2" />
        {r(56, 56, 48, 5, "d", 1)}
        {lines(50, 66, [60, 44], 6)}
        {r(66, 80, 28, 8, "p", 2)}
      </>
    );
  return (
    <>
      {r(48, 12, 64, 78, "c", 3)}
      <circle cx={80} cy={23} r={4} className="w-p" />
      {r(64, 31, 32, 3, "d", 1)}
      {lines(56, 41, [14], 0)}
      {r(56, 45, 48, 8, "i", 2)}
      {lines(56, 58, [14], 0)}
      {r(56, 62, 48, 8, "i", 2)}
      {r(56, 75, 48, 8, "p", 2)}
    </>
  );
}

function layoutVariant(path: string) {
  if (/horizontal|navbar/.test(path)) return "top";
  if (/vertical-right/.test(path)) return "right";
  if (/folded|condensed/.test(path)) return "narrow";
  if (/transparent/.test(path)) return "plain";
  return "sidebar";
}

export function ExampleThumb({ path }: { path: string }) {
  const kind = thumbKind(path);
  let body: ReactNode;
  if (kind === "auth" || kind === "status") body = <Centered kind={kind} />;
  else if (kind === "layout") {
    const variant = layoutVariant(path);
    const left = variant === "top" ? 8 : variant === "right" ? 8 : variant === "narrow" ? 22 : 40;
    const width = variant === "top" ? 144 : variant === "right" ? 112 : variant === "narrow" ? 130 : 112;
    const top = variant === "top" ? 20 : 9;
    body = (
      <Chrome variant={variant} dark={path.includes("dark")}>
        {lines(left, top, [30], 0, "d")}
        {[0, 1, 2].map((i) => (
          <g key={i}>{r(left + i * (width / 3), top + 8, width / 3 - 3, 16, "c", 2.5)}</g>
        ))}
        {r(left, top + 28, width * 0.62, 92 - top - 28, "c", 2.5)}
        {r(left + width * 0.62 + 3, top + 28, width * 0.38 - 3, 92 - top - 28, "c", 2.5)}
      </Chrome>
    );
  } else
    body = (
      <Chrome>
        <Body kind={kind} />
      </Chrome>
    );
  return (
    <svg
      className="dx-thumb-svg"
      viewBox="0 0 160 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-kind={kind}
    >
      {body}
    </svg>
  );
}
