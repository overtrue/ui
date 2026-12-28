"use client";

import * as React from "react";
import {
  IconBrain as Brain,
  IconCheck as Check,
  IconHourglass as Hourglass,
  IconPlayerPauseFilled as Pause,
  IconPlayerPlayFilled as Play,
  IconRefresh as Restart,
  IconRotateClockwise as Retry,
  IconTool as Tool,
  IconX as X,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { SegmentedControl } from "./segmented-control";

/**
 * What an agent was doing during a segment.
 * - `thinking`: reasoning; a translucent tint of the lane color.
 * - `tool`: a tool call; solid lane color.
 * - `waiting`: blocked on another agent or on input; hatched and neutral.
 * - `failed`: an errored step; destructive outline with a ×.
 * - `done`: a final or summarising step; solid lane color with a check.
 */
export type AgentSegmentKind =
  | "thinking"
  | "tool"
  | "waiting"
  | "failed"
  | "done";

/** One agent, drawn as one row of the timeline. */
export interface AgentLane {
  id: string;
  label: string;
  /** Any CSS color. Defaults to `var(--color-chart-1)` … `chart-5` by index. */
  color?: string;
  /** Shown in the lane label and in tooltips for this lane's segments. */
  icon?: React.ReactNode;
}

/** A label and pre-formatted value shown in a segment's tooltip, e.g. `{ label: "Tokens", value: "1,240 tokens" }`. */
export interface AgentSegmentStat {
  label: string;
  value: string;
}

/** A span of work by one agent. `start` and `end` are seconds from the start of the run. */
export interface AgentSegment {
  id: string;
  /** The `id` of the lane this segment belongs to. */
  lane: string;
  start: number;
  end: number;
  /** Short text drawn inside the bar. */
  label?: string;
  /** Defaults to `"tool"`. */
  kind?: AgentSegmentKind;
  /** Tooltip heading. Falls back to `label`. */
  title?: string;
  /** Tooltip body text. */
  description?: string;
  /** Tooltip footer stats. Defaults to the segment duration. */
  stats?: AgentSegmentStat[];
  /** Show a Retry action in the tooltip (requires `onRetry`). */
  retryable?: boolean;
  /** Tooltip icon. Falls back to the lane icon, then a kind icon. */
  icon?: React.ReactNode;
}

/** A handoff: a dashed connector from the end of segment `from` to the start of segment `to`. */
export interface AgentLink {
  from: string;
  to: string;
  /** Any CSS color. Defaults to the color of the `from` lane. */
  color?: string;
}

/** Context passed to `renderTooltip`. */
export interface AgentTooltipContext {
  lane: AgentLane;
  /** The resolved lane color. */
  color: string;
  /** Calls `onRetry` for this segment, when it is retryable. */
  retry?: () => void;
}

export interface AgentTimelineProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children" | "onSelect"
> {
  /** One row per agent, top to bottom. */
  lanes: AgentLane[];
  segments: AgentSegment[];
  /** Handoffs between segments. */
  links?: AgentLink[];
  /** Length of the run in seconds. */
  duration: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Playhead position in seconds (controlled). */
  time?: number;
  /** Initial playhead position. Defaults to 0 when `defaultPlaying`, otherwise `duration`. */
  defaultTime?: number;
  onTimeChange?: (time: number) => void;
  /** Whether playback is running (controlled). */
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Playback rate (controlled). */
  speed?: number;
  /** Defaults to 1. */
  defaultSpeed?: number;
  onSpeedChange?: (speed: number) => void;
  /** Rates offered in the speed control. Defaults to `[0.5, 1, 2]`. */
  speeds?: number[];
  /** Called from the tooltip's Retry action, or the R key on a focused retryable segment. */
  onRetry?: (segment: AgentSegment) => void;
  /** Called when a segment is clicked or activated with Enter / Space. */
  onSelect?: (segment: AgentSegment) => void;
  /** Replaces the tooltip content. The popover chrome is kept. */
  renderTooltip?: (
    segment: AgentSegment,
    context: AgentTooltipContext,
  ) => React.ReactNode;
  /** Formats axis ticks. Defaults to `"5s"`. */
  tickFormatter?: (seconds: number) => string;
  /** Formats the playhead badge. Defaults to `"26.4s"`. */
  timeFormatter?: (seconds: number) => string;
  /** Extra controls placed before the playback controls. */
  toolbar?: React.ReactNode;
  /** Show the agent name column. Defaults to true. */
  showLaneLabels?: boolean;
  /** Show the kind legend. Defaults to true. */
  showLegend?: boolean;
}

const DEFAULT_SPEEDS = [0.5, 1, 2];
const ROW = 40;
const BAR = 22;
const TOP = 14;
const AXIS = 28;
const PLAYHEAD = "var(--color-chart-1)";

const KIND_LABEL: Record<AgentSegmentKind, string> = {
  thinking: "Thinking",
  tool: "Tool call",
  waiting: "Waiting",
  failed: "Failed",
  done: "Done",
};

const KIND_ORDER: AgentSegmentKind[] = [
  "thinking",
  "tool",
  "waiting",
  "failed",
  "done",
];

const KIND_ICON: Record<AgentSegmentKind, React.ElementType> = {
  thinking: Brain,
  tool: Tool,
  waiting: Hourglass,
  failed: X,
  done: Check,
};

const HATCH =
  "repeating-linear-gradient(135deg, color-mix(in oklab, currentColor 28%, transparent) 0 1.5px, transparent 1.5px 5px)";

const SOLID =
  "bg-(--lane) text-[color-mix(in_oklab,var(--lane)_6%,white)] dark:text-[color-mix(in_oklab,var(--lane)_18%,black)]";

const KIND_CLASS: Record<AgentSegmentKind, string> = {
  tool: SOLID,
  done: SOLID,
  thinking:
    "bg-[color-mix(in_oklab,var(--lane)_14%,var(--color-card))] text-[color-mix(in_oklab,var(--lane)_72%,black)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--lane)_30%,transparent)] dark:bg-[color-mix(in_oklab,var(--lane)_22%,var(--color-card))] dark:text-[color-mix(in_oklab,var(--lane)_88%,white)] dark:shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--lane)_34%,transparent)]",
  waiting:
    "bg-muted/50 text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_oklab,currentColor_24%,transparent)]",
  failed:
    "bg-destructive/[0.08] text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-destructive)_55%,transparent)] dark:bg-destructive/15",
};

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const onChangeRef = React.useRef(onChange);
  React.useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );
  return [controlled ? value : inner, set] as const;
}

