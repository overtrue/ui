import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  IconAlertTriangle,
  IconArrowUpRight,
  IconBuildingBank,
  IconBuildingStore,
  IconCheck,
  IconChevronRight,
  IconCircleCheck,
  IconClock,
  IconCopy,
  IconCreditCard,
  IconDatabase,
  IconFileInvoice,
  IconFileText,
  IconMinus,
  IconPrinter,
  IconRocket,
  IconSend,
  IconSparkles,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { DistributionBar } from "@/registry/overtrue/distribution-bar";
import { AuditTrail } from "@/registry/overtrue/audit-trail";
import { AvatarStack } from "@/registry/overtrue/avatar-stack";
import { invoices, projects, team } from "@/data/workspace/studio";
import {
  Scene,
  SceneCard,
  Pill,
  Action,
  Go,
  FilterTabs,
  DownloadButton,
  Avatar,
} from "./shared";

const money = (value: number, cents = false) =>
  "$" +
  value.toLocaleString("en-US", {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });

const statusOrder = ["Paid", "Pending", "Overdue", "Draft"] as const;
const statusColor: Record<string, string> = {
  Paid: "var(--color-success)",
  Pending: "var(--color-chart-1)",
  Overdue: "var(--color-destructive)",
  Draft: "color-mix(in oklab, var(--color-muted-foreground) 45%, transparent)",
};

