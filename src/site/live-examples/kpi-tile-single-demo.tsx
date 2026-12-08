import { IconUsersGroup } from "@tabler/icons-react";

import { KpiTile } from "@/registry/overtrue/kpi-tile";

export default function KpiTileSingleDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <KpiTile
        className="w-full max-w-72"
        label="Billable utilisation"
        value="81.4%"
        icon={<IconUsersGroup stroke={2} />}
        tone="violet"
        change={0.036}
        note="14 of 17 designers booked"
        href="#utilisation"
      />
      <KpiTile
        className="w-full max-w-72"
        label="Client churn"
        value="2.1%"
        tone="rose"
        change={0.004}
        invert
        note="vs. 1.7% last quarter"
      />
    </div>
  );
}