function niceStep(duration: number) {
  const steps = [
    0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 15, 20, 30, 60, 120, 300, 600, 900, 1800,
    3600,
  ];
  return steps.find((step) => duration / step <= 7) ?? duration / 5;
}

const defaultTick = (s: number) =>
  `${Number.isInteger(s) ? s : s.toFixed(1)}s`;
const defaultTime = (s: number) => `${s.toFixed(1)}s`;
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

function AgentTimeline({
  lanes,
  segments,
  links = [],
  duration: durationProp,
  title,
  description,
  time: timeProp,
  defaultTime: defaultTimeProp,
  onTimeChange,
  playing: playingProp,
  defaultPlaying = false,
  onPlayingChange,
  speed: speedProp,
  defaultSpeed = 1,
  onSpeedChange,
  speeds = DEFAULT_SPEEDS,
  onRetry,
  onSelect,
  renderTooltip,
  tickFormatter = defaultTick,
  timeFormatter = defaultTime,
  toolbar,
  showLaneLabels = true,
  showLegend = true,
  className,
  ...props
}: AgentTimelineProps) {
  const duration = Math.max(durationProp, 0.001);
  const uid = React.useId();
  const [rawTime, setTime] = useControllable(
    timeProp,
    defaultTimeProp ?? (defaultPlaying ? 0 : duration),
    onTimeChange,
  );
  const time = clamp(rawTime, 0, duration);
  const [playing, setPlaying] = useControllable(
    playingProp,
    defaultPlaying,
    onPlayingChange,
  );
  const [speed, setSpeed] = useControllable(
    speedProp,
    defaultSpeed,
    onSpeedChange,
  );

  const speedOptions = React.useMemo(
    () => speeds.map((rate) => ({ value: String(rate), label: `${rate}×` })),
    [speeds],
  );
  const rootRef = React.useRef<HTMLDivElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const tipRef = React.useRef<HTMLDivElement>(null);
  const segRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const timeRef = React.useRef(time);
  const scrubPointer = React.useRef<number | null>(null);
  const closeTimer = React.useRef<number | undefined>(undefined);
  const [trackWidth, setTrackWidth] = React.useState(0);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [focusId, setFocusId] = React.useState<string | null>(null);
  const [dragging, setDragging] = React.useState(false);

  React.useLayoutEffect(() => {
    timeRef.current = time;
  }, [time]);

  // --- derived layout -------------------------------------------------------
  const laneIndex = React.useMemo(
    () => new Map(lanes.map((lane, index) => [lane.id, index])),
    [lanes],
  );
  const colorOf = React.useCallback(
    (laneId: string) => {
      const index = laneIndex.get(laneId) ?? 0;
      return (
        lanes[index]?.color ?? `var(--color-chart-${(index % 5) + 1})`
      );
    },
    [laneIndex, lanes],
  );
  const visible = React.useMemo(
    () =>
      segments
        .filter((s) => laneIndex.has(s.lane) && s.end > s.start)
        .sort((a, b) => a.start - b.start),
    [segments, laneIndex],
  );
  const byId = React.useMemo(
    () => new Map(visible.map((s) => [s.id, s])),
    [visible],
  );
  const byLane = React.useMemo(() => {
    const map = new Map<string, AgentSegment[]>();
    for (const s of visible) map.set(s.lane, [...(map.get(s.lane) ?? []), s]);
    return map;
  }, [visible]);
  const kinds = KIND_ORDER.filter((kind) =>
    visible.some((s) => (s.kind ?? "tool") === kind),
  );
  const step = niceStep(duration);
  const ticks: number[] = [];
  for (let t = step; t < duration - step * 0.25; t += step)
    ticks.push(Math.round(t * 1000) / 1000);
  const lanesHeight = TOP + lanes.length * ROW;
  const pct = (seconds: number) => `${(clamp(seconds, 0, duration) / duration) * 100}%`;
  const centerY = (laneId: string) =>
    TOP + (laneIndex.get(laneId) ?? 0) * ROW + ROW / 2;

  const currentFocus =
    focusId && byId.has(focusId) ? focusId : (visible[0]?.id ?? null);
  const active = activeId ? byId.get(activeId) : undefined;

  // --- playback -------------------------------------------------------------
  // Suppress only the initial autoplay. Play and Restart remain explicit choices.
  React.useLayoutEffect(() => {
    if (!defaultPlaying || playingProp !== undefined) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPlaying(false);
    if (timeProp === undefined && defaultTimeProp === undefined) setTime(duration);
  }, []);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (scrubPointer.current === null) {
        const next = Math.min(duration, timeRef.current + dt * speed);
        timeRef.current = next;
        setTime(next);
        if (next >= duration) {
          setPlaying(false);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, duration, setTime, setPlaying]);

  const togglePlaying = () => {
    if (!playing && time >= duration) {
      timeRef.current = 0;
      setTime(0);
    }
    setPlaying(!playing);
  };
  const restart = () => {
    timeRef.current = 0;
    setTime(0);
    setPlaying(true);
  };

  // --- measuring --------------------------------------------------------------
  React.useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => setTrackWidth(track.clientWidth));
    observer.observe(track);
    setTrackWidth(track.clientWidth);
    return () => observer.disconnect();
  }, []);

  // A short segment keeps its shape and accessible name. Only draw whole words.
  React.useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const labels = track.querySelectorAll<HTMLElement>(
      "[data-slot=agent-timeline-label]",
    );
    const measure = () => {
      labels.forEach((label) => {
        const fits =
          label.offsetLeft + label.offsetWidth <= label.parentElement!.clientWidth - 4;
        label.style.visibility = fits ? "visible" : "hidden";
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    labels.forEach((label) => observer.observe(label));
    return () => observer.disconnect();
  }, [visible, trackWidth, duration]);

  // --- scrubbing --------------------------------------------------------------
  const isTrackTouch = (event: React.PointerEvent) =>
    event.pointerType === "touch" &&
    !(event.target as Element).closest('button, [role="slider"]');
  const seekToPointer = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const next = clamp(((clientX - rect.left) / rect.width) * duration, 0, duration);
    if (playing) setPlaying(false);
    setActiveId(null);
    timeRef.current = next;
    setTime(next);
  };
  const onTrackPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || scrubPointer.current !== null) return;
    if ((event.target as HTMLElement).closest("[data-slot=agent-timeline-segment]"))
      return;
    // Let the browser cancel a swipe. Only the handle scrubs immediately on touch.
    if (isTrackTouch(event)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubPointer.current = event.pointerId;
    setDragging(true);
    seekToPointer(event.clientX);
  };
  const onTrackPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (scrubPointer.current !== event.pointerId) return;
    seekToPointer(event.clientX);
  };
  const endScrub = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      scrubPointer.current === null &&
      event.type === "pointerup" &&
      event.isPrimary &&
      isTrackTouch(event)
    ) {
      seekToPointer(event.clientX);
      return;
    }
    if (scrubPointer.current !== event.pointerId) return;
    scrubPointer.current = null;
    setDragging(false);
  };
  const onPlayheadKey = (event: React.KeyboardEvent) => {
    const delta = event.shiftKey ? 5 : 1;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = time + delta;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = time - delta;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = duration;
    if (event.key === " " || event.key === "k") {
      event.preventDefault();
      togglePlaying();
      return;
    }
    if (next === null) return;
    event.preventDefault();
    if (playing) setPlaying(false);
    next = clamp(next, 0, duration);
    timeRef.current = next;
    setTime(next);
  };

  // --- tooltip ----------------------------------------------------------------
  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setActiveId(null), 120);
  };
  React.useEffect(() => cancelClose, []);

  const place = React.useCallback(() => {
    const root = rootRef.current;
    const tip = tipRef.current;
    const seg = activeId ? segRefs.current.get(activeId) : null;
    if (!root || !tip || !seg) return;
    const r = root.getBoundingClientRect();
    const s = seg.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const anchor = clamp(s.left, r.left + 4, s.right - 24);
    const left = clamp(anchor - r.left - 8, 12, Math.max(12, r.width - w - 12));
    const below = s.bottom + 8 + h <= window.innerHeight || s.top - 8 - h < 0;
    const top = below ? s.bottom - r.top + 8 : s.top - r.top - 8 - h;
    tip.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    tip.style.visibility = "visible";
  }, [activeId]);

  React.useLayoutEffect(() => {
    place();
  }, [place, time, trackWidth]);

  React.useEffect(() => {
    if (!activeId) return;
    const scroller = scrollRef.current;
    scroller?.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      scroller?.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [activeId, place]);

  // --- keyboard ---------------------------------------------------------------
  const focusSegment = (segment?: AgentSegment) => {
    if (!segment) return;
    setFocusId(segment.id);
    const el = segRefs.current.get(segment.id);
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const onSegmentKey = (event: React.KeyboardEvent, segment: AgentSegment) => {
    const row = byLane.get(segment.lane) ?? [];
    const index = row.indexOf(segment);
    const laneAt = laneIndex.get(segment.lane) ?? 0;
    const neighbour = (direction: 1 | -1) => {
      for (
        let i = laneAt + direction;
        i >= 0 && i < lanes.length;
        i += direction
      ) {
        const candidates = byLane.get(lanes[i].id);
        if (!candidates?.length) continue;
        const mid = (segment.start + segment.end) / 2;
        return candidates.reduce((best, s) =>
          Math.abs((s.start + s.end) / 2 - mid) <
          Math.abs((best.start + best.end) / 2 - mid)
            ? s
            : best,
        );
      }
    };
    let target: AgentSegment | undefined;
    switch (event.key) {
      case "ArrowRight":
        target = row[index + 1];
        break;
      case "ArrowLeft":
        target = row[index - 1];
        break;
      case "ArrowDown":
        target = neighbour(1);
        break;
      case "ArrowUp":
        target = neighbour(-1);
        break;
      case "Home":
        target = row[0];
        break;
      case "End":
        target = row.at(-1);
        break;
      case "Escape":
        if (activeId) event.preventDefault();
        setActiveId(null);
        return;
      case "r":
      case "R":
        if (segment.retryable && onRetry) {
          event.preventDefault();
          onRetry(segment);
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    focusSegment(target);
  };

  const legendColor = "var(--color-chart-1)";
  const playheadX = (time / duration) * trackWidth;
  // The time badge sits on the axis, centred on the playhead and kept inside the track.
  const badgeShift = trackWidth
    ? clamp(playheadX, 26, Math.max(26, trackWidth - 26)) - playheadX
    : 0;

  return (
    <div
      ref={rootRef}
      data-slot="agent-timeline"
      className={cn(
        "@container/agent-timeline relative min-w-0 rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      <div
        data-slot="agent-timeline-header"
        className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 pt-5 pb-4 @sm/agent-timeline:px-5"
      >
        {title || description ? (
          <div className="mr-auto min-w-0">
            {title ? (
              <h3 className="text-[15px] leading-6 font-medium">{title}</h3>
            ) : null}
            {description ? (
              <p className="text-[13px] text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}
        {showLegend && kinds.length ? (
          <ul
            data-slot="agent-timeline-legend"
            aria-label="Legend"
            className={cn(
              "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted-foreground",
              !title && !description && "mr-auto",
            )}
            style={{ "--lane": legendColor } as React.CSSProperties}
          >
            {kinds.map((kind) => (
              <li key={kind} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={cn(
                    "flex h-2.5 w-4 items-center justify-center rounded-[3px]",
                    KIND_CLASS[kind],
                  )}
                  style={kind === "waiting" ? { backgroundImage: HATCH } : undefined}
                >
                  {kind === "failed" ? (
                    <X className="size-2" stroke={3} />
                  ) : kind === "done" ? (
                    <Check className="size-2" stroke={3.5} />
                  ) : null}
                </span>
                {KIND_LABEL[kind]}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex max-w-full flex-wrap items-center gap-1.5 @sm/agent-timeline:gap-2">
          {toolbar}
          <button
            type="button"
            aria-label="Restart"
            title="Restart"
            onClick={restart}
            className="inline-flex size-8 items-center justify-center rounded-xl border bg-card pointer-coarse:size-11 text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <Restart className="size-4" stroke={1.75} />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            title={playing ? "Pause" : "Play"}
            onClick={togglePlaying}
            className="inline-flex size-8 items-center justify-center rounded-xl border bg-card pointer-coarse:size-11 text-foreground transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            {playing ? (
              <Pause className="size-3.5" />
            ) : (
              <Play className="size-3.5" />
            )}
          </button>
          <SegmentedControl
            aria-label="Playback speed"
            data-slot="agent-timeline-speed"
            size="sm"
            value={String(speed)}
            onValueChange={(value) => setSpeed(Number(value))}
            options={speedOptions}
            className="tabular-nums [&_[role=radio]]:h-7 [&_[role=radio]]:text-[13px] pointer-coarse:[&_[role=radio]]:h-10"
          />
        </div>
      </div>

      <div
        ref={scrollRef}
        data-slot="agent-timeline-scroll"
        className={cn(
          "overflow-x-auto overscroll-x-contain pb-3",
          showLaneLabels && "scroll-pl-28 @xl/agent-timeline:scroll-pl-32",
        )}
      >
        <div
          className="flex min-w-[640px]"
          style={{ height: lanesHeight + AXIS }}
        >
          {showLaneLabels ? (
            <ul
              data-slot="agent-timeline-lanes"
              aria-label="Agents"
              className="sticky left-0 z-20 w-28 shrink-0 bg-card pr-2 pl-4 @xl/agent-timeline:w-32 @xl/agent-timeline:pl-5"
              style={{ paddingTop: TOP }}
            >
              {lanes.map((lane) => (
                <li
                  key={lane.id}
                  data-slot="agent-timeline-lane-label"
                  className="flex items-center gap-2 text-[13px] text-muted-foreground"
                  style={{ height: ROW }}
                >
                  {lane.icon ? (
                    <span
                      aria-hidden
                      className="flex size-4 shrink-0 items-center justify-center [&>svg]:size-3.5"
                      style={{ color: colorOf(lane.id) }}
                    >
                      {lane.icon}
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: colorOf(lane.id) }}
                    />
                  )}
                  <span className="truncate text-foreground/80">
                    {lane.label}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          <div
            ref={trackRef}
            data-slot="agent-timeline-track"
            onPointerDown={onTrackPointerDown}
            onPointerMove={onTrackPointerMove}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
            onLostPointerCapture={endScrub}
            className={cn(
              "relative mr-5 min-w-0 flex-1 select-none",
              !showLaneLabels && "ml-5",
              dragging && "cursor-ew-resize",
            )}
          >
            {/* lane hairlines */}
            {lanes.map((lane, index) =>
              index === 0 ? null : (
                <div
                  key={lane.id}
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 h-px bg-foreground/[0.06]"
                  style={{ top: TOP + index * ROW }}
                />
              ),
            )}
            {/* gridlines + ticks */}
            {ticks.map((tick) => (
              <React.Fragment key={tick}>
                <div
                  aria-hidden
                  className="pointer-events-none absolute w-px -translate-x-1/2 bg-foreground/[0.06]"
                  style={{ left: pct(tick), top: TOP - 4, height: lanesHeight - TOP + 4 }}
                />
                <span
                  aria-hidden
                  data-slot="agent-timeline-tick"
                  className="pointer-events-none absolute -translate-x-1/2 text-[12px] text-muted-foreground tabular-nums transition-opacity duration-150 motion-reduce:transition-none"
                  style={{
                    left: pct(tick),
                    top: lanesHeight + 8,
                    opacity:
                      trackWidth &&
                      Math.abs((tick / duration) * trackWidth - playheadX - badgeShift) < 46
                        ? 0
                        : 1,
                  }}
                >
                  {tickFormatter(tick)}
                </span>
              </React.Fragment>
            ))}

            {/* link lines (below bars) */}
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 overflow-visible"
              width="100%"
              height={lanesHeight}
            >
              {links.map((link) => {
                const geo = linkGeometry(link);
                if (!geo) return null;
                return (
                  <g
                    key={`${link.from}-${link.to}`}
                    stroke={geo.color}
                    strokeWidth={1.25}
                    strokeDasharray="3 3"
                    opacity={0.85}
                    fill="none"
                  >
                    {geo.lines.map(([x1, y1, x2, y2], i) => (
                      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
                    ))}
                  </g>
                );
              })}
            </svg>

            {/* segments */}
            <div
              role="group"
              aria-label="Agent segments"
              className="absolute inset-x-0 top-0"
              style={{ height: lanesHeight }}
            >
              {visible.map((segment) => {
                const kind = segment.kind ?? "tool";
                const lane = lanes[laneIndex.get(segment.lane)!];
                const progress = clamp(
                  (time - segment.start) / (segment.end - segment.start),
                  0,
                  1,
                );
                const fade =
                  progress < 1 && segment.id !== activeId
                    ? `linear-gradient(90deg, #000 ${progress * 100}%, rgb(0 0 0 / 0.38) ${progress * 100}%)`
                    : undefined;
                const Icon = KIND_ICON[kind];
                const left = (segment.start / duration) * 100;
                const width = ((segment.end - segment.start) / duration) * 100;
                return (
                  <button
                    key={segment.id}
                    ref={(el) => {
                      if (el) segRefs.current.set(segment.id, el);
                      else segRefs.current.delete(segment.id);
                    }}
                    type="button"
                    data-slot="agent-timeline-segment"
                    data-kind={kind}
                    data-active={activeId === segment.id || undefined}
                    tabIndex={currentFocus === segment.id ? 0 : -1}
                    aria-label={`${lane.label}: ${segment.title ?? segment.label ?? KIND_LABEL[kind]}, ${KIND_LABEL[kind]}, ${timeFormatter(segment.start)} to ${timeFormatter(segment.end)}`}
                    aria-describedby={
                      activeId === segment.id ? `${uid}-tip` : undefined
                    }
                    onClick={() => {
                      cancelClose();
                      setActiveId(segment.id);
                      onSelect?.(segment);
                    }}
                    onKeyDown={(event) => onSegmentKey(event, segment)}
                    onFocus={() => {
                      cancelClose();
                      setFocusId(segment.id);
                      setActiveId(segment.id);
                    }}
                    onBlur={(event) => {
                      if (!tipRef.current?.contains(event.relatedTarget as Node))
                        scheduleClose();
                    }}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "touch" || scrubPointer.current !== null) return;
                      cancelClose();
                      setActiveId(segment.id);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType !== "touch") scheduleClose();
                    }}
                    className={cn(
                      "absolute flex items-center gap-1 overflow-hidden rounded-[5px] px-1.5 text-left text-[12px] leading-4 font-medium whitespace-nowrap outline-none",
                      "transition-[filter,box-shadow] duration-150 ease-out hover:z-10 hover:brightness-[1.04] focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none dark:hover:brightness-110",
                      KIND_CLASS[kind],
                    )}
                    style={
                      {
                        "--lane": colorOf(segment.lane),
                        left: `calc(${left}% + 1px)`,
                        width: `max(3px, calc(${width}% - 2px))`,
                        top: centerY(segment.lane) - BAR / 2,
                        height: BAR,
                        backgroundImage: kind === "waiting" ? HATCH : undefined,
                        maskImage: fade,
                        WebkitMaskImage: fade,
                      } as React.CSSProperties
                    }
                  >
                    {(kind === "failed" || kind === "done") &&
                    (!trackWidth || (width / 100) * trackWidth >= 20) ? (
                      <Icon className="size-3 shrink-0" stroke={2.25} />
                    ) : null}
                    {segment.label ? (
                      <span data-slot="agent-timeline-label" className="shrink-0">{segment.label}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* link dots (above bars) */}
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-[11] overflow-visible"
              width="100%"
              height={lanesHeight}
            >
              {links.map((link) => {
                const geo = linkGeometry(link);
                if (!geo) return null;
                return geo.dots.map(([cx, cy], i) => (
                  <g key={`${link.from}-${link.to}-${i}`}>
                    <circle cx={cx} cy={cy} r={4.5} fill="var(--color-card)" />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={2.75}
                      className="fill-foreground/85 dark:fill-white"
                    />
                  </g>
                ));
              })}
            </svg>

            {/* playhead */}
            <div
              data-slot="agent-timeline-playhead"
              className="pointer-events-none absolute z-[12]"
              style={{ left: pct(time), top: TOP - 8, height: lanesHeight - TOP + 14 }}
            >
              <div
                className="absolute inset-y-0 -left-px w-0.5 rounded-full"
                style={{ background: PLAYHEAD }}
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Playhead"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={Math.round(time * 10) / 10}
                aria-valuetext={timeFormatter(time)}
                onKeyDown={onPlayheadKey}
                className="pointer-events-auto absolute -top-1 left-0 size-2.5 -translate-x-1/2 cursor-ew-resize touch-pan-y rounded-full ring-2 ring-card outline-none before:absolute before:-inset-2 before:content-[''] focus-visible:ring-ring"
                style={{ background: PLAYHEAD }}
              />
              <span
                data-slot="agent-timeline-time"
                className="absolute -translate-x-1/2 rounded-md px-1.5 py-0.5 text-[12px] leading-4 font-medium whitespace-nowrap tabular-nums text-[color-mix(in_oklab,var(--color-chart-1)_80%,black)] dark:text-[color-mix(in_oklab,var(--color-chart-1)_85%,white)]"
                style={{
                  top: lanesHeight - TOP + 14,
                  left: badgeShift,
                  background:
                    "color-mix(in oklab, var(--color-chart-1) 16%, var(--color-card))",
                }}
              >
                {timeFormatter(time)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {active ? (
        <div
          ref={tipRef}
          id={`${uid}-tip`}
          role="tooltip"
          data-slot="agent-timeline-tooltip"
          onPointerEnter={cancelClose}
          onPointerLeave={scheduleClose}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node))
              scheduleClose();
          }}
          className="absolute top-0 left-0 z-30 w-72 max-w-[calc(100%-24px)] rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg motion-safe:animate-[agent-timeline-in_150ms_ease-out]"
          style={{ visibility: "hidden" }}
        >
          {renderTooltip ? (
            renderTooltip(active, {
              lane: lanes[laneIndex.get(active.lane)!],
              color: colorOf(active.lane),
              retry:
                active.retryable && onRetry ? () => onRetry(active) : undefined,
            })
          ) : (
            <TooltipBody
              segment={active}
              lane={lanes[laneIndex.get(active.lane)!]}
              color={colorOf(active.lane)}
              onRetry={onRetry}
              timeFormatter={timeFormatter}
            />
          )}
        </div>
      ) : null}
      <style>{`@keyframes agent-timeline-in{from{opacity:0;translate:0 -2px}}`}</style>
    </div>
  );

  function linkGeometry(link: AgentLink): LinkGeometry | null {
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b) return null;
    const color = link.color ?? colorOf(a.lane);
    const ya = centerY(a.lane);
    const yb = centerY(b.lane);
    const xa = pct(a.end);
    const xb = pct(b.start);
    if (a.lane === b.lane) return { color, lines: [[xa, ya, xb, yb]], dots: [] };
    const down = yb > ya;
    const bEdge = yb + (down ? -BAR / 2 : BAR / 2);
    if (((b.start - a.end) / duration) * (trackWidth || 640) > 10) {
      return {
        color,
        lines: [
          [xa, ya, xb, ya],
          [xb, ya, xb, bEdge],
        ],
        dots: [[xb, bEdge]],
      };
    }
    const aEdge = ya + (down ? BAR / 2 : -BAR / 2);
    return {
      color,
      lines: [[xb, aEdge, xb, bEdge]],
      dots: [
        [xb, aEdge],
        [xb, bEdge],
      ],
    };
  }
}

interface LinkGeometry {
  color: string;
  lines: [x1: string, y1: number, x2: string, y2: number][];
  dots: [cx: string, cy: number][];
}

function TooltipBody({
  segment,
  lane,
  color,
  onRetry,
  timeFormatter,
}: {
  segment: AgentSegment;
  lane: AgentLane;
  color: string;
  onRetry?: (segment: AgentSegment) => void;
  timeFormatter: (seconds: number) => string;
}) {
  const kind = segment.kind ?? "tool";
  const Icon = KIND_ICON[kind];
  const stats = segment.stats ?? [
    { label: "Duration", value: timeFormatter(segment.end - segment.start) },
    { label: "Kind", value: KIND_LABEL[kind] },
  ];
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className={cn(
            "flex size-5 shrink-0 items-center justify-center [&>svg]:size-[18px]",
            kind === "failed" && "text-destructive",
          )}
          style={kind === "failed" ? undefined : { color }}
        >
          {segment.icon ?? lane.icon ?? <Icon stroke={1.75} />}
        </span>
        <p className="min-w-0 flex-1 truncate text-[14px] font-medium">
          {segment.title ?? segment.label ?? KIND_LABEL[kind]}
        </p>
        {segment.retryable && onRetry ? (
          <button
            type="button"
            onClick={() => onRetry(segment)}
            className="-my-1 -mr-1.5 inline-flex h-7 items-center gap-1.5 rounded-lg px-1.5 text-[13px] text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <Retry className="size-3.5" stroke={1.75} />
            Retry
          </button>
        ) : null}
      </div>
      {segment.description ? (
        <p className="text-[13px] leading-5 text-foreground/70">
          {segment.description}
        </p>
      ) : null}
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground tabular-nums">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="sr-only">{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export { AgentTimeline };