/** A short row of ticks that fills with usage, like the sidebar credit meter. */
function UsageMeter({
  label,
  icon,
  value,
  max,
  unit,
  display,
  note,
}: {
  label: string;
  icon: ReactNode;
  value: number;
  max: number;
  unit: string;
  display?: string;
  note: string;
}) {
  const ratio = Math.min(1, value / max);
  const ticks = 32;
  const on = Math.round(ratio * ticks);
  const tone = ratio >= 0.9 ? "is-danger" : ratio >= 0.7 ? "is-warning" : "";
  return (
    <div className={`cp-usage ${tone}`}>
      <div className="cp-usage-head">
        <span className="cp-icon-tile is-quiet" aria-hidden="true">
          {icon}
        </span>
        <span className="cp-usage-label">{label}</span>
        <span className="cp-usage-share">{Math.round(ratio * 100)}%</span>
      </div>
      <p className="cp-usage-value">
        {display ?? value.toLocaleString("en-US")}
        <span>
          / {max.toLocaleString("en-US")} {unit}
        </span>
      </p>
      <div
        className="cp-ticks"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${display ?? value} of ${max} ${unit}`}
      >
        {Array.from({ length: ticks }, (_, i) => (
          <i key={i} data-on={i < on || undefined} />
        ))}
      </div>
      <small>{note}</small>
    </div>
  );
}

export function Billing({ id = "pay" }: { id?: string }) {
  const [filter, setFilter] = useState("All invoices");
  const shown = invoices.filter(
    (invoice) => filter === "All invoices" || invoice.status === filter,
  );
  const total = (status: string) =>
    invoices
      .filter((invoice) => invoice.status === status)
      .reduce((sum, invoice) => sum + invoice.amount, 0);
  const count = (status: string) =>
    invoices.filter((invoice) => invoice.status === status).length;
  const outstanding = total("Pending") + total("Overdue");
  const upcoming = invoices.filter(
    (invoice) => invoice.status === "Pending" || invoice.status === "Overdue",
  );
  return (
    <Scene
      id={id}
      title="Billing & payments"
      description="Track project income, follow up on invoices, and keep payment dates in view."
      actions={
        <>
          <DownloadButton
            name="workspace-invoices"
            rows={[
              ["Invoice", "Client", "Amount", "Status", "Due"],
              ...shown.map((invoice) => [
                invoice.id,
                invoice.client,
                String(invoice.amount),
                invoice.status,
                invoice.due,
              ]),
            ]}
          />
          <Go to="/invoice?invoice=INV-26-189" primary>
            Review draft
          </Go>
        </>
      }
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Invoices</span>
        <Link to="/revenue">Revenue</Link>
        <Link to="/settings-plan">Plan & usage</Link>
        <Link to="/payment-providers">Payment methods</Link>
        <span className="scene-tabs-context">September 2026 · USD</span>
      </div>
      <KpiTileGroup className="cp-section">
        <KpiTile
          label="Collected"
          value={money(total("Paid"))}
          icon={<IconCircleCheck />}
          tone="teal"
          change={0.124}
          note={`${count("Paid")} paid invoices`}
        />
        <KpiTile
          label="Awaiting payment"
          value={money(total("Pending"))}
          icon={<IconClock />}
          tone="blue"
          delta={`${count("Pending")} open`}
          sentiment="neutral"
          note="Due Oct 10"
        />
        <KpiTile
          label="Overdue"
          value={money(total("Overdue"))}
          icon={<IconAlertTriangle />}
          tone="rose"
          delta={`${count("Overdue")} invoice`}
          sentiment="negative"
          note="3 days past due"
        />
        <KpiTile
          label="In draft"
          value={money(total("Draft"))}
          icon={<IconFileText />}
          tone="amber"
          delta={`${count("Draft")} draft`}
          sentiment="neutral"
          note="Ready for review"
        />
      </KpiTileGroup>
      <div className="cp-split cp-section">
        <SceneCard
          title="Receivables"
          description="How this month’s invoiced work is settling"
          action={<span className="cp-muted">{invoices.length} invoices</span>}
        >
          <div className="cp-figure">
            <span>Invoiced in September</span>
            <strong>{money(invoices.reduce((s, i) => s + i.amount, 0))}</strong>
            <em>
              {money(outstanding)} still outstanding ·{" "}
              {Math.round(
                (total("Paid") /
                  invoices.reduce((s, i) => s + i.amount, 0)) *
                  100,
              )}
              % collected
            </em>
          </div>
          <DistributionBar
            showValues
            valueFormatter={(value) => money(value)}
            segments={statusOrder.map((status) => ({
              name: status,
              value: total(status),
              color: statusColor[status],
            }))}
          />
        </SceneCard>
        <SceneCard
          title="Up next"
          description="Payments to follow up this week"
        >
          <ul className="cp-due-list">
            {upcoming.map((invoice) => {
              const [month, day] = invoice.due.split(/[ ,]+/);
              return (
                <li key={invoice.id}>
                  <Link to={`/invoice?invoice=${invoice.id}`}>
                    <span
                      className={`cp-date-tile ${invoice.status === "Overdue" ? "is-danger" : ""}`}
                    >
                      <small>{month}</small>
                      {day}
                    </span>
                    <span className="cp-due-text">
                      <strong>{invoice.client}</strong>
                      <small>
                        {invoice.id} ·{" "}
                        {invoice.status === "Overdue"
                          ? "3 days overdue"
                          : "Due in 19 days"}
                      </small>
                    </span>
                    <b>{money(invoice.amount)}</b>
                    <IconChevronRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <dl className="cp-mini-stats">
            <div>
              <dt>Avg. days to pay</dt>
              <dd>18</dd>
            </div>
            <div>
              <dt>Paid on time</dt>
              <dd>83%</dd>
            </div>
            <div>
              <dt>Next payout</dt>
              <dd>Oct 2</dd>
            </div>
          </dl>
        </SceneCard>
      </div>
      <div className="scene-toolbar">
        <FilterTabs
          items={["All invoices", "Paid", "Pending", "Overdue", "Draft"]}
          value={filter}
          onChange={setFilter}
        />
        <span className="cp-muted">{shown.length} invoices</span>
      </div>
      <SceneCard className="scene-table-card">
        <div
          className="scene-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Invoices, scroll to see all columns"
        >
          <table className="scene-table cp-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Issued</th>
                <th>Due date</th>
                <th className="scene-number">Amount</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <Link
                      className="cp-cell-link"
                      to={`/invoice?invoice=${invoice.id}`}
                    >
                      <span className="cp-icon-tile is-quiet" aria-hidden="true">
                        <IconFileInvoice />
                      </span>
                      <strong>{invoice.id}</strong>
                    </Link>
                  </td>
                  <td>
                    <strong>{invoice.client}</strong>
                    <small>{invoice.description}</small>
                  </td>
                  <td className="cp-muted">{invoice.issued}</td>
                  <td
                    className={
                      invoice.status === "Overdue" ? "text-destructive" : "cp-muted"
                    }
                  >
                    {invoice.due}
                  </td>
                  <td className="scene-number">
                    <strong>{money(invoice.amount, true)}</strong>
                  </td>
                  <td>
                    <Pill>{invoice.status}</Pill>
                  </td>
                  <td className="cp-row-end">
                    <Link
                      to={`/invoice?invoice=${invoice.id}`}
                      className="cp-icon-button"
                      aria-label={`Open ${invoice.id}`}
                    >
                      <IconChevronRight size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="scene-table-summary" role="status">
          <span>
            {shown.length} of {invoices.length} invoices
          </span>
          <span>
            View total{" "}
            <strong>
              {money(shown.reduce((sum, invoice) => sum + invoice.amount, 0))}
            </strong>
          </span>
        </div>
      </SceneCard>
    </Scene>
  );
}

/** Split an invoice into three phases that always add up to its amount. */
function lineItems(amount: number, project: string) {
  const discovery = Math.round(amount * 0.4);
  const direction = Math.round(amount * 0.45);
  return [
    {
      name: "Discovery & research",
      detail: `${project} · stakeholder interviews and audit`,
      amount: discovery,
    },
    {
      name: "Design direction",
      detail: "Two concept routes, critique and refinement",
      amount: direction,
    },
    {
      name: "Project management",
      detail: "Planning, weekly reviews and reporting",
      amount: amount - discovery - direction,
    },
  ];
}

export function Invoice() {
  const selected = new URLSearchParams(location.hash.split("?")[1]).get(
    "invoice",
  );
  const inv = invoices.find((i) => i.id === selected) ?? invoices[0];
  const project = projects.find((p) => p.name === inv.description);
  const owner = team.find((p) => p.name === project?.owner) ?? team[0];
  const items = lineItems(inv.amount, inv.description);
  const paid = inv.status === "Paid";
  const due = paid ? 0 : inv.amount;
  const [copied, setCopied] = useState(false);
  const [reminded, setReminded] = useState(false);
  const steps = [
    { label: "Created", time: inv.issued, done: true },
    { label: "Sent to client", time: inv.issued, done: inv.status !== "Draft" },
    {
      label: "Viewed",
      time: inv.status === "Draft" ? "—" : "Opened twice",
      done: inv.status !== "Draft",
    },
    {
      label: paid ? "Paid" : inv.status === "Overdue" ? "Payment overdue" : "Payment",
      time: paid ? "Bank transfer" : `Due ${inv.due}`,
      done: paid,
      danger: inv.status === "Overdue",
    },
  ];
  return (
    <Scene
      id="invoice"
      eyebrow="Invoice"
      title={inv.id}
      badge={<Pill>{inv.status}</Pill>}
      meta={
        <>
          <span>
            <IconBuildingStore size={15} aria-hidden="true" />
            {inv.client}
          </span>
          <span>
            <IconClock size={15} aria-hidden="true" />
            Due {inv.due}
          </span>
          <span>
            <IconFileInvoice size={15} aria-hidden="true" />
            {money(inv.amount, true)}
          </span>
        </>
      }
      actions={
        <>
          <Action onClick={() => window.print()}>
            <IconPrinter size={16} />
            Print
          </Action>
          {!paid && (
            <Action primary onClick={() => setReminded(true)}>
              <IconSend size={16} />
              {inv.status === "Draft" ? "Send invoice" : "Send reminder"}
            </Action>
          )}
        </>
      }
    >
      <div className="scene-page-tabs pn-d-print-none">
        <Link to="/pay">All invoices</Link>
        <span aria-current="page">{inv.id}</span>
        <span className="scene-tabs-context">
          {invoices.findIndex((i) => i.id === inv.id) + 1} of {invoices.length}
        </span>
      </div>
      {reminded && (
        <p className="cp-banner pn-d-print-none" role="status">
          <IconCheck size={16} aria-hidden="true" />
          {inv.status === "Draft" ? "Invoice prepared" : "Reminder prepared"} for{" "}
          {inv.client}. Demo only; no email was sent.
        </p>
      )}
      <div className="cp-invoice-layout">
        <article className="cp-invoice" aria-label={`Invoice ${inv.id}`}>
          <header className="cp-invoice-head">
            <div className="cp-brand">
              <span className="cp-brand-mark" aria-hidden="true">
                A
              </span>
              <div>
                <strong>Acme Studio Ltd</strong>
                <small>24 Workshop Lane, London E2 8DD</small>
              </div>
            </div>
            <div className="cp-invoice-title">
              <h2>Invoice</h2>
              <span>{inv.id}</span>
            </div>
          </header>
          <dl className="cp-invoice-meta">
            <div>
              <dt>Issued</dt>
              <dd>{inv.issued}</dd>
            </div>
            <div>
              <dt>Payment due</dt>
              <dd>{inv.due}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>{project?.id ?? "PRJ-241"}</dd>
            </div>
            <div className="is-total">
              <dt>{paid ? "Amount paid" : "Amount due"}</dt>
              <dd>{money(inv.amount, true)}</dd>
            </div>
          </dl>
          <div className="cp-invoice-parties">
            <div>
              <small>From</small>
              <strong>Acme Studio Ltd</strong>
              <p>
                24 Workshop Lane
                <br />
                London E2 8DD, United Kingdom
                <br />
                billing@acme.example
              </p>
            </div>
            <div>
              <small>Bill to</small>
              <strong>{inv.client}</strong>
              <p>
                Attn. Accounts payable
                <br />
                accounts@{inv.client.toLowerCase().replaceAll(" ", "-")}.example
                <br />
                VAT GB 284 1937 06
              </p>
            </div>
          </div>
          <table className="cp-invoice-lines">
            <thead>
              <tr>
                <th>Description</th>
                <th className="scene-number">Qty</th>
                <th className="scene-number">Rate</th>
                <th className="scene-number">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.name}>
                  <td>
                    <strong>{item.name}</strong>
                    <small>{item.detail}</small>
                  </td>
                  <td className="scene-number">1</td>
                  <td className="scene-number">{money(item.amount, true)}</td>
                  <td className="scene-number">{money(item.amount, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cp-invoice-foot">
            <div className="cp-invoice-pay">
              <small>Payment details</small>
              <dl>
                <dt>Bank</dt>
                <dd>NorthWest Bank · GBP & USD</dd>
                <dt>IBAN</dt>
                <dd className="cp-mono">GB29 NWBK 6016 1331 9268 19</dd>
                <dt>Reference</dt>
                <dd className="cp-mono">{inv.id}</dd>
              </dl>
            </div>
            <dl className="cp-invoice-sum">
              <div>
                <dt>Subtotal</dt>
                <dd>{money(inv.amount, true)}</dd>
              </div>
              <div>
                <dt>VAT (0%, reverse charge)</dt>
                <dd>$0.00</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{money(inv.amount, true)}</dd>
              </div>
              <div>
                <dt>Paid to date</dt>
                <dd>{money(paid ? inv.amount : 0, true)}</dd>
              </div>
              <div className="is-due">
                <dt>{inv.status === "Draft" ? "Estimated due" : "Balance due"}</dt>
                <dd>
                  {money(due, true)} <span>USD</span>
                </dd>
              </div>
            </dl>
          </div>
          <footer className="cp-invoice-note">
            <strong>Thank you for building with us.</strong>
            <p>
              Please include the invoice number with your payment. Terms: net
              30. This is sample data; no payment is requested.
            </p>
          </footer>
        </article>
        <aside className="scene-product-aside pn-d-print-none">
          <SceneCard>
            <div className="cp-figure">
              <span>{paid ? "Paid in full" : "Balance due"}</span>
              <strong>{money(paid ? inv.amount : due, true)}</strong>
              <em>
                {paid
                  ? `Settled before ${inv.due}`
                  : inv.status === "Overdue"
                    ? `Was due ${inv.due}`
                    : `Due ${inv.due}`}
              </em>
            </div>
            <ol className="cp-steps" aria-label="Invoice progress">
              {steps.map((step) => (
                <li
                  key={step.label}
                  data-done={step.done || undefined}
                  data-danger={step.danger || undefined}
                >
                  <span aria-hidden="true">
                    {step.done ? <IconCheck size={12} stroke={2.5} /> : null}
                  </span>
                  <strong>{step.label}</strong>
                  <small>{step.time}</small>
                </li>
              ))}
            </ol>
            <div className="cp-button-row">
              <Action
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `https://pay.acme.example/${inv.id}`,
                    );
                  } finally {
                    setCopied(true);
                  }
                }}
              >
                <IconCopy size={16} />
                {copied ? "Link copied" : "Copy payment link"}
              </Action>
            </div>
          </SceneCard>
          <SceneCard title="Client">
            <div className="cp-contact">
              <span className="cp-icon-tile" aria-hidden="true">
                <IconBuildingStore />
              </span>
              <span>
                <strong>{inv.client}</strong>
                <small>{inv.description}</small>
              </span>
            </div>
            <div className="cp-contact">
              <Avatar name={owner.name} size={32} />
              <span>
                <strong>{owner.name}</strong>
                <small>Project owner · {owner.email}</small>
              </span>
            </div>
          </SceneCard>
          <SceneCard title="History">
            <AuditTrail
              events={[
                ...(inv.status !== "Draft"
                  ? [
                      {
                        id: "issued",
                        actor: "Alina Petrova",
                        action: "sent the invoice to the client",
                        time: inv.issued,
                        image: "/assets/overtrue/people/alina.svg",
                      },
                    ]
                  : []),
                {
                  id: "created",
                  actor: "Alina Petrova",
                  action: "created this invoice",
                  time: inv.issued,
                  image: "/assets/overtrue/people/alina.svg",
                },
              ]}
            />
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}

