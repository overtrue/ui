import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  IconActivity,
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconBrandGithub,
  IconCheck,
  IconClock,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconFileImport,
  IconFolderPlus,
  IconKey,
  IconLock,
  IconMail,
  IconMessage2,
  IconPlugConnected,
  IconQrcode,
  IconRefresh,
  IconSearch,
  IconShieldCheck,
  IconShieldLock,
  IconSparkles,
  IconTool,
  IconUsers,
} from "@tabler/icons-react";
import { Scene, SceneCard, Go } from "./shared";

/* ------------------------------------------------------------------------ */
/* Small pieces shared by the auth and state pages                          */
/* ------------------------------------------------------------------------ */

const PEOPLE: Record<string, string> = {
  "Maya Okafor": "maya",
  "Leo Nakamura": "leo",
  "Ines Duarte": "ines",
  "Samir Haddad": "samir",
  "June Park": "june",
  "Alina Petrova": "alina",
  "Tomas Silva": "tomas",
  "Nora Jensen": "nora",
};

export function Face({
  name,
  size = 28,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <img
      className={"asx-face" + (className ? ` ${className}` : "")}
      src={`/assets/overtrue/people/${PEOPLE[name] ?? "guest"}.svg`}
      alt={name}
      width={size}
      height={size}
    />
  );
}

