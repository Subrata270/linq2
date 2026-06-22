import {
  endOfDay,
  format,
  isValid,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns";

export type AnalyticsRangePreset = "1d" | "7d" | "30d" | "90d" | "custom";

export type AnalyticsFilterState = {
  preset: AnalyticsRangePreset;
  start?: string;
  end?: string;
};

export type AnalyticsDateRange = {
  preset: AnalyticsRangePreset;
  start: Date;
  end: Date;
  startKey: string;
  endKey: string;
};

export const DEFAULT_ANALYTICS_FILTER: AnalyticsFilterState = {
  preset: "30d",
};

export const ANALYTICS_RANGE_OPTIONS: { value: AnalyticsRangePreset; label: string }[] = [
  { value: "1d", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
  { value: "custom", label: "Custom Range" },
];

function isValidDateKey(value: string | undefined): value is string {
  if (!value) return false;
  const parsed = parseISO(value);
  return isValid(parsed);
}

export function resolveFilterToDateRange(filter: AnalyticsFilterState): AnalyticsDateRange {
  const now = new Date();

  if (filter.preset === "custom" && filter.start && filter.end) {
    const start = startOfDay(parseISO(filter.start));
    const end = endOfDay(parseISO(filter.end));

    return {
      preset: "custom",
      start,
      end,
      startKey: format(start, "yyyy-MM-dd"),
      endKey: format(end, "yyyy-MM-dd"),
    };
  }

  const end = endOfDay(now);
  let start: Date;

  switch (filter.preset) {
    case "1d":
      start = startOfDay(now);
      break;
    case "7d":
      start = startOfDay(subDays(now, 6));
      break;
    case "90d":
      start = startOfDay(subDays(now, 89));
      break;
    case "30d":
    default:
      start = startOfDay(subDays(now, 29));
      break;
  }

  return {
    preset: filter.preset === "custom" ? "30d" : filter.preset,
    start,
    end,
    startKey: format(start, "yyyy-MM-dd"),
    endKey: format(end, "yyyy-MM-dd"),
  };
}

export function formatAnalyticsRangeLabel(dateRange: AnalyticsDateRange): string {
  if (dateRange.preset === "custom") {
    return `${format(dateRange.start, "MMM d, yyyy")} – ${format(dateRange.end, "MMM d, yyyy")}`;
  }

  const labels: Record<Exclude<AnalyticsRangePreset, "custom">, string> = {
    "1d": "Today",
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "90d": "Last 90 Days",
  };

  return labels[dateRange.preset as Exclude<AnalyticsRangePreset, "custom">];
}

export function parseStoredAnalyticsFilter(raw: string | null): AnalyticsFilterState | null {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AnalyticsFilterState;
    if (!parsed?.preset) return null;

    if (parsed.preset === "custom") {
      if (isValidDateKey(parsed.start) && isValidDateKey(parsed.end) && parsed.start <= parsed.end) {
        return { preset: "custom", start: parsed.start, end: parsed.end };
      }
      return { preset: "custom" };
    }

    if (ANALYTICS_RANGE_OPTIONS.some((option) => option.value === parsed.preset)) {
      return { preset: parsed.preset };
    }
  } catch {
    return null;
  }

  return null;
}
