import {
  AlertCircle,
  Ban,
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
import { useAdminAnalytics } from "@/hooks/use-admin-analytics";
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

const peakHoursConfig = {
  count: { label: "Rides", color: "var(--chart-5)" },
} satisfies ChartConfig;

const metricCards = [
  { key: "totalUsers", label: "Total Users", icon: Users },
  { key: "activeUsers", label: "Active Users", icon: UserCheck },
  { key: "totalRides", label: "Total Rides", icon: Car },
  { key: "activeRides", label: "Active Rides", icon: TrendingUp },
  { key: "completedRides", label: "Completed Rides", icon: CheckCircle2 },
  { key: "cancelledRides", label: "Cancelled Rides", icon: Ban },
  { key: "rideCompletionRate", label: "Ride Completion Rate", icon: Percent, suffix: "%" },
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

function ChartCardSkeleton() {
  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-56" />
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full rounded-xl" />
      </CardContent>
    </Card>
  );
}

export function AdminAnalyticsDashboard() {
  const { data, isLoading, isError, error, refetch } = useAdminAnalytics();

  if (isError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Platform metrics and usage trends.
          </p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load analytics</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Platform metrics and usage trends from profiles and ride posts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? metricCards.map((card) => <MetricCardSkeleton key={card.key} />)
          : metricCards.map(({ key, label, icon: Icon, suffix }) => (
              <Card key={key} className="rounded-3xl border-border shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription>{label}</CardDescription>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tabular-nums">
                    {data?.metrics[key]}
                    {suffix ?? ""}
                  </p>
                </CardContent>
              </Card>
            ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {isLoading ? (
          <>
            <ChartCardSkeleton />
            <ChartCardSkeleton />
            <ChartCardSkeleton />
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </>
        ) : (
          <>
            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Daily Registrations</CardTitle>
                <CardDescription>New user sign-ups over the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={dailyRegistrationsConfig} className="aspect-video w-full">
                  <BarChart data={data?.dailyRegistrations ?? []} margin={{ left: 0, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      interval="preserveStartEnd"
                    />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">User Growth Trend</CardTitle>
                <CardDescription>Cumulative user count over the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={userGrowthConfig} className="aspect-video w-full">
                  <LineChart data={data?.userGrowthTrend ?? []} margin={{ left: 0, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      interval="preserveStartEnd"
                    />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="total"
                      stroke="var(--color-total)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Ride Statistics</CardTitle>
                <CardDescription>Active vs completed vs cancelled rides</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={rideStatsConfig} className="mx-auto aspect-square max-h-[320px]">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="status" />} />
                    <Pie
                      data={data?.rideStatistics ?? []}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                    >
                      {(data?.rideStatistics ?? []).map((entry) => (
                        <Cell key={entry.status} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartLegend content={<ChartLegendContent nameKey="status" />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Most Active Routes</CardTitle>
                <CardDescription>Top pickup → drop combinations by ride count</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={routesConfig} className="aspect-video w-full">
                  <BarChart
                    data={data?.topRoutes ?? []}
                    layout="vertical"
                    margin={{ left: 8, right: 16 }}
                  >
                    <CartesianGrid horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                    <YAxis
                      type="category"
                      dataKey="route"
                      tickLine={false}
                      axisLine={false}
                      width={120}
                      tickFormatter={(value: string) =>
                        value.length > 18 ? `${value.slice(0, 18)}…` : value
                      }
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border shadow-sm lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Peak Usage Hours</CardTitle>
                <CardDescription>Ride posts created by hour of day</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={peakHoursConfig} className="aspect-[2/1] w-full">
                  <BarChart data={data?.peakUsageHours ?? []} margin={{ left: 0, right: 8 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="hour"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      interval={2}
                    />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
