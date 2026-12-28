import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NumberTicker } from "@/registry/overtrue/number-ticker"
import { SegmentedControl } from "@/registry/overtrue/segmented-control"

export interface SparklinePoint {
  label: string
  value: number
}

export interface SparklineCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  series: SparklinePoint[]
  currency?: string
}

export function SparklineCard({
  title,
  series,
  currency,
  ...props
}: SparklineCardProps) {
  const [days, setDays] = React.useState("7")
  const points = series.slice(-Number(days))
  const total = points.reduce((sum, point) => sum + point.value, 0)
  const max = Math.max(...series.map((point) => point.value), 1)
  const format = new Intl.NumberFormat(
    "en-US",
    currency ? { style: "currency", currency, maximumFractionDigits: 0 } : {},
  )
  return (
    <Card {...props}>
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-2">
        <CardTitle className="text-sm font-normal text-muted-foreground">
          {title}
        </CardTitle>
        <NumberTicker
          className="text-2xl font-medium tracking-tight"
          value={total}
          format={currency ? "currency" : "number"}
          currency={currency}
          formatOptions={{ maximumFractionDigits: 0 }}
          duration={340}
          locale="en-US"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <SegmentedControl
          aria-label={`${title} period`}
          value={days}
          onValueChange={setDays}
          options={["3", "5", "7"].map((value) => ({
            value,
            label: value + " days",
          }))}
          size="sm"
          fullWidth
        />
        <div
          className="flex gap-1.5"
          role="img"
          aria-label={points
            .map((point) => point.label + " " + format.format(point.value))
            .join(", ")}
        >
          {points.map(({ label, value }) => (
            <div
              key={label}
              className="flex h-20 min-w-0 flex-1 flex-col items-center justify-end gap-1 text-[10px] text-muted-foreground"
              title={label + " " + format.format(value)}
            >
              <div
                className="w-full max-w-10 rounded-sm bg-primary/70 transition-[opacity,translate] duration-200 ease-out starting:opacity-0 starting:translate-y-1 motion-reduce:transition-none"
                style={{ height: `${(value / max) * 60}px` }}
              />
              {label}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
