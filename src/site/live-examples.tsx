import { lazy, Suspense, type ComponentType } from "react";
import { liveCatalog } from "./live-catalog";

const modules = import.meta.glob<{ default: ComponentType }>(
  "./live-examples/*.tsx",
);
const cache = new Map<string, ComponentType>();
function demo(name: string) {
  if (!cache.has(name)) {
    const load = modules[`./live-examples/${name}.tsx`];
    cache.set(name, load ? lazy(load) : () => null);
  }
  return cache.get(name)!;
}

export function LiveExample({
  name,
  expanded = false,
}: {
  name: string;
  expanded?: boolean;
}) {
  const item = liveCatalog.find((item) => item.name === name);
  if (!item) return null;
  const examples = expanded ? item.examples : item.examples.slice(0, 1);
  return (
    <div
      className="live-examples mx-auto flex w-full min-w-0 flex-col gap-12"
      style={expanded ? { maxWidth: item.previewWidth } : undefined}
    >
      {examples.map((example) => {
        const Demo = demo(example.name);
        return (
          <section
            key={example.name}
            data-live-example={example.name}
            className="min-w-0"
          >
            {expanded && (
              <header className="live-example-head mb-5">
                <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                  {example.title}
                </h3>
                <p className="mt-1 max-w-[68ch] text-[13.5px] leading-relaxed text-pretty text-muted-foreground">
                  {example.description}
                </p>
              </header>
            )}
            <Suspense
              fallback={
                <p role="status" className="text-[13px] text-muted-foreground">
                  Loading example…
                </p>
              }
            >
              <Demo />
            </Suspense>
          </section>
        );
      })}
    </div>
  );
}
