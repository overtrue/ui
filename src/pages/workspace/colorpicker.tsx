import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";
import { WorkspaceColorpicker } from "@/components/overtrue/workspace/plugins";
import { SettingsSection } from "@/registry/overtrue/settings-section";
import {
  Scene,
  SceneCard,
  Action,
  Person,
  Go,
} from "@/components/overtrue/scenes/shared";
import {
  SpecimenSheet,
  Specimen,
  InContext,
} from "@/components/overtrue/scenes/workflows";

const presets = [
  "#4263eb",
  "#14836b",
  "#9b4d20",
  "#7953ab",
  "#b53c65",
  "#0f766e",
  "#1f2937",
];

function luminance(hex: string) {
  const value = hex.replace("#", "");
  const full =
    value.length === 3 ? [...value].map((c) => c + c).join("") : value;
  const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  if (rgb.some((c) => Number.isNaN(c))) return null;
  const [r, g, b] = rgb.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function ContrastRow({
  label,
  fg,
  bg,
}: {
  label: string;
  fg: string;
  bg: string;
}) {
  const ratio = contrast(fg, bg);
  const grade =
    ratio === null
      ? "—"
      : ratio >= 7
        ? "AAA"
        : ratio >= 4.5
          ? "AA"
          : ratio >= 3
            ? "AA large"
            : "Fail";
  return (
    <div className="ss-contrast-row">
      <span
        className="ss-contrast-sample"
        style={{ color: fg, background: bg }}
      >
        Aa
      </span>
      <span>
        <strong>{label}</strong>
        <small>
          {ratio === null ? "Enter a hex color" : `${ratio.toFixed(2)} : 1`}
        </small>
      </span>
      <b data-pass={ratio !== null && ratio >= 4.5 ? "" : undefined}>{grade}</b>
    </div>
  );
}
const defaults = {
  primary: "#4263eb",
  secondary: "#14836b",
  surface: "#f5f7fb",
};
export default function Page() {
  const [colors, setColors] = useState(defaults);
  const [saved, setSaved] = useState(defaults);
  const [notice, setNotice] = useState("");
  return (
    <Scene
      id="colorpicker"
      title="Color picker"
      description="Swatches, hex entry, tints and a live contrast check, then the portal palette."
      actions={<Go to="/patterns">Project appearance</Go>}
    >
      <SpecimenSheet
        title="Color picker specimens"
        description="Every specimen edits the primary accent below, so you can see it land."
      >
        <Specimen label="Swatches" hint="presets · aria-pressed">
          <div
            className="ss-swatch-picker"
            role="group"
            aria-label="Primary accent presets"
          >
            {presets.map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`Use ${value}`}
                aria-pressed={colors.primary.toLowerCase() === value}
                style={{ background: value }}
                onClick={() => {
                  setColors((items) => ({ ...items, primary: value }));
                  setNotice("");
                }}
              >
                {colors.primary.toLowerCase() === value && (
                  <IconCheck size={14} />
                )}
              </button>
            ))}
          </div>
        </Specimen>
        <Specimen label="Hex field" hint="swatch · native picker" stage="stack">
          <label className="ss-field">
            <span>Primary accent</span>
            <span className="ss-affix ss-hex">
              <input
                type="color"
                aria-label="Pick primary accent"
                value={
                  /^#[0-9a-f]{6}$/i.test(colors.primary)
                    ? colors.primary
                    : "#000000"
                }
                onChange={(e) => {
                  const value = e.currentTarget.value;
                  setColors((items) => ({ ...items, primary: value }));
                  setNotice("");
                }}
              />
              <input
                className="ss-input"
                value={colors.primary}
                spellCheck={false}
                onChange={(e) => {
                  const value = e.currentTarget.value;
                  setColors((items) => ({ ...items, primary: value }));
                  setNotice("");
                }}
              />
              <i>HEX</i>
            </span>
          </label>
        </Specimen>
        <Specimen label="Tints" hint="color-mix · 10 → 100%" stage="fill">
          <div className="ss-ramp is-tall">
            {[10, 20, 35, 50, 65, 80, 100].map((pct) => (
              <span
                key={pct}
                style={{
                  background: `color-mix(in oklab, ${colors.primary} ${pct}%, white)`,
                }}
              >
                <small>{pct}</small>
              </span>
            ))}
          </div>
        </Specimen>
        <Specimen label="Contrast" hint="WCAG 2.1 ratio" span={2} stage="fill">
          <div className="ss-contrast">
            <ContrastRow
              label="White text on primary"
              fg="#ffffff"
              bg={colors.primary}
            />
            <ContrastRow
              label="Primary text on surface"
              fg={colors.primary}
              bg={colors.surface}
            />
            <ContrastRow
              label="Ink text on secondary"
              fg="#111111"
              bg={colors.secondary}
            />
          </div>
        </Specimen>
        <Specimen
          label="Palette chips"
          hint="primary · secondary · surface"
          stage="stack"
        >
          {(["primary", "secondary", "surface"] as const).map((key) => (
            <span className="ss-palette-chip" key={key}>
              <i style={{ background: colors[key] }} />
              <span>{key[0].toUpperCase() + key.slice(1)}</span>
              <code>{colors[key]}</code>
            </span>
          ))}
        </Specimen>
      </SpecimenSheet>
      <InContext
        title="Brand palette"
        description="Set the colors used in the client portal’s project previews."
      />
      <div className="scene-product-grid">
        <SceneCard title="Portal colors">
          <form
            className="scene-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(colors);
              setNotice("Palette saved in this preview.");
            }}
          >
            {(
              [
                {
                  key: "primary",
                  title: "Primary accent",
                  description: "Project markers and key actions.",
                },
                {
                  key: "secondary",
                  title: "Secondary accent",
                  description: "Supporting labels and categories.",
                },
                {
                  key: "surface",
                  title: "Preview surface",
                  description: "The background behind artwork previews.",
                },
              ] as const
            ).map(({ key, title, description }, i) => (
              <SettingsSection
                key={key}
                title={title}
                description={description}
              >
                <label className="scene-field">
                  Color value
                  <WorkspaceColorpicker
                    id={`brand-color-${i}`}
                    aria-label={title}
                    value={colors[key]}
                    onInput={(e) => {
                      const value = e.currentTarget.value;
                      if (CSS.supports("color", value)) {
                        setColors((items) => ({ ...items, [key]: value }));
                        setNotice("");
                      }
                    }}
                    onChange={() => {}}
                  />
                </label>
              </SettingsSection>
            ))}
            <div className="scene-actions">
              <Action type="submit" primary>
                Save palette
              </Action>
              <Action
                onClick={() => {
                  setColors(saved);
                  setNotice("");
                }}
              >
                Discard
              </Action>
            </div>
            <p role="status">{notice}</p>
          </form>
        </SceneCard>
        <aside className="scene-product-aside">
          <SceneCard title="Portal preview">
            <div
              className="scene-brand-preview"
              style={{
                background: colors.surface,
                borderTopColor: colors.primary,
              }}
            >
              <div className="scene-brand-preview-content">
                <span>ACME STUDIO</span>
                <h3>Visitor experience</h3>
                <p>Concept review · Version 03</p>
              </div>
              <span
                className="scene-brand-marker"
                style={{ background: colors.secondary }}
                aria-hidden="true"
              />
            </div>
            <div className="scene-record-list">
              <div>
                <Person name="Maya Okafor" subtitle="Project owner" />
              </div>
            </div>
            <p>
              Keep status colors consistent and pair color with a clear text
              label.
            </p>
          </SceneCard>
        </aside>
      </div>
    </Scene>
  );
}
