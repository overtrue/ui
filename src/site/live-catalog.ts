// Original overtrue/ui components for live, operational dashboards.
// Each entry lives in its own module so examples and documentation stay together.
import numberTicker from "./live-catalog/number-ticker.ts";
import liveChart from "./live-catalog/live-chart.ts";
import logStream from "./live-catalog/log-stream.ts";
import cohortGrid from "./live-catalog/cohort-grid.ts";
import bulletChart from "./live-catalog/bullet-chart.ts";
import hostMap from "./live-catalog/host-map.ts";
import spotlightCard from "./live-catalog/spotlight-card.ts";
import realtimeMonitor from "./live-catalog/realtime-monitor.ts";
import treemap from "./live-catalog/treemap.ts";
import waterfallChart from "./live-catalog/waterfall-chart.ts";
import traceWaterfall from "./live-catalog/trace-waterfall.ts";
import latencyHistogram from "./live-catalog/latency-histogram.ts";
import geoMap from "./live-catalog/geo-map.ts";
import ganttChart from "./live-catalog/gantt-chart.ts";
import deployPipeline from "./live-catalog/deploy-pipeline.ts";
import insightCard from "./live-catalog/insight-card.ts";
import incidentReview from "./live-catalog/incident-review.ts";
import revenueOverview from "./live-catalog/revenue-overview.ts";
import modelUsage from "./live-catalog/model-usage.ts";
import serviceExplorer from "./live-catalog/service-explorer.ts";
import kanbanBoard from "./live-catalog/kanban-board.ts";
import treeView from "./live-catalog/tree-view.ts";
import eventCalendar from "./live-catalog/event-calendar.ts";
import notificationCenter from "./live-catalog/notification-center.ts";
import fileUpload from "./live-catalog/file-upload.ts";
import multiSelect from "./live-catalog/multi-select.ts";
import rangeSlider from "./live-catalog/range-slider.ts";
import featureFlags from "./live-catalog/feature-flags.ts";
import flameGraph from "./live-catalog/flame-graph.ts";
import serviceMap from "./live-catalog/service-map.ts";
import assistantPanel from "./live-catalog/assistant-panel.ts";
import jsonViewer from "./live-catalog/json-viewer.ts";
import stackedAreaChart from "./live-catalog/stacked-area-chart.ts";
import experimentResult from "./live-catalog/experiment-result.ts";
import dateRangePicker from "./live-catalog/date-range-picker.ts";
import filterBar from "./live-catalog/filter-bar.ts";
import kpiTile from "./live-catalog/kpi-tile.ts";
import pairedBarChart from "./live-catalog/paired-bar-chart.ts";
import categoryTicks from "./live-catalog/category-ticks.ts";
import agentTimeline from "./live-catalog/agent-timeline.ts";
import contextWindow from "./live-catalog/context-window.ts";
import inferenceStats from "./live-catalog/inference-stats.ts";
import runSteps from "./live-catalog/run-steps.ts";
import financeOverview from "./live-catalog/finance-overview.ts";
import agentRun from "./live-catalog/agent-run.ts";
import spendingAnalysis from "./live-catalog/spending-analysis.ts";
import cashForecast from "./live-catalog/cash-forecast.ts";
import budgetTracker from "./live-catalog/budget-tracker.ts";
import goalProgress from "./live-catalog/goal-progress.ts";
import accountBalances from "./live-catalog/account-balances.ts";
import recurringPayments from "./live-catalog/recurring-payments.ts";
import helpCenter from "./live-catalog/help-center.ts";
import segmentedControl from "./live-catalog/segmented-control.ts";
import statRow from "./live-catalog/stat-row.ts";

export const liveCatalog = [
  numberTicker,
  liveChart,
  logStream,
  cohortGrid,
  bulletChart,
  hostMap,
  spotlightCard,
  realtimeMonitor,
  treemap,
  waterfallChart,
  traceWaterfall,
  latencyHistogram,
  geoMap,
  ganttChart,
  deployPipeline,
  insightCard,
  incidentReview,
  revenueOverview,
  modelUsage,
  serviceExplorer,
  kanbanBoard,
  treeView,
  eventCalendar,
  notificationCenter,
  fileUpload,
  multiSelect,
  rangeSlider,
  featureFlags,
  flameGraph,
  serviceMap,
  assistantPanel,
  jsonViewer,
  stackedAreaChart,
  experimentResult,
  dateRangePicker,
  filterBar,
  kpiTile,
  pairedBarChart,
  categoryTicks,
  agentTimeline,
  contextWindow,
  inferenceStats,
  runSteps,
  financeOverview,
  agentRun,
  spendingAnalysis,
  cashForecast,
  budgetTracker,
  goalProgress,
  accountBalances,
  recurringPayments,
  helpCenter,
  segmentedControl,
  statRow,
] as const;
