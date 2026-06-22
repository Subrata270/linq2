import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  ANALYTICS_RANGE_OPTIONS,
  type AnalyticsFilterState,
  type AnalyticsRangePreset,
} from "@/lib/admin-analytics-date-range";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function toDateKey(date: Date | undefined): string | undefined {
  return date ? format(date, "yyyy-MM-dd") : undefined;
}

type AdminAnalyticsRangeFilterProps = {
  value: AnalyticsFilterState;
  onChange: (next: AnalyticsFilterState) => void;
  className?: string;
};

export function AdminAnalyticsRangeFilter({
  value,
  onChange,
  className,
}: AdminAnalyticsRangeFilterProps) {
  const [customStart, setCustomStart] = useState<Date | undefined>(
    value.start ? parseISO(value.start) : undefined,
  );
  const [customEnd, setCustomEnd] = useState<Date | undefined>(
    value.end ? parseISO(value.end) : undefined,
  );

  useEffect(() => {
    if (value.preset === "custom") {
      setCustomStart(value.start ? parseISO(value.start) : undefined);
      setCustomEnd(value.end ? parseISO(value.end) : undefined);
    }
  }, [value.preset, value.start, value.end]);

  const handlePresetChange = (preset: string) => {
    const nextPreset = preset as AnalyticsRangePreset;
    if (nextPreset === "custom") {
      onChange({ preset: "custom", start: value.start, end: value.end });
      return;
    }
    onChange({ preset: nextPreset });
  };

  const handleApplyCustomRange = () => {
    const start = toDateKey(customStart);
    const end = toDateKey(customEnd);
    if (!start || !end || start > end) return;
    onChange({ preset: "custom", start, end });
  };

  const canApplyCustom = Boolean(
    customStart && customEnd && toDateKey(customStart)! <= toDateKey(customEnd)!,
  );

  return (
    <div className={cn("flex shrink-0 flex-col items-end gap-2", className)}>
      <Select value={value.preset} onValueChange={handlePresetChange}>
        <SelectTrigger className="h-8 w-[9.5rem] rounded-lg text-xs sm:w-40 sm:text-sm">
          <SelectValue placeholder="Date range" />
        </SelectTrigger>
        <SelectContent>
          {ANALYTICS_RANGE_OPTIONS.map(({ value: optionValue, label }) => (
            <SelectItem key={optionValue} value={optionValue}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value.preset === "custom" && (
        <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border border-border bg-muted/30 p-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <DatePickerField label="Start" date={customStart} onSelect={setCustomStart} />
            <DatePickerField label="End" date={customEnd} onSelect={setCustomEnd} />
          </div>
          <Button size="sm" className="rounded-lg" onClick={handleApplyCustomRange} disabled={!canApplyCustom}>
            Apply
          </Button>
        </div>
      )}
    </div>
  );
}

function DatePickerField({
  label,
  date,
  onSelect,
}: {
  label: string;
  date: Date | undefined;
  onSelect: (date: Date | undefined) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "h-8 justify-start rounded-lg px-2 text-xs font-normal",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-1.5 h-3.5 w-3.5" />
            {date ? format(date, "MMM d, yyyy") : "Pick date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar mode="single" selected={date} onSelect={onSelect} initialFocus />
        </PopoverContent>
      </Popover>
    </div>
  );
}