export function Brand() {
  return (
    <Link to="/" className="asx-brand" aria-label="Acme Studio home">
      <span className="asx-brand-mark" aria-hidden="true">
        A
      </span>
      <span>Acme Studio</span>
    </Link>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.9a5.04 5.04 0 0 1-2.19 3.31v2.75h3.54c2.08-1.91 3.25-4.73 3.25-8.07Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.96 0 5.45-.98 7.26-2.66l-3.54-2.75c-.98.66-2.24 1.05-3.72 1.05-2.86 0-5.29-1.93-6.15-4.53H2.2v2.84A10.99 10.99 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.85 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.2a11 11 0 0 0 0 9.9l3.65-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.61 0 3.06.55 4.2 1.64l3.14-3.14A10.53 10.53 0 0 0 12 1 10.99 10.99 0 0 0 2.2 7.05l3.65 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

/** Visual six-slot code field over one real input (keeps autofill and a11y). */
function OtpField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, 5);
  return (
    <div className="asx-otp" data-focused={focused || undefined}>
      <input
        id="auth-code"
        className="asx-otp-input"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        aria-describedby="auth-code-hint"
      />
      <div className="asx-otp-slots" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="asx-otp-slot"
            data-filled={value[i] ? true : undefined}
            data-active={
              focused && i === active && value.length < 6 ? true : undefined
            }
          >
            {value[i] ?? ""}
            {focused && i === active && !value[i] && (
              <i className="asx-otp-caret" />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Deterministic, decorative QR-style code (not scannable). */
function QrMock() {
  const n = 21;
  const finder = (x: number, y: number) =>
    [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ].some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7);
  const cells: string[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (!finder(x, y) && ((x * 7 + y * 13 + x * y * 3) % 5 < 2 || (x ^ y) % 7 === 0))
        cells.push(`M${x} ${y}h1v1h-1z`);
  const eye = (x: number, y: number) =>
    `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
  return (
    <span className="asx-qr" aria-hidden="true">
      <svg viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
        <path fillRule="evenodd" d={eye(0, 0) + eye(n - 7, 0) + eye(0, n - 7)} />
        <path d={cells.join("")} />
      </svg>
    </span>
  );
}

function passwordScore(value: string) {
  if (value.length < 8) return 0;
  return (
    1 +
    [/[A-Z]/.test(value) && /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(
      Boolean,
    ).length
  );
}

/* ------------------------------------------------------------------------ */
/* Visual panels for the split sign-in layouts                              */
/* ------------------------------------------------------------------------ */

const MINI_BARS = [
  [38, 22],
  [52, 30],
  [44, 26],
  [61, 34],
  [48, 31],
  [70, 40],
  [58, 36],
  [76, 44],
  [64, 38],
  [82, 50],
  [72, 46],
  [90, 54],
];

function Quote({
  name,
  role,
  children,
}: {
  name: string;
  role: string;
  children: ReactNode;
}) {
  return (
    <figure className="asx-quote">
      <blockquote>{children}</blockquote>
      <figcaption>
        <Face name={name} size={32} />
        <span>
          <strong>{name}</strong>
          <small>{role}</small>
        </span>
      </figcaption>
    </figure>
  );
}

function WorkspacePanel() {
  return (
    <aside className="asx-panel is-workspace" aria-label="About Acme Studio">
      <div className="asx-panel-mesh" aria-hidden="true" />
      <div className="asx-panel-top">
        <span className="asx-chip">
          <IconSparkles size={13} stroke={1.75} />
          New · Review threads now sync with Figma
        </span>
      </div>
      <div className="asx-mini-stage" aria-hidden="true">
        <div className="asx-mini">
          <div className="asx-mini-bar">
            <i />
            <i />
            <i />
            <span>acme.studio/overview</span>
          </div>
          <div className="asx-mini-body">
            <div className="asx-mini-side">
              <span className="asx-mini-org">
                <b>A</b>Acme Studio
              </span>
              {["Overview", "Projects", "Reviews", "Clients", "Files"].map(
                (item, index) => (
                  <span key={item} data-active={index === 0 || undefined}>
                    <em />
                    {item}
                  </span>
                ),
              )}
            </div>
            <div className="asx-mini-main">
              <div className="asx-mini-head">
                <strong>Good morning, Maya</strong>
                <small>6 projects in flight · 2 reviews today</small>
              </div>
              <div className="asx-mini-kpis">
                {[
                  ["Active projects", "12", "+2", "blue"],
                  ["On-time delivery", "94%", "+3.1%", "teal"],
                  ["Hours logged", "1,284", "+8.2%", "violet"],
                ].map(([label, value, delta, tone]) => (
                  <div key={label} className="asx-mini-kpi">
                    <span className="asx-mini-kpi-label">
                      <b data-tone={tone} />
                      {label}
                    </span>
                    <strong>{value}</strong>
                    <small>{delta} this month</small>
                  </div>
                ))}
              </div>
              <div className="asx-mini-chart">
                <div className="asx-mini-chart-head">
                  <strong>Delivery hours</strong>
                  <span>
                    <b data-tone="blue" />
                    Billable
                    <b data-tone="muted" />
                    Internal
                  </span>
                </div>
                <div className="asx-mini-bars">
                  {MINI_BARS.map(([a, b], index) => (
                    <span key={index}>
                      <i style={{ height: `${a}%` }} />
                      <i style={{ height: `${b}%` }} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="asx-mini-toast">
          <span className="asx-mini-toast-icon">
            <IconCheck size={13} stroke={2.25} />
          </span>
          <span>
            <strong>Identity system approved</strong>
            <small>Maya Okafor · just now</small>
          </span>
        </div>
      </div>
      <Quote name="June Park" role="Design lead, Ceramics studio">
        “We moved six client projects into Acme Studio in a week. Reviews that
        used to take days now close in an afternoon.”
      </Quote>
    </aside>
  );
}

function TrialPanel() {
  return (
    <aside className="asx-panel is-trial" aria-label="What’s included">
      <div className="asx-panel-mesh" aria-hidden="true" />
      <div className="asx-panel-top">
        <span className="asx-chip">14-day trial · No card required</span>
      </div>
      <div className="asx-trial">
        <h2>Everything your studio needs to ship client work.</h2>
        <ul className="asx-checks">
          {[
            ["Unlimited projects", "Briefs, tasks, files and reviews in one place."],
            ["Client review links", "Share work for sign-off without extra seats."],
            ["Time and budgets", "Track hours against scope as work moves."],
            ["Admin controls", "SSO, roles and audit history on every plan."],
          ].map(([title, copy]) => (
            <li key={title}>
              <span className="asx-check">
                <IconCheck size={12} stroke={2.5} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{copy}</small>
              </span>
            </li>
          ))}
        </ul>
        <div className="asx-changelog">
          <div className="asx-changelog-head">
            <strong>What’s new</strong>
            <span>Changelog</span>
          </div>
          {[
            ["Dec 04", "Review threads sync with Figma comments"],
            ["Nov 27", "Budget alerts at 80% of scoped hours"],
            ["Nov 18", "Faster file previews for 4K renders"],
          ].map(([date, copy]) => (
            <div key={date} className="asx-changelog-row">
              <time>{date}</time>
              <span>{copy}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="asx-social-proof">
        <span className="asx-stack">
          {["Maya Okafor", "Leo Nakamura", "June Park", "Ines Duarte"].map(
            (name) => (
              <Face key={name} name={name} size={26} />
            ),
          )}
        </span>
        <span>
          Trusted by <strong>2,400+</strong> product and design studios
        </span>
      </div>
    </aside>
  );
}

function CoverPanel() {
  return (
    <aside className="asx-panel is-cover" aria-label="Acme Studio">
      <img
        className="asx-cover-photo"
        src="/assets/overtrue/studio-space.png"
        alt="The Acme Studio team’s creative workspace"
      />
      <div className="asx-cover-shade" aria-hidden="true" />
      <div className="asx-panel-top">
        <span className="asx-chip is-glass">Studio space · Copenhagen</span>
      </div>
      <Quote name="Nora Jensen" role="Founder, Independent press">
        “Acme Studio is where our editorial and design teams finally meet. One
        brief, one review, one place to ship.”
      </Quote>
    </aside>
  );
}

function IllustrationPanel() {
  const orbit = [
    ["Maya Okafor", "a"],
    ["Leo Nakamura", "b"],
    ["June Park", "c"],
    ["Ines Duarte", "d"],
    ["Samir Haddad", "e"],
    ["Nora Jensen", "f"],
  ];
  return (
    <aside className="asx-panel is-illustration" aria-label="Acme Studio">
      <div className="asx-panel-mesh" aria-hidden="true" />
      <div className="asx-orbit" aria-hidden="true">
        <svg viewBox="0 0 400 400" className="asx-orbit-rings">
          <circle cx="200" cy="200" r="72" />
          <circle cx="200" cy="200" r="128" />
          <circle cx="200" cy="200" r="188" strokeDasharray="2 6" />
          <path d="M200 128 L290 110" />
          <path d="M200 272 L104 300" />
        </svg>
        <span className="asx-orbit-core">
          <b>A</b>
        </span>
        {orbit.map(([name, slot]) => (
          <span key={name} className="asx-orbit-node" data-slot-pos={slot}>
            <Face name={name} size={36} />
          </span>
        ))}
        <span className="asx-orbit-label" data-pos="1">
          <IconCheck size={12} stroke={2.25} />
          Brief approved
        </span>
        <span className="asx-orbit-label" data-pos="2">
          <IconFileImport size={12} stroke={1.75} />8 files uploaded
        </span>
      </div>
      <div className="asx-illustration-copy">
        <h2>One workspace for the whole studio.</h2>
        <p>
          Briefs, reviews and delivery stay connected, so everyone sees the same
          next step.
        </p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------------ */
/* Auth                                                                     */
/* ------------------------------------------------------------------------ */

export function Auth({ id = "sign-in" }: { id?: string }) {
  const [done, setDone] = useState(false),
    [passwordVisible, setPasswordVisible] = useState(false),
    [codeRequested, setCodeRequested] = useState(false),
    [method, setMethod] = useState<"sms" | "app">("sms"),
    [code, setCode] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [notice, setNotice] = useState("");
  const signup = id === "sign-up",
    reset = id === "forgot-password",
    link = id === "sign-in-link",
    verify = id.includes("verification"),
    setup = id === "2-step-verification" && !codeRequested,
    lock = id === "auth-lock";
  const panel =
    id === "sign-in-cover"
      ? "cover"
      : id === "sign-in-illustration"
        ? "illustration"
        : signup
          ? "trial"
          : id === "sign-in"
            ? "workspace"
            : null;
  const social = panel !== null;
  const title = signup
    ? "Create your workspace"
    : reset
      ? "Reset your password"
      : verify
        ? setup
          ? "Set up two-step verification"
          : "Verify your identity"
        : lock
          ? "Welcome back, Maya"
          : link
            ? "Sign in with email"
            : "Sign in to Acme Studio";
  const description = signup
    ? "Start a 14-day trial for your studio. No card required."
    : reset
      ? "Enter your work email and we’ll prepare a secure reset link."
      : link
        ? "We’ll prepare a one-time link that signs you in. No password needed."
        : verify
          ? setup
            ? "Add a second step to protect client work in this workspace."
            : codeRequested && method === "sms"
              ? "Enter the six-digit code sent to •••• ••0000."
              : "Enter the six-digit code from your authenticator app."
          : lock
            ? "Your session was locked after 15 minutes of inactivity."
            : "Welcome back. Continue with your work account.";
  const HeroIcon = reset
    ? IconKey
    : link
      ? IconMail
      : setup
        ? IconShieldLock
        : verify
          ? IconShieldCheck
          : null;
  const score = passwordScore(password);

  const passwordField = (
    <div className="asx-field">
      <div className="asx-label-row">
        <label htmlFor="auth-password">Password</label>
        {!signup && !lock && <Link to="/forgot-password">Forgot password?</Link>}
      </div>
      <span className="asx-password">
        <input
          id="auth-password"
          className="asx-input"
          type={passwordVisible ? "text" : "password"}
          autoComplete={signup ? "new-password" : "current-password"}
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={signup ? "At least 8 characters" : "Enter your password"}
        />
        <button
          type="button"
          aria-label={passwordVisible ? "Hide password" : "Show password"}
          aria-pressed={passwordVisible}
          onClick={() => setPasswordVisible(!passwordVisible)}
        >
          {passwordVisible ? (
            <IconEyeOff size={16} stroke={1.75} />
          ) : (
            <IconEye size={16} stroke={1.75} />
          )}
        </button>
      </span>
      {signup && (
        <div className="asx-strength" data-score={score} aria-live="polite">
          <span aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <small>
            {password.length === 0
              ? "Use 8+ characters with a mix of letters, numbers and symbols."
              : ["Too short", "Weak", "Fair", "Good", "Strong"][score] +
                " password"}
          </small>
        </div>
      )}
    </div>
  );

  const form = done ? (
    <div role="status" className="asx-result">
      <span className="asx-result-icon">
        {reset || link ? (
          <IconMail size={22} stroke={1.75} />
        ) : (
          <IconCheck size={22} stroke={2} />
        )}
      </span>
      <h2>{reset || link ? "Check your inbox" : "Demo complete"}</h2>
      <p>
        {reset || link
          ? `In a live workspace we’d send a link to ${email || "your inbox"}. `
          : ""}
        This is a demo. No account was created, no email was sent, and no
        credentials were stored.
      </p>
      <Link className="asx-btn is-primary is-block" to="/">
        Explore the workspace
        <IconArrowRight size={15} stroke={1.75} />
      </Link>
      <button
        type="button"
        className="asx-link-button"
        onClick={() => {
          setDone(false);
          setCode("");
          setCodeRequested(false);
        }}
      >
        Start over
      </button>
    </div>
  ) : (
    <form
      className="asx-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (setup) {
          setCodeRequested(true);
          setNotice("");
        } else setDone(true);
      }}
    >
      {social && (
        <>
          <div className="asx-social">
            <button
              type="button"
              className="asx-btn"
              onClick={() => setDone(true)}
            >
              <GoogleMark />
              Google
            </button>
            <button
              type="button"
              className="asx-btn"
              onClick={() => setDone(true)}
            >
              <IconBrandGithub size={16} stroke={1.75} />
              GitHub
            </button>
          </div>
          <div className="asx-divider">
            <span>or continue with email</span>
          </div>
        </>
      )}
      {lock && (
        <div className="asx-lock-user">
          <span className="asx-lock-avatar">
            <Face name="Maya Okafor" size={56} />
            <i>
              <IconLock size={11} stroke={2} />
            </i>
          </span>
          <span>
            <strong>Maya Okafor</strong>
            <small>maya@acme.example</small>
          </span>
        </div>
      )}
      {signup && (
        <div className="asx-field">
          <label htmlFor="auth-name">Your name</label>
          <input
            id="auth-name"
            className="asx-input"
            autoComplete="name"
            required
            placeholder="Alex Morgan"
          />
        </div>
      )}
      {!lock && !verify && (
        <div className="asx-field">
          <label htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            className="asx-input"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={signup ? "you@studio.com" : "you@company.com"}
          />
        </div>
      )}
      {setup ? (
        <>
          <fieldset className="asx-methods">
            <legend>Verification method</legend>
            {(
              [
                ["sms", IconMessage2, "Text message", "Codes sent to your phone"],
                ["app", IconQrcode, "Authenticator app", "1Password, Authy or similar"],
              ] as const
            ).map(([value, Icon, label, hint]) => (
              <label key={value} className="asx-method">
                <input
                  type="radio"
                  name="auth-method"
                  value={value}
                  checked={method === value}
                  onChange={() => setMethod(value)}
                />
                <span className="asx-method-icon">
                  <Icon size={16} stroke={1.75} />
                </span>
                <span className="asx-method-copy">
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
                <span className="asx-method-radio" aria-hidden="true" />
              </label>
            ))}
          </fieldset>
          {method === "sms" ? (
            <div className="asx-field">
              <label htmlFor="auth-phone">Phone number</label>
              <div className="asx-phone">
                <select
                  className="native-select asx-input"
                  aria-label="Country"
                  defaultValue="+44"
                >
                  <option value="+44">UK (+44)</option>
                  <option value="+1">US (+1)</option>
                  <option value="+49">Germany (+49)</option>
                  <option value="+81">Japan (+81)</option>
                </select>
                <input
                  id="auth-phone"
                  className="asx-input"
                  type="tel"
                  autoComplete="tel-national"
                  required
                  pattern="[0-9 +]{6,20}"
                  placeholder="7700 900000"
                />
              </div>
              <small className="asx-hint">
                This example prepares a request locally. No text message will be
                sent.
              </small>
            </div>
          ) : (
            <div className="asx-authenticator">
              <QrMock />
              <span className="asx-authenticator-copy">
                <strong>Scan with your app</strong>
                <small>Or enter this setup key manually.</small>
                <code>
                  ACME 4K7Q 2MZP
                  <button
                    type="button"
                    aria-label="Copy setup key"
                    onClick={() => setNotice("Setup key copied (demo).")}
                  >
                    <IconCopy size={13} stroke={1.75} />
                  </button>
                </code>
              </span>
            </div>
          )}
        </>
      ) : verify ? (
        <div className="asx-field">
          <div className="asx-label-row">
            <label htmlFor="auth-code">Verification code</label>
            <small className="asx-hint" aria-hidden="true">
              {code.length}/6
            </small>
          </div>
          <OtpField value={code} onChange={setCode} />
          <small id="auth-code-hint" className="asx-hint">
            Codes expire after 10 minutes. Any six digits work here.
          </small>
        </div>
      ) : (
        !reset && !link && passwordField
      )}
      {!reset && !verify && !link && !signup && !lock && (
        <label className="asx-checkbox">
          <input type="checkbox" />
          <span>Remember this device for 30 days</span>
        </label>
      )}
      {signup && (
        <label className="asx-checkbox">
          <input type="checkbox" required />
          <span>
            I agree to the <Link to="/terms-of-service">workspace terms</Link>
          </span>
        </label>
      )}
      <button type="submit" className="asx-btn is-primary is-block">
        {signup
          ? "Create workspace"
          : reset
            ? "Prepare reset link"
            : link
              ? "Prepare sign-in link"
              : verify
                ? setup
                  ? method === "sms"
                    ? "Prepare verification code"
                    : "Continue"
                  : "Verify code"
                : lock
                  ? "Unlock workspace"
                  : "Continue to workspace"}
      </button>
      {verify && !setup && (
        <div className="asx-inline-actions">
          <span>Didn’t get a code?</span>
          <button
            type="button"
            className="asx-link-button"
            onClick={() =>
              setNotice("A fresh code would be sent now. Nothing was sent in this demo.")
            }
          >
            <IconRefresh size={13} stroke={1.75} />
            Resend code
          </button>
        </div>
      )}
      {lock && (
        <p className="asx-alt">
          Not Maya? <Link to="/sign-in">Sign in with another account</Link>
        </p>
      )}
      {link && (
        <p className="asx-alt">
          <Link to="/sign-in">Sign in with a password instead</Link>
        </p>
      )}
      <p role="status" className="asx-notice">
        {notice}
      </p>
    </form>
  );

  const heading = (
    <header className="asx-heading">
      {HeroIcon && (
        <span className="asx-hero-icon" aria-hidden="true">
          <HeroIcon size={20} stroke={1.75} />
        </span>
      )}
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );

  const switchLink = !lock && !verify && (
    <p className="asx-switch">
      {reset ? (
        <Link to="/sign-in" className="asx-back">
          <IconArrowLeft size={14} stroke={1.75} />
          Back to sign in
        </Link>
      ) : (
        <>
          {signup ? "Already have a workspace?" : "Need a workspace?"}{" "}
          <Link to={signup ? "/sign-in" : "/sign-up"}>
            {signup ? "Sign in" : "Create a workspace"}
          </Link>
        </>
      )}
    </p>
  );

  const footer = (
    <footer className="asx-auth-foot">
      <span>© 2026 Acme Studio</span>
      <nav aria-label="Legal">
        <Link to="/terms-of-service">Terms</Link>
        <Link to="/uptime">Status</Link>
        <Link to="/faq">Help</Link>
      </nav>
      <span className="asx-demo-note">
        Interactive example. Use fictional details only.
      </span>
    </footer>
  );

  if (!panel) {
    return (
      <main data-workspace-page={id} className="asx-auth" data-layout="card">
        <div className="asx-backdrop" aria-hidden="true" />
        <header className="asx-auth-top">
          <Brand />
          <Link to="/faq" className="asx-top-link">
            Need help?
          </Link>
        </header>
        <div className="asx-card-wrap">
          <div className="asx-card">
            {heading}
            {form}
          </div>
          {switchLink}
          {verify && !setup && (
            <p className="asx-switch">
              <Link to="/2-step-verification" className="asx-back">
                <IconArrowLeft size={14} stroke={1.75} />
                Use another method
              </Link>
            </p>
          )}
        </div>
        {footer}
      </main>
    );
  }

  return (
    <main
      data-workspace-page={id}
      className="asx-auth"
      data-layout="split"
      data-panel={panel}
    >
      <section className="asx-auth-main">
        <div className="asx-backdrop" aria-hidden="true" />
        <header className="asx-auth-top">
          <Brand />
          <Link to="/faq" className="asx-top-link">
            Need help?
          </Link>
        </header>
        <div className="asx-auth-body">
          <div className="asx-auth-form">
            {heading}
            {form}
            {switchLink}
          </div>
        </div>
        {footer}
      </section>
      {panel === "workspace" ? (
        <WorkspacePanel />
      ) : panel === "trial" ? (
        <TrialPanel />
      ) : panel === "cover" ? (
        <CoverPanel />
      ) : (
        <IllustrationPanel />
      )}
    </main>
  );
}

/* ------------------------------------------------------------------------ */
/* Error, maintenance, trial and empty states                               */
/* ------------------------------------------------------------------------ */

function BrowserArt() {
  return (
    <div className="asx-art asx-art-404" aria-hidden="true">
      <span className="asx-art-numerals">404</span>
      <div className="asx-art-window">
        <div className="asx-art-url">
          <i />
          <i />
          <i />
          <span>
            acme.studio/projects/<u>visitor-experiance</u>
          </span>
        </div>
        <div className="asx-art-search">
          <IconSearch size={14} stroke={1.75} />
          <span>No page matches this address</span>
        </div>
        <div className="asx-art-ghosts">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

const UPTIME = Array.from({ length: 30 }, (_, i) =>
  i === 27 || i === 28 ? "down" : i === 29 ? "now" : i === 14 ? "warn" : "up",
);

function StatusArt() {
  return (
    <div className="asx-art asx-art-500" aria-hidden="true">
      <span className="asx-art-numerals">500</span>
      <div className="asx-art-window">
        {[
          ["Workspace web app", "Degraded", "down"],
          ["Project API", "Operational", "up"],
          ["File storage", "Operational", "up"],
        ].map(([name, status, tone]) => (
          <div key={name} className="asx-art-service" data-tone={tone}>
            <span className="asx-art-service-name">
              <i />
              {name}
            </span>
            <span className="asx-art-ticks">
              {UPTIME.map((tick, i) => (
                <b key={i} data-tick={tone === "up" && tick !== "warn" ? "up" : tick} />
              ))}
            </span>
            <small>{status}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function MaintenanceArt() {
  return (
    <div className="asx-art asx-art-maint" aria-hidden="true">
      <div className="asx-art-window">
        <div className="asx-art-job">
          <span className="asx-art-job-icon">
            <IconTool size={15} stroke={1.75} />
          </span>
          <span>
            <strong>Migrating project index</strong>
            <small>Step 3 of 4 · about 12 minutes left</small>
          </span>
          <em>68%</em>
        </div>
        <span className="asx-art-progress">
          <i style={{ width: "68%" }} />
        </span>
        <ol className="asx-art-steps">
          <li data-state="done">Snapshot workspace data</li>
          <li data-state="done">Upgrade database</li>
          <li data-state="active">Rebuild search index</li>
          <li>Warm caches and reopen</li>
        </ol>
      </div>
    </div>
  );
}

function TrialArt() {
  return (
    <div className="asx-art asx-art-trial" aria-hidden="true">
      <div className="asx-art-window">
        <div className="asx-art-trial-head">
          <span>Studio trial</span>
          <em>14 of 14 days</em>
        </div>
        <span className="asx-art-days">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        <div className="asx-art-trial-stats">
          {[
            ["6", "Projects"],
            ["38", "Reviews closed"],
            ["5", "Teammates"],
          ].map(([value, label]) => (
            <span key={label}>
              <strong>{value}</strong>
              <small>{label}</small>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsArt() {
  return (
    <div className="asx-art asx-art-empty" aria-hidden="true">
      <span className="asx-art-card" data-pos="back" />
      <span className="asx-art-card" data-pos="mid" />
      <span className="asx-art-card" data-pos="front">
        <i />
        <b />
        <b />
      </span>
      <span className="asx-art-plus">
        <IconFolderPlus size={18} stroke={1.75} />
      </span>
    </div>
  );
}

function EmptyProjects() {
  return (
    <Scene
      id="empty"
      eyebrow="Workspace"
      title="Projects"
      description="Every client project, its tasks, files and reviews in one register."
      actions={
        <Go to="/wizard" primary>
          New project
        </Go>
      }
    >
      <div className="asx-empty-card">
        <div className="asx-empty-toolbar" aria-hidden="true">
          <span className="asx-empty-tabs">
            <b>All 0</b>
            <span>Active 0</span>
            <span>Archived 0</span>
          </span>
          <span className="asx-empty-search">
            <IconSearch size={14} stroke={1.75} />
            Search projects
          </span>
        </div>
        <div className="asx-empty-body">
          <ProjectsArt />
          <h2>No projects yet</h2>
          <p>
            Create a project to keep its tasks, files and reviews together. Your
            team will see it here.
          </p>
          <div className="asx-actions">
            <Link className="asx-btn is-primary" to="/wizard">
              <IconFolderPlus size={15} stroke={1.75} />
              Create a project
            </Link>
            <Link className="asx-btn" to="/datagrid">
              <IconFileImport size={15} stroke={1.75} />
              Import from CSV
            </Link>
          </div>
          <Link className="asx-secondary-link" to="/search-results">
            Read the getting started guide
            <IconArrowRight size={13} stroke={1.75} />
          </Link>
        </div>
      </div>
      <section className="asx-templates" aria-labelledby="asx-templates-title">
        <header>
          <h2 id="asx-templates-title">Start from a template</h2>
          <p>Pre-built briefs, milestones and review steps.</p>
        </header>
        <div className="asx-template-grid">
          {[
            ["Brand identity", "6 milestones · 4–6 weeks", "violet"],
            ["Website launch", "8 milestones · 8–10 weeks", "blue"],
            ["Research sprint", "4 milestones · 2 weeks", "teal"],
          ].map(([name, meta, tone]) => (
            <Link
              key={name}
              className="asx-template"
              to={`/wizard?template=${encodeURIComponent(name.toLowerCase())}`}
            >
              <span className="asx-template-tile" data-tone={tone}>
                <span />
                <span />
                <span />
              </span>
              <span className="asx-template-copy">
                <strong>{name}</strong>
                <small>{meta}</small>
              </span>
              <IconArrowRight size={15} stroke={1.75} />
            </Link>
          ))}
        </div>
      </section>
    </Scene>
  );
}

function BlankWorkspace() {
  const steps = [
    {
      icon: IconCheck,
      title: "Create your workspace",
      copy: "Acme Studio is ready on the Studio trial.",
      done: true,
    },
    {
      icon: IconFolderPlus,
      title: "Set up your first project",
      copy: "Add a name and brief so the team knows what’s next.",
      to: "/wizard",
      cta: "Create a project",
    },
    {
      icon: IconUsers,
      title: "Invite your team",
      copy: "Bring in designers, producers and clients with the right roles.",
      to: "/users",
      cta: "Invite people",
    },
    {
      icon: IconPlugConnected,
      title: "Connect your tools",
      copy: "Sync files from Figma, Drive or Dropbox.",
      to: "/settings",
      cta: "Open settings",
    },
  ];
  return (
    <Scene
      id="blank"
      eyebrow="New workspace"
      title="Welcome to Acme Studio"
      description="A few short steps and your studio is ready to run client work here."
    >
      <div className="asx-blank-grid">
        <SceneCard
          title="Get set up"
          action={<span className="asx-count">1 of 4 done</span>}
        >
          <span className="asx-setup-meter" aria-hidden="true">
            <i data-on />
            <i />
            <i />
            <i />
          </span>
          <ol className="asx-setup">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} data-done={step.done || undefined}>
                  <span className="asx-setup-icon">
                    <Icon size={15} stroke={step.done ? 2.25 : 1.75} />
                  </span>
                  <span className="asx-setup-copy">
                    <strong>{step.title}</strong>
                    <small>{step.copy}</small>
                  </span>
                  {step.to ? (
                    <Link
                      className={"asx-btn" + (index === 1 ? " is-primary" : "")}
                      to={step.to}
                    >
                      {step.cta}
                    </Link>
                  ) : (
                    <span className="asx-done-pill">
                      <IconCheck size={12} stroke={2.25} />
                      Done
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </SceneCard>
        <SceneCard title="Learn the basics" className="asx-flow">
          <ul className="asx-guide">
            {[
              [IconBook, "Getting started guide", "6 min read", "/search-results"],
              [IconActivity, "How reviews work", "4 min read", "/artwork-review"],
              [IconUsers, "Roles and permissions", "3 min read", "/users"],
            ].map(([Icon, label, meta, to]) => {
              const GuideIcon = Icon as typeof IconBook;
              return (
                <li key={label as string}>
                  <Link to={to as string}>
                    <span className="asx-guide-icon">
                      <GuideIcon size={15} stroke={1.75} />
                    </span>
                    <span>
                      <strong>{label as string}</strong>
                      <small>{meta as string}</small>
                    </span>
                    <IconArrowRight size={14} stroke={1.75} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </SceneCard>
      </div>
    </Scene>
  );
}

export function Empty({ id = "empty" }: { id?: string }) {
  const [retried, setRetried] = useState(false);
  const requestId = useRef(
    "req_8F2K4Q1Z",
  );
  if (id === "empty") return <EmptyProjects />;
  if (id === "blank") return <BlankWorkspace />;
  const states = {
    "error-404": {
      icon: IconSearch,
      tone: "neutral",
      label: "Error 404",
      title: "We couldn’t find that page",
      copy: "The link may be outdated, or the page may have moved. Check the address, or head back to your workspace.",
      action: "Back to workspace",
      to: "/",
      art: <BrowserArt />,
    },
    "error-500": {
      icon: IconAlertTriangle,
      tone: "danger",
      label: "Error 500",
      title: "The workspace couldn’t load",
      copy: "Something went wrong on our side. Retry the request, and if it keeps failing, check service status for an ongoing incident.",
      action: "View service status",
      to: "/uptime",
      art: <StatusArt />,
    },
    "error-maintenance": {
      icon: IconTool,
      tone: "warning",
      label: "Scheduled maintenance",
      title: "We’ll be back shortly",
      copy: "Workspace access is paused for a scheduled upgrade. Project files and reviews are safe and unaffected.",
      action: "View service status",
      to: "/uptime",
      art: <MaintenanceArt />,
    },
    "trial-ended": {
      icon: IconClock,
      tone: "info",
      label: "Trial ended",
      title: "Choose a plan to keep working",
      copy: "Your 14-day Studio trial has ended. Your projects are saved, so pick a plan and carry on where your team left off.",
      action: "Compare plans",
      to: "/pricing",
      art: <TrialArt />,
    },
  } as const;
  const state = states[id as keyof typeof states] ?? states["error-404"];
  const details: [string, string][] =
    id === "error-500"
      ? [
          ["Request ID", requestId.current],
          ["Region", "eu-west-2"],
          ["Time", "Dec 08 · 14:02 UTC"],
        ]
      : id === "error-maintenance"
        ? [
            ["Window", "Dec 08 · 02:00–02:30 UTC"],
            ["Affected", "Workspace web app"],
            ["Status", "In progress"],
          ]
        : id === "trial-ended"
          ? [
              ["Workspace", "Acme Studio"],
              ["Trial ended", "Dec 07, 2026"],
              ["Data kept until", "Jan 06, 2027"],
            ]
          : [
              ["Requested path", "/projects/visitor-experiance"],
              ["Referrer", "Shared link"],
            ];
  return (
    <main
      data-workspace-page={id}
      className="asx-state"
      data-tone={state.tone}
    >
      <div className="asx-backdrop" aria-hidden="true" />
      <header className="asx-auth-top">
        <Brand />
        <Link to="/uptime" className="asx-top-link">
          <i className="asx-status-dot" data-tone={state.tone} />
          {id === "error-500"
            ? "Partial outage"
            : id === "error-maintenance"
              ? "Maintenance in progress"
              : "All systems operational"}
        </Link>
      </header>
      <div className="asx-state-body">
        {state.art}
        <span className="asx-state-pill">
          <state.icon size={13} stroke={1.75} />
          {state.label}
        </span>
        <h1>{state.title}</h1>
        <p className="asx-state-copy">{state.copy}</p>
        <div className="asx-actions">
          {id === "error-500" && (
            <button
              type="button"
              className="asx-btn is-primary"
              onClick={() => setRetried(true)}
            >
              <IconRefresh size={15} stroke={1.75} />
              Retry request
            </button>
          )}
          <Link
            className={"asx-btn" + (id !== "error-500" ? " is-primary" : "")}
            to={state.to}
          >
            {state.action}
            {id !== "error-500" && <IconArrowRight size={15} stroke={1.75} />}
          </Link>
          {id === "trial-ended" && (
            <Link className="asx-btn" to="/settings-plan">
              Review billing
            </Link>
          )}
          {id === "error-404" && (
            <Link className="asx-btn" to="/search-results">
              <IconSearch size={15} stroke={1.75} />
              Search workspace
            </Link>
          )}
        </div>
        <p role="status" className="asx-notice">
          {retried
            ? "The example request still fails. Open service status to inspect the incident."
            : ""}
        </p>
        <dl className="asx-state-details">
          {details.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd data-mono={/^(req_|\/)/.test(value) || undefined}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <footer className="asx-auth-foot">
        <span>© 2026 Acme Studio</span>
        <nav aria-label="Support">
          <Link to="/uptime">Status</Link>
          <Link to="/faq">Help center</Link>
          <Link to="/terms-of-service">Terms</Link>
        </nav>
      </footer>
    </main>
  );
}
