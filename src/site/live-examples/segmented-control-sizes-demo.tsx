import {
  IconLayoutGrid,
  IconLayoutList,
  IconLayoutKanban,
  IconSun,
  IconMoon,
  IconDeviceDesktop,
} from "@tabler/icons-react";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";

const icon = { stroke: 1.75, "aria-hidden": true } as const;

export default function SegmentedControlSizesDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          aria-label="Playback speed"
          size="sm"
          defaultValue="1x"
          options={[
            { value: "0.5x", label: "0.5x" },
            { value: "1x", label: "1x" },
            { value: "2x", label: "2x" },
          ]}
        />
        <SegmentedControl
          aria-label="Theme"
          size="sm"
          defaultValue="system"
          options={[
            { value: "light", icon: <IconSun {...icon} />, "aria-label": "Light" },
            { value: "dark", icon: <IconMoon {...icon} />, "aria-label": "Dark" },
            { value: "system", icon: <IconDeviceDesktop {...icon} />, "aria-label": "System" },
          ]}
        />
      </div>
      <SegmentedControl
        aria-label="Project layout"
        defaultValue="board"
        options={[
          { value: "list", label: "List", icon: <IconLayoutList {...icon} /> },
          { value: "board", label: "Board", icon: <IconLayoutKanban {...icon} /> },
          { value: "grid", label: "Gallery", icon: <IconLayoutGrid {...icon} /> },
        ]}
      />
      <form className="flex max-w-sm flex-col gap-2">
        <span id="billing-label" className="text-[13px] font-medium">
          Billing cycle
        </span>
        <SegmentedControl
          aria-labelledby="billing-label"
          name="billing"
          fullWidth
          defaultValue="yearly"
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly −20%" },
            { value: "custom", label: "Custom", disabled: true },
          ]}
        />
      </form>
    </div>
  );
}
