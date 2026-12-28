export default {
  name: "segmented-control",
  title: "Segmented control",
  category: "Forms",
  description:
    "A single choice from two to five short options, with a raised indicator that slides between them. Keyboard and screen-reader friendly as a radio group.",
  dependencies: [],
  imports: "SegmentedControl",
  usage: `<SegmentedControl
  aria-label="Run view"
  defaultValue="steps"
  options={[
    { value: "steps", label: "Steps" },
    { value: "messages", label: "Messages" },
    { value: "raw", label: "Raw" },
  ]}
  onValueChange={(view) => console.log(view)}
/>`,
  notes:
    "Renders `role=\"radiogroup\"` with one `role=\"radio\"` per option and a roving tab stop, so the whole control is a single Tab stop. Arrow keys, Home, and End move and select at once, wrapping and skipping disabled options. The indicator is measured from the selected item and follows it with a 200 ms transform; it does not animate on first paint, keeps up with resizes and font loading through a ResizeObserver, and stands still under `prefers-reduced-motion`. When the options need more space, the default control scrolls horizontally to keep labels readable. Pass `value` with `onValueChange` to control it, or `defaultValue` to let it manage itself; without either it selects the first enabled option. Icon-only options need an `aria-label`. `name` adds a hidden input so the value submits with a form. Use `size=\"sm\"` inside toolbars and `fullWidth` to share the width of a form column. Parts carry `data-slot` values `segmented-control`, `segmented-control-item`, and `segmented-control-indicator`; items expose `data-state=\"on\" | \"off\"`.",
  previewWidth: 560,
  examples: [
    {
      name: "segmented-control-demo",
      title: "Controlled view switch",
      description:
        "Switches the view of an Acme Studio agent run; the summary under it follows the selected value.",
    },
    {
      name: "segmented-control-sizes-demo",
      title: "Sizes, icons, and forms",
      description:
        "Small playback and theme toggles, icon-and-label layouts, and a full-width billing choice that submits with its form and has a disabled option.",
    },
  ],
  api: [
    [
      "options",
      '{ value: string; label?: React.ReactNode; icon?: React.ReactNode; disabled?: boolean; "aria-label"?: string }[]',
      "Two to five options in display order. Give icon-only options an aria-label.",
    ],
    [
      "value? / defaultValue?",
      "string",
      "The selected value. Pass value to control it; defaultValue sets the initial value otherwise.",
    ],
    [
      "onValueChange?",
      "(value: string) => void",
      "Called when the user picks a different option by pointer or keyboard.",
    ],
    ["size?", '"sm" | "md"', 'Item height of 24 or 28 pixels. Defaults to "md".'],
    [
      "fullWidth?",
      "boolean",
      "Stretch to the container and share the width equally between items.",
    ],
    ["name?", "string", "Renders a hidden input carrying the value for form submission."],
    ["disabled?", "boolean", "Disables every option."],
    [
      "aria-label? / aria-labelledby?",
      "string",
      "Names the radio group. One of them is required for assistive technology.",
    ],
  ],
} as const;
