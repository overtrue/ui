import {
  IconClockDollar,
  IconReceipt,
  IconScale,
  IconWallet,
} from "@tabler/icons-react";

import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";

// Acme Studio, August: funds minus expenses gives the net position.
export default function KpiTileDemo() {
  return (
    <KpiTileGroup>
      <KpiTile
        label="Available funds"
        value="$28,640"
        icon={<IconWallet stroke={2} />}
        tone="blue"
        change={0.082}
        note="Across 6 active accounts"
      />
      <KpiTile
        label="Monthly expenses"
        value="$12,480"
        icon={<IconReceipt stroke={2} />}
        tone="amber"
        change={-0.042}
        invert
        note="72% of planned spending"
      />
      <KpiTile
        label="Net cash position"
        value="$16,160"
        icon={<IconScale stroke={2} />}
        tone="teal"
        change={0.112}
        note="Funds minus expenses"
      />
      <KpiTile
        label="Pending receivables"
        value="$7,850"
        icon={<IconClockDollar stroke={2} />}
        tone="lime"
        change={-0.082}
        sentiment="neutral"
        note="Expected within 30 days"
      />
    </KpiTileGroup>
  );
}
