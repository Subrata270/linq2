import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_ANALYTICS_FILTER,
  parseStoredAnalyticsFilter,
  resolveFilterToDateRange,
  type AnalyticsFilterState,
} from "@/lib/admin-analytics-date-range";

const STORAGE_PREFIX = "admin-analytics-filter:";

function readFilter(storageKey: string): AnalyticsFilterState {
  if (typeof window === "undefined") return DEFAULT_ANALYTICS_FILTER;
  return parseStoredAnalyticsFilter(sessionStorage.getItem(STORAGE_PREFIX + storageKey)) ?? DEFAULT_ANALYTICS_FILTER;
}

function writeFilter(storageKey: string, filter: AnalyticsFilterState) {
  sessionStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(filter));
}

export function usePersistedAnalyticsFilter(storageKey: string) {
  const [filter, setFilterState] = useState<AnalyticsFilterState>(() => readFilter(storageKey));

  const setFilter = useCallback(
    (next: AnalyticsFilterState) => {
      setFilterState(next);
      writeFilter(storageKey, next);
    },
    [storageKey],
  );

  const dateRange = useMemo(() => resolveFilterToDateRange(filter), [filter]);

  return { filter, setFilter, dateRange };
}