const plans = [
  {
    name: "Independent",
    price: 12,
    icon: <IconUser />,
    for: "A focused home for solo work.",
    lead: "Includes",
    features: [
      "3 active projects",
      "10 GB asset storage",
      "Unlimited client review links",
      "1,000 AI credits a month",
      "Email support",
    ],
  },
  {
    name: "Studio",
    price: 29,
    icon: <IconUsers />,
    for: "For small teams doing ambitious work.",
    lead: "Everything in Independent, plus",
    features: [
      "Unlimited projects",
      "100 GB asset storage",
      "Team permissions & approvals",
      "10,000 AI credits a month",
      "Priority support",
    ],
  },
  {
    name: "Collective",
    price: 59,
    icon: <IconBuildingStore />,
    for: "Shared standards across growing teams.",
    lead: "Everything in Studio, plus",
    features: [
      "Multiple workspaces",
      "500 GB asset storage",
      "Audit logs & SAML single sign-on",
      "50,000 AI credits a month",
      "Dedicated onboarding",
    ],
  },
];

export function Plans({ id = "pricing" }: { id?: string }) {
  const [period, setPeriod] = useState("Monthly"),
    [chosen, setChosen] = useState("Studio");
  const yearly = period === "Yearly";
  return (
    <Scene
      id={id}
      title="Choose a plan"
      description="Simple per-seat pricing. Change or cancel at any time."
      actions={
        <div className="cp-period">
          <FilterTabs
            items={["Monthly", "Yearly"]}
            value={period}
            onChange={setPeriod}
          />
          <span className="cp-save">Save 20%</span>
        </div>
      }
    >
      <div className="scene-page-tabs">
        <span aria-current="page">Plans</span>
        <Link to="/pricing-table">Feature comparison</Link>
        <Link to="/settings-plan">Current subscription</Link>
        <span className="scene-tabs-context">Prices in USD, excl. tax</span>
      </div>
      <div className="cp-plans cp-section">
        {plans.map((plan) => {
          const featured = plan.name === "Studio";
          const price = Math.round(plan.price * (yearly ? 0.8 : 1));
          return (
            <section
              key={plan.name}
              className={`cp-plan ${featured ? "is-featured" : ""}`}
              aria-labelledby={`plan-${plan.name}`}
            >
              <div className="cp-plan-head">
                <span
                  className={`cp-icon-tile ${featured ? "" : "is-quiet"}`}
                  aria-hidden="true"
                >
                  {plan.icon}
                </span>
                <h2 id={`plan-${plan.name}`}>{plan.name}</h2>
                {featured && <span className="cp-plan-flag">Most popular</span>}
              </div>
              <p className="cp-plan-for">{plan.for}</p>
              <p className="cp-price">
                <strong>${price}</strong>
                <span>
                  per seat
                  <br />
                  per month
                </span>
              </p>
              <small className="cp-plan-billing">
                {yearly
                  ? `Billed yearly · ${money(price * 12)} per seat`
                  : "Billed monthly"}
              </small>
              <Action primary={featured} onClick={() => setChosen(plan.name)}>
                {chosen === plan.name ? (
                  <>
                    <IconCheck size={16} />
                    Selected
                  </>
                ) : (
                  `Choose ${plan.name}`
                )}
              </Action>
              <p className="cp-plan-lead">{plan.lead}</p>
              <ul className="cp-checks">
                {plan.features.map((f) => (
                  <li key={f}>
                    <IconCheck size={14} stroke={2.25} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p role="status" className="cp-status-line">
        <IconCircleCheck size={16} aria-hidden="true" />
        {chosen} selected · {period.toLowerCase()} billing. Demo only; no
        subscription changes are made.
      </p>
      <section className="cp-enterprise cp-section" aria-labelledby="enterprise">
        <span className="cp-icon-tile" aria-hidden="true">
          <IconRocket />
        </span>
        <div>
          <h2 id="enterprise">Enterprise</h2>
          <p>
            For 50+ seats: custom contracts, data residency, a security review
            and a named success manager.
          </p>
        </div>
        <Go to="/email-inbox">Talk to us</Go>
      </section>
      <div className="cp-faq">
        <h2>Questions, answered</h2>
        {[
          [
            "Can we change plans later?",
            "Yes. Teams can move between plans as their work changes. Your files and project history stay with the workspace.",
          ],
          [
            "What counts as a seat?",
            "A seat is a workspace member who creates or edits work. Guest reviewers can read shared projects and leave feedback for free.",
          ],
          [
            "What happens to unused AI credits?",
            "Credits reset on your billing date. Yearly plans pool credits across the whole year.",
          ],
          [
            "Do you offer discounts for non-profits?",
            "Registered charities and education teams get 50% off any plan. Contact us with your organisation details.",
          ],
        ].map(([q, a], index) => (
          <details key={q} open={index === 0}>
            <summary>
              {q}
              <IconChevronRight size={16} aria-hidden="true" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </Scene>
  );
}

type Cell = string | boolean;
const comparison: { group: string; rows: [string, Cell, Cell, Cell][] }[] = [
  {
    group: "Workspace",
    rows: [
      ["Active projects", "3", "Unlimited", "Unlimited"],
      ["Asset storage", "10 GB", "100 GB", "500 GB"],
      ["Workspaces", "1", "1", "Up to 10"],
      ["Guest reviewers", "5", "Unlimited", "Unlimited"],
    ],
  },
  {
    group: "Collaboration",
    rows: [
      ["Client review links", true, true, true],
      ["Approvals & sign-off", false, true, true],
      ["Team permissions", "Basic", "Advanced", "Advanced"],
      ["AI credits per month", "1,000", "10,000", "50,000"],
    ],
  },
  {
    group: "Security",
    rows: [
      ["Two-factor enforcement", false, true, true],
      ["Audit history", "7 days", "90 days", "1 year"],
      ["SAML single sign-on", false, false, true],
    ],
  },
  {
    group: "Support",
    rows: [
      ["Support", "Email", "Priority", "Dedicated"],
      ["Onboarding", "Self-serve", "Guided", "Dedicated"],
    ],
  },
];

export function PlanComparison() {
  const [yearly, setYearly] = useState(false);
  const [selected, setSelected] = useState("Studio");
  const names = plans.map((plan) => plan.name);
  const cell = (value: Cell, plan: string) =>
    value === true ? (
      <span className="cp-yes">
        <IconCheck size={15} stroke={2.25} aria-hidden="true" />
        <span className="sr-only">Included in {plan}</span>
      </span>
    ) : value === false ? (
      <span className="cp-no">
        <IconMinus size={15} aria-hidden="true" />
        <span className="sr-only">Not included in {plan}</span>
      </span>
    ) : (
      value
    );
  return (
    <Scene
      id="pricing-table"
      title="Compare plans"
      description="Features, limits, and pricing side by side."
      actions={
        <div className="cp-period">
          <FilterTabs
            items={["Monthly", "Yearly"]}
            value={yearly ? "Yearly" : "Monthly"}
            onChange={(value) => setYearly(value === "Yearly")}
          />
          <span className="cp-save">Save 20%</span>
        </div>
      }
    >
      <div className="scene-page-tabs">
        <Link to="/pricing">Plans</Link>
        <span aria-current="page">Feature comparison</span>
        <Link to="/settings-plan">Current subscription</Link>
        <span className="scene-tabs-context">Prices per seat, per month</span>
      </div>
      <SceneCard className="scene-table-card cp-compare-card">
        <div
          className="scene-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="Plan comparison, scroll to see all plans"
        >
          <table className="cp-compare">
            <thead>
              <tr>
                <th scope="col">
                  <span className="cp-compare-intro">
                    <strong>Everything you need</strong>
                    <small>Seats can be added or removed any time.</small>
                  </span>
                </th>
                {names.map((name, i) => (
                  <th
                    key={name}
                    scope="col"
                    className={name === "Studio" ? "is-featured" : undefined}
                  >
                    <span className="cp-compare-plan">
                      <span>
                        <strong>{name}</strong>
                        {name === "Studio" && (
                          <span className="cp-plan-flag">Popular</span>
                        )}
                      </span>
                      <b>
                        ${Math.round(plans[i].price * (yearly ? 0.8 : 1))}
                        <small>/ seat</small>
                      </b>
                      <Action
                        primary={name === "Studio"}
                        onClick={() => setSelected(name)}
                      >
                        {selected === name ? (
                          <>
                            <IconCheck size={15} />
                            Selected
                          </>
                        ) : (
                          `Choose`
                        )}
                      </Action>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {comparison.map((section) => (
              <tbody key={section.group}>
                <tr className="cp-compare-group">
                  <th scope="rowgroup" colSpan={4}>
                    <span className="cp-compare-group-label">{section.group}</span>
                  </th>
                </tr>
                {section.rows.map(([label, ...values]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {values.map((value, i) => (
                      <td
                        key={names[i]}
                        className={
                          names[i] === "Studio" ? "is-featured" : undefined
                        }
                      >
                        {cell(value, names[i])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </SceneCard>
      <p className="cp-status-line" role="status">
        <IconCircleCheck size={16} aria-hidden="true" />
        {selected} selected for {yearly ? "yearly" : "monthly"} billing. No
        subscription changes are made.
      </p>
    </Scene>
  );
}

export function PlanSettings() {
  const [email, setEmail] = useState("billing@acme.example");
  const [saved, setSaved] = useState(false);
  const recent = invoices.slice(0, 3);
  return (
    <Scene
      id="settings-plan"
      title="Plan & usage"
      description="What your workspace includes, how you’re using it, and what’s billed next."
      actions={
        <>
          <Go to="/pricing-table">Compare plans</Go>
          <Go to="/pricing" primary>
            Upgrade
          </Go>
        </>
      }
    >
      <div className="scene-page-tabs">
        <Link to="/settings">Workspace settings</Link>
        <span aria-current="page">Plan & usage</span>
        <Link to="/pay">Invoices</Link>
        <span className="scene-tabs-context">Cycle Sep 1 – Sep 30, 2026</span>
      </div>
      <div className="cp-split cp-section">
        <section className="cp-current-plan" aria-labelledby="current-plan">
          <div className="cp-current-top">
            <span className="cp-icon-tile is-lg" aria-hidden="true">
              <IconUsers />
            </span>
            <div className="cp-current-name">
              <span>
                <h2 id="current-plan">Studio plan</h2>
                <Pill>Active</Pill>
              </span>
              <p>Monthly billing · renews October 1, 2026</p>
            </div>
            <p className="cp-price is-compact">
              <strong>$232</strong>
              <span>
                per
                <br />
                month
              </span>
            </p>
          </div>
          <dl className="cp-current-facts">
            <div>
              <dt>Seats</dt>
              <dd>8 of 12</dd>
            </div>
            <div>
              <dt>Price per seat</dt>
              <dd>$29.00</dd>
            </div>
            <div>
              <dt>Next invoice</dt>
              <dd>Oct 1 · $232.00</dd>
            </div>
            <div>
              <dt>Payment method</dt>
              <dd>Visa •••• 4242</dd>
            </div>
          </dl>
          <div className="cp-current-seats">
            <AvatarStack
              max={8}
              members={team.map((person) => ({
                id: person.id,
                name: person.name,
                image: `/assets/overtrue/people/${person.id}.svg`,
              }))}
            />
            <p>
              <strong>8 people</strong> use this workspace · 4 open seats for
              new editors or members
            </p>
            <Link to="/users" className="scene-button">
              Manage seats
            </Link>
          </div>
          <div className="cp-current-foot">
            <p>
              <IconSparkles size={16} aria-hidden="true" />
              Switch to yearly billing and save <strong>$557</strong> a year.
            </p>
            <Go to="/pricing">Change plan</Go>
          </div>
        </section>
        <SceneCard title="Upcoming invoice" description="Estimated for October 1">
          <dl className="cp-ledger">
            <div>
              <dt>
                Studio plan
                <small>8 seats × $29.00</small>
              </dt>
              <dd>$232.00</dd>
            </div>
            <div>
              <dt>
                Extra storage
                <small>Within 100 GB included</small>
              </dt>
              <dd>$0.00</dd>
            </div>
            <div>
              <dt>
                AI credits
                <small>Within 10,000 included</small>
              </dt>
              <dd>$0.00</dd>
            </div>
            <div className="is-total">
              <dt>Estimated total</dt>
              <dd>$232.00</dd>
            </div>
          </dl>
        </SceneCard>
      </div>
      <SceneCard
        className="cp-section"
        title="Usage this cycle"
        description="Resets in 9 days · updated a few minutes ago"
        action={<Go to="/ai-usage">Details</Go>}
      >
        <div className="cp-usage-grid">
          <UsageMeter
            label="Member seats"
            icon={<IconUsers />}
            value={8}
            max={12}
            unit="seats"
            note="4 seats available"
          />
          <UsageMeter
            label="Asset storage"
            icon={<IconDatabase />}
            value={42.8}
            max={100}
            unit="GB"
            display="42.8"
            note="About 6 months at the current pace"
          />
          <UsageMeter
            label="AI credits"
            icon={<IconSparkles />}
            value={7420}
            max={10000}
            unit="credits"
            note="74% used, 9 days left in the cycle"
          />
          <UsageMeter
            label="Automation runs"
            icon={<IconArrowUpRight />}
            value={1240}
            max={5000}
            unit="runs"
            note="Mostly review reminders"
          />
        </div>
      </SceneCard>
      <div className="cp-split is-even">
        <SceneCard title="Billing details" description="Where invoices and receipts go">
          <div className="cp-card-method">
            <span className="cp-card-chip" aria-hidden="true">
              <IconCreditCard />
            </span>
            <span>
              <strong>Visa ending in 4242</strong>
              <small>Expires 08/2028 · Maya Okafor</small>
            </span>
            <Link to="/payment-providers" className="scene-button">
              Update
            </Link>
          </div>
          <form
            className="scene-form cp-form"
            onSubmit={(event) => {
              event.preventDefault();
              setSaved(true);
            }}
          >
            <label>
              Invoice email
              <input
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSaved(false);
                }}
              />
            </label>
            <div className="scene-form-footer">
              <Action type="submit" primary>
                Save billing contact
              </Action>
              {saved && (
                <span role="status" className="cp-muted">
                  <IconCheck size={14} aria-hidden="true" /> Saved for this
                  session.
                </span>
              )}
            </div>
          </form>
        </SceneCard>
        <SceneCard
          title="Recent invoices"
          description="Your workspace subscription"
          action={<Go to="/pay">All</Go>}
        >
          <ul className="cp-receipts">
            {["September", "August", "July"].map((month, i) => (
              <li key={month}>
                <span className="cp-icon-tile is-quiet" aria-hidden="true">
                  <IconFileInvoice />
                </span>
                <span>
                  <strong>Studio plan · {month} 2026</strong>
                  <small>
                    {recent[i].id.replace("INV-26", "SUB-26")} · Visa •••• 4242
                  </small>
                </span>
                <b>{i === 2 ? "$203.00" : "$232.00"}</b>
                <Pill>Paid</Pill>
              </li>
            ))}
          </ul>
          <p className="cp-footnote">
            <IconBuildingBank size={14} aria-hidden="true" />
            Receipts are emailed to {email || "your billing contact"}.
          </p>
        </SceneCard>
      </div>
    </Scene>
  );
}
