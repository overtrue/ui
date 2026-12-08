import {
  IconFileText,
  IconMessages,
  IconRoute,
} from "@tabler/icons-react";
import {
  AgentTimeline,
  type AgentLane,
  type AgentLink,
  type AgentSegment,
} from "@/registry/overtrue/agent-timeline";

// A short Acme Studio run that plays on mount: a router hands a support
// thread to a researcher and a replier, then approves the reply.
const lanes: AgentLane[] = [
  { id: "router", label: "Router", icon: <IconRoute /> },
  { id: "research", label: "Research", icon: <IconFileText /> },
  { id: "reply", label: "Reply", icon: <IconMessages /> },
];

const segments: AgentSegment[] = [
  { id: "r1", lane: "router", start: 0, end: 1.2, kind: "thinking", label: "Triage" },
  { id: "r2", lane: "router", start: 1.2, end: 7.4, kind: "waiting" },
  { id: "r3", lane: "router", start: 7.4, end: 9.2, kind: "done", label: "Approve", description: "Reply matches the refund policy and the order history." },
  { id: "a1", lane: "research", start: 1.3, end: 2.4, kind: "thinking" },
  { id: "a2", lane: "research", start: 2.4, end: 4.3, label: "Search docs", description: "Refund policy for annual Studio plans.", stats: [{ label: "Duration", value: "1.9s" }, { label: "Results", value: "4 pages" }] },
  { id: "a3", lane: "research", start: 4.3, end: 5.6, label: "Orders", title: "Look up orders", description: "Two invoices for workspace acme-design in November.", stats: [{ label: "Duration", value: "1.3s" }, { label: "Rows", value: "2 rows" }] },
  { id: "b1", lane: "reply", start: 1.3, end: 5.7, kind: "waiting" },
  { id: "b2", lane: "reply", start: 5.7, end: 7.3, label: "Draft reply", stats: [{ label: "Duration", value: "1.6s" }, { label: "Tokens", value: "642 tokens" }] },
];

const links: AgentLink[] = [
  { from: "r1", to: "a1" },
  { from: "a3", to: "b2" },
  { from: "b2", to: "r3" },
];

export default function AgentTimelineLiveDemo() {
  return (
    <AgentTimeline
      title="Refund request #8812"
      description="Plays on load. Drag across the track to scrub."
      lanes={lanes}
      segments={segments}
      links={links}
      duration={10}
      defaultPlaying
    />
  );
}
