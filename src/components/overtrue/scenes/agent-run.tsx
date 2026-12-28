import { AgentRun, sampleAgentRun } from "@/registry/overtrue/agent-run";

export default function AgentRunPage() {
  return (
    <div data-workspace-page="agent-run" className="pn-page-wrapper scene">
      <div className="pn-container-xl">
        <div>
          <p className="scene-eyebrow">Agent runs · On-call assistant</p>
          <AgentRun headingAs="h1" data={sampleAgentRun} className="gap-(--ws-gap)" />
        </div>
      </div>
    </div>
  );
}
