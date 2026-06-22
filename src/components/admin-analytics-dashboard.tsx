import {
  AlertCircle,
  Ban,
  CalendarDays,
  Car,
  CheckCircle2,
  Percent,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { AdminAnalyticsRangeFilter } from "@/components/admin-analytics-range-filter";
import {
  useActiveRoutes,
  useAdminKpiMetrics,
  useDailyRegistrations,
  usePeakHours,
  useRideStatistics,
  useTopLocations,
  useUserGrowth,
} from "@/hooks/use-admin-analytics";
import { usePersistedAnalyticsFilter } from "@/hooks/use-persisted-analytics-filter";
import { formatAnalyticsRangeLabel } from "@/lib/admin-analytics-date-range";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";

const dailyRegistrationsConfig = {
  count: { label: "Registrations", color: "var(--chart-1)" },
} satisfies ChartConfig;

const userGrowthConfig = {
  total: { label: "Total Users", color: "var(--chart-2)" },
} satisfies ChartConfig;

const rideStatsConfig = {
  active: { label: "Active", color: "var(--chart-1)" },
  completed: { label: "Completed", color: "var(--chart-2)" },
  cancelled: { label: "Cancelled", color: "var(--chart-3)" },
} satisfies ChartConfig;

const routesConfig = {
  count: { label: "Rides", color: "var(--chart-4)" },
} satisfies ChartConfig;

const locationsConfig = {
  count: { label: "Rides", color: "var(--chart-1)" },
} satisfies ChartConfig;

const peakHoursConfig = {
  count: { label: "Rides", color: "var(--chart-5)" },
} satisfies ChartConfig;

const kpiCards = [
  { key: "totalUsers", label: "Total Users", icon: Users },
  { key: "activeUsers", label: "Active Users", icon: UserCheck },
  { key: "totalRides", label: "Total Rides", icon: Car },
  { key: "activeRides", label: "Active Rides", icon: TrendingUp },
  { key: "completedRides", label: "Completed Rides", icon: CheckCircle2 },
  { key: "cancelledRides", label: "Cancelled Rides", icon: Ban },
  { key: "rideCompletionRate", label: "Ride Completion Rate", icon: Percent, suffix: "%" },
  { key: "averageRidesPerUser", label: "Average Rides Per User", icon: Car },
  { key: "monthlyActiveUsers", label: "Monthly Active Users", icon: CalendarDays },
] as const;

function MetricCardSkeleton() {
  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="pb-2">
        <Skeleton className="h-4 w-24" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16" />
      </CardContent>
    </Card>
  );
}

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-border px-4 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

function ChartErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-destructive/30 bg-destructive/5 px-4 text-center">
      <p className="text-sm text-destructive">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}

function hasSeriesData<T extends { count?: number; total?: number }>(items: T[]): boolean {
  return items.some((item) => (item.count ?? item.total ?? 0) > 0);
}

function KpiMetricsSection() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("metrics");
  const rangeLabel = formatAnalyticsRangeLabel(dateRange);
  const { data, isLoading, isFetching, isError, error, refetch } = useAdminKpiMetrics(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <div className="space-y-4">
      <Card className="rounded-3xl border-border shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">Key Metrics</CardTitle>
            <CardDescription>
              KPI cards for {rangeLabel.toLowerCase()}
              {isFetching && !isLoading && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Updating…
                </span>
              )}
            </CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </CardHeader>
      </Card>

      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load metrics</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {showLoading
          ? kpiCards.map((card) => <MetricCardSkeleton key={card.key} />)
          : !isError &&
            kpiCards.map(({ key, label, icon: Icon, suffix }) => (
              <Card key={key} className="rounded-3xl border-border shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>{label}</CardDescription>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tabular-nums">
                    {data?.[key]}
                    {suffix ?? ""}
                  </p>
                  {key === "monthlyActiveUsers" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Users active in selected range
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
      </div>
    </div>
  );
}

function DailyRegistrationsChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("daily-registrations");
  const rangeLabel = formatAnalyticsRangeLabel(dateRange);
  const { data, isLoading, isFetching, isError, error, refetch } = useDailyRegistrations(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">Daily Registrations</CardTitle>
            <CardDescription>New user sign-ups for {rangeLabel.toLowerCase()}</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="aspect-video w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : hasSeriesData(data ?? []) ? (
          <ChartContainer config={dailyRegistrationsConfig} className="aspect-video w-full">
            <BarChart data={data ?? []} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No registrations in the selected date range." />
        )}
      </CardContent>
    </Card>
  );
}

function UserGrowthChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("user-growth");
  const rangeLabel = formatAnalyticsRangeLabel(dateRange);
  const { data, isLoading, isFetching, isError, error, refetch } = useUserGrowth(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">User Growth Trend</CardTitle>
            <CardDescription>Cumulative user count for {rangeLabel.toLowerCase()}</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="aspect-video w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : hasSeriesData(data ?? []) ? (
          <ChartContainer config={userGrowthConfig} className="aspect-video w-full">
            <LineChart data={data ?? []} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="total" stroke="var(--color-total)" strokeWidth={2} dot={false} />
            </LineChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No user growth data in the selected date range." />
        )}
      </CardContent>
    </Card>
  );
}

function RideStatisticsChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("ride-statistics");
  const { data, isLoading, isFetching, isError, error, refetch } = useRideStatistics(dateRange);
  const showLoading = isLoading || isFetching;
  const totalRideStats = (data ?? []).reduce((sum, item) => sum + item.count, 0);

  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">Ride Statistics</CardTitle>
            <CardDescription>Active vs completed vs cancelled rides</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="mx-auto aspect-square max-h-[320px] w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : totalRideStats > 0 ? (
          <ChartContainer config={rideStatsConfig} className="mx-auto aspect-square max-h-[320px]">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="status" />} />
              <Pie data={data ?? []} dataKey="count" nameKey="status" innerRadius={60} outerRadius={100} paddingAngle={4}>
                {(data ?? []).map((entry) => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Pie>
              <ChartLegend content={<ChartLegendContent nameKey="status" />} />
            </PieChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No rides in the selected date range." />
        )}
      </CardContent>
    </Card>
  );
}

function ActiveRoutesChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("active-routes");
  const { data, isLoading, isFetching, isError, error, refetch } = useActiveRoutes(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">Most Active Routes</CardTitle>
            <CardDescription>Top pickup → drop combinations by ride count</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="aspect-video w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : (data ?? []).length > 0 ? (
          <ChartContainer config={routesConfig} className="aspect-video w-full">
            <BarChart data={data ?? []} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="route"
                tickLine={false}
                axisLine={false}
                width={120}
                tickFormatter={(value: string) => (value.length > 18 ? `${value.slice(0, 18)}…` : value)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No route data in the selected date range." />
        )}
      </CardContent>
    </Card>
  );
}

function TopLocationsChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("top-locations");
  const { data, isLoading, isFetching, isError, error, refetch } = useTopLocations(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <Card className="rounded-3xl border-border shadow-sm lg:col-span-2">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">Top Ride Locations</CardTitle>
            <CardDescription>Ride distribution by pickup area</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="aspect-video w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : (data ?? []).length > 0 ? (
          <ChartContainer config={locationsConfig} className="aspect-video w-full">
            <BarChart data={data ?? []} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} />
              <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="location"
                tickLine={false}
                axisLine={false}
                width={120}
                tickFormatter={(value: string) => (value.length > 18 ? `${value.slice(0, 18)}…` : value)}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No ride location data available for the selected period." />
        )}
      </CardContent>
    </Card>
  );
}

function PeakHoursChart() {
  const { filter, setFilter, dateRange } = usePersistedAnalyticsFilter("peak-hours");
  const { data, isLoading, isFetching, isError, error, refetch } = usePeakHours(dateRange);
  const showLoading = isLoading || isFetching;

  return (
    <Card className="rounded-3xl border-border shadow-sm lg:col-span-2">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="text-lg">Peak Usage Hours</CardTitle>
            <CardDescription>Ride posts created by hour of day</CardDescription>
          </div>
          <AdminAnalyticsRangeFilter value={filter} onChange={setFilter} />
        </div>
      </CardHeader>
      <CardContent>
        {showLoading ? (
          <Skeleton className="aspect-[2/1] w-full rounded-xl" />
        ) : isError ? (
          <ChartErrorState
            message={error instanceof Error ? error.message : "Failed to load chart data."}
            onRetry={() => refetch()}
          />
        ) : hasSeriesData(data ?? []) ? (
          <ChartContainer config={peakHoursConfig} className="aspect-[2/1] w-full">
            <BarChart data={data ?? []} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="hour" tickLine={false} axisLine={false} tickMargin={8} interval={2} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <ChartEmptyState message="No ride activity in the selected date range." />
        )}
      </CardContent>
    </Card>
  );
}

export function AdminAnalyticsDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform metrics and usage trends from profiles and ride posts. Each chart has its own date
          filter.
        </p>
      </div>

      <KpiMetricsSection />

      <div className="grid gap-4 lg:grid-cols-2">
        <DailyRegistrationsChart />
        <UserGrowthChart />
        <RideStatisticsChart />
        <ActiveRoutesChart />
        <TopLocationsChart />
        <PeakHoursChart />
      </div>
    </div>
  );
}
