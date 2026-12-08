import { ChartLegend } from "./chart-legend";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export interface StorageSegment {
  label: string;
  value: number;
  color: string;
}
export function StorageMeter({
  segments,
  capacity,
  unit = "GB",
}: {
  segments: StorageSegment[];
  capacity: number;
  unit?: string;
}) {
  const safeCapacity = Number.isFinite(capacity) ? Math.max(0, capacity) : 0;
  const safeSegments = segments.map((segment) => ({
    ...segment,
    value: Number.isFinite(segment.value) ? Math.max(0, segment.value) : 0,
  }));
  const used = safeSegments.reduce((sum, segment) => sum + segment.value, 0);
  const denominator = Math.max(safeCapacity, used, 1);
  return (
    <Card
      data-slot="storage-meter"
      className="gap-0 py-0 rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]"
    >
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="m-0 text-[15px] leading-6 font-medium tracking-[-0.01em]">
          Storage overview
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pt-1 pb-5">
        <p className="m-0 mb-4 text-[13px] text-muted-foreground tabular-nums">
          <strong className="mr-0.5 text-2xl font-medium tracking-tight text-card-foreground">
            {used.toLocaleString()} {unit}
          </strong>{" "}
          of {safeCapacity.toLocaleString()} {unit} used
        </p>
        <div
          role="img"
          aria-label={`${used} of ${safeCapacity} ${unit} used`}
          className="flex h-2 gap-[3px] overflow-hidden rounded-full bg-muted"
        >
          {safeSegments.map((segment) => (
            <span
              key={segment.label}
              className="rounded-full"
              style={{
                width: `${(segment.value / denominator) * 100}%`,
                backgroundColor: segment.color,
              }}
            />
          ))}
        </div>
        <ChartLegend
          className="mt-5"
          label="Storage categories"
          items={safeSegments.map((segment) => ({
            label: segment.label,
            color: segment.color,
            value: `${segment.value} ${unit}`,
          }))}
        />
      </CardContent>
    </Card>
  );
}
