"use client";

import { useMonthStore } from "@/stores/month.store";
import { useAuthStore } from "@/stores/auth.store";
import { useDashboardStats, useMonthlyReport } from "@/hooks/use-reports";
import { useActivities } from "@/hooks/use-activities";
import { useToggleMonthClosed } from "@/hooks/use-months";
import { StatCard } from "@/components/shared/stat-card";
import { PageLoader } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Receipt,
  UtensilsCrossed,
  Users,
  CreditCard,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  Lock,
  Unlock,
  Loader2,
  Wallet,
} from "lucide-react";
import { format } from "date-fns";
import { getMonthSlug } from "@/lib/month-slug";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { MONTH_NAMES, CATEGORY_COLORS } from "@/lib/constants";
import { useChartColors } from "@/hooks/use-chart-colors";

// Custom tooltip that uses CSS variables for proper dark/light mode
function ChartTooltip({
  active,
  payload,
  label,
  currency = true,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  currency?: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
      <p className="mb-1 text-xs font-medium text-foreground">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-semibold text-foreground">
            {currency
              ? `${Number(entry.value).toLocaleString()}৳`
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

// Renders solid axis lines on top of everything (after grid)
export default function DashboardPage() {
  const { activeMonth } = useMonthStore();
  const { user } = useAuthStore();

  if (!activeMonth) return <PageLoader />;

  const monthLabel = `${MONTH_NAMES[activeMonth.month - 1]} ${activeMonth.year}`;
  const slug = `${user?.messName}/${getMonthSlug(activeMonth.month, activeMonth.year)}`;

  return (
    <DashboardContent
      monthId={activeMonth.id}
      month={activeMonth.month}
      year={activeMonth.year}
      monthLabel={monthLabel}
      slug={slug}
      isAdmin={activeMonth.isAdmin === true}
      isClosed={activeMonth.is_closed === true}
    />
  );
}

function DashboardContent({
  monthId,
  month,
  year,
  monthLabel,
  slug,
  isAdmin,
  isClosed,
}: {
  monthId: string;
  month: number;
  year: number;
  monthLabel: string;
  slug: string;
  isAdmin: boolean;
  isClosed: boolean;
}) {
  const {
    data: stats,
    isLoading,
    isError,
    refetch,
  } = useDashboardStats(monthId);
  const { data: report } = useMonthlyReport(monthId, month, year);
  const chartColors = useChartColors();
  const { data: activityData } = useActivities(monthId, { limit: 8 });
  const toggleClosed = useToggleMonthClosed();

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!stats) return null;

  const totalRent =
    report?.members.reduce((sum, m) => sum + Number(m.rent), 0) ?? 0;
  const overallExpense = stats.totalExpenses + totalRent;
  const overallCash = stats.totalPayments - overallExpense;

  // Prepare chart data from report
  const memberChartData =
    report?.members.map((m) => ({
      name: m.name.split(" ")[0],
      totalBill: m.totalBill,
      totalPaid: m.totalPaid,
      balance: m.balance,
      meals: m.totalMeals,
    })) || [];

  const categoryData = report
    ? [
        { name: "Bazaar", value: report.summary.totalBazaar },
        { name: "Utility", value: report.summary.totalUtility },
        { name: "Gas", value: report.summary.totalGas },
        { name: "Cooking", value: report.summary.totalCooking },
        { name: "Wifi", value: report.summary.totalWifi },
        { name: "Current", value: report.summary.totalCurrent },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{monthLabel}</h1>
            {isClosed && (
              <Badge variant="destructive" className="text-xs">
                <Lock className="mr-1 h-3 w-3" />
                Closed
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Monthly Overview</p>
        </div>
        {isAdmin && (
          <Button
            variant={isClosed ? "default" : "outline"}
            size="sm"
            onClick={() => toggleClosed.mutate(monthId)}
            disabled={toggleClosed.isPending}
          >
            {toggleClosed.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : isClosed ? (
              <Unlock className="mr-2 h-4 w-4" />
            ) : (
              <Lock className="mr-2 h-4 w-4" />
            )}
            {isClosed ? "Reopen Month" : "Close Month"}
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Expenses"
          value={stats.totalExpenses + totalRent}
          suffix="৳"
          icon={Receipt}
          description={
            <div className="flex flex-wrap gap-x-2 gap-y-0.5">
              <span>
                Bazaar:{" "}
                {(
                  report?.summary.totalBazaar ?? stats.totalBazaar
                ).toLocaleString()}
                ৳
              </span>
              <span>
                Utility: {(report?.summary.totalUtility ?? 0).toLocaleString()}৳
              </span>
              <span>
                Gas: {(report?.summary.totalGas ?? 0).toLocaleString()}৳
              </span>
              <span>
                Cooking: {(report?.summary.totalCooking ?? 0).toLocaleString()}৳
              </span>
              <span>
                Wifi: {(report?.summary.totalWifi ?? 0).toLocaleString()}৳
              </span>
              <span>
                Current: {(report?.summary.totalCurrent ?? 0).toLocaleString()}৳
              </span>
              <span>Rent: {totalRent.toLocaleString()}৳</span>
            </div>
          }
        />
        <StatCard
          title="Meal Rate"
          value={Number(report?.summary.costPerMeal ?? 0)}
          suffix="৳"
          decimalPlaces={2}
          icon={UtensilsCrossed}
          description={`${report?.summary.totalGroupMeals ?? 0} total meals`}
        />
        <StatCard
          title="Overall Meals"
          value={
            (stats.overallMeals?.breakfasts || 0) +
            (stats.overallMeals?.lunches || 0) +
            (stats.overallMeals?.dinners || 0)
          }
          decimalPlaces={2}
          icon={UtensilsCrossed}
          description={`B:${stats.overallMeals?.breakfasts || 0} L:${stats.overallMeals?.lunches || 0} D:${stats.overallMeals?.dinners || 0}`}
        />
        <StatCard
          title="Members"
          value={stats.members.active}
          icon={Users}
          description={`${stats.members.total} total`}
        />
        <StatCard
          title="Payments"
          value={stats.totalPayments}
          suffix="৳"
          icon={CreditCard}
        />
        <StatCard
          title="Overall Cash"
          value={overallCash}
          suffix="৳"
          icon={Wallet}
          className={
            overallCash < 0
              ? "border-red-500/50 bg-red-500/10"
              : "border-green-500/50 bg-green-500/10"
          }
          description={`${stats.totalPayments.toLocaleString()}৳ paid − ${overallExpense.toLocaleString()}৳ expense`}
        />
      </div>

      {/* Charts section */}
      {report && memberChartData.length > 0 && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Bill vs Paid comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Bill & Deposit Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={memberChartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border)"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                      padding={{ left: 0, right: 0 }}
                    />
                    <YAxis
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "currentColor", opacity: 0.05 }}
                    />
                    <Legend
                      wrapperStyle={{ color: "var(--color-foreground)" }}
                    />
                    <Bar
                      dataKey="totalBill"
                      name="Total Bill"
                      fill={chartColors.bill}
                      fillOpacity={0.1}
                      stroke={chartColors.bill}
                      strokeOpacity={0.5}
                      strokeWidth={1.5}
                      radius={[4, 4, 0, 0]}
                      activeBar={{
                        fillOpacity: 0.25,
                        strokeOpacity: 0.7,
                        strokeWidth: 1.5,
                      }}
                    />
                    <Bar
                      dataKey="totalPaid"
                      name="Total Paid"
                      fill={chartColors.paid}
                      fillOpacity={0.1}
                      stroke={chartColors.paid}
                      strokeOpacity={0.5}
                      strokeWidth={1.5}
                      radius={[4, 4, 0, 0]}
                      activeBar={{
                        fillOpacity: 0.25,
                        strokeOpacity: 0.7,
                        strokeWidth: 1.5,
                      }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            {/* Meals per member */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Meals per Member</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={memberChartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border)"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                      padding={{ left: 0, right: 0 }}
                    />
                    <YAxis
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip currency={false} />}
                      cursor={{ fill: "currentColor", opacity: 0.05 }}
                    />
                    <Bar
                      dataKey="meals"
                      name="Total Meals"
                      fillOpacity={0.1}
                      strokeOpacity={0.5}
                      strokeWidth={1.5}
                      radius={[4, 4, 0, 0]}
                      activeBar={{
                        fillOpacity: 0.25,
                        strokeOpacity: 0.7,
                        strokeWidth: 1.5,
                      }}
                    >
                      {memberChartData.map((_, index) => {
                        const color =
                          chartColors.members[
                            index % chartColors.members.length
                          ];
                        return <Cell key={index} fill={color} stroke={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Balance chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Member Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={memberChartData}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--color-border)"
                    />
                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                      padding={{ left: 0, right: 0 }}
                    />
                    <YAxis
                      tick={{
                        fontSize: 12,
                        fill: "var(--color-muted-foreground)",
                      }}
                      axisLine={{ stroke: "var(--chart-axis)" }}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "currentColor", opacity: 0.05 }}
                    />
                    <Bar
                      dataKey="balance"
                      name="Balance"
                      fillOpacity={0.1}
                      strokeOpacity={0.5}
                      strokeWidth={1.5}
                      radius={[4, 4, 0, 0]}
                      activeBar={{
                        fillOpacity: 0.25,
                        strokeOpacity: 0.7,
                        strokeWidth: 1.5,
                      }}
                    >
                      {memberChartData.map((entry, index) => {
                        const color =
                          entry.balance >= 0
                            ? chartColors.positive
                            : chartColors.negative;
                        return <Cell key={index} fill={color} stroke={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Expense category pie chart */}
            {categoryData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Expense Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, percent, x, y, textAnchor }) => (
                          <text
                            x={x}
                            y={y}
                            textAnchor={textAnchor}
                            fill="var(--color-foreground)"
                            fontSize={12}
                          >
                            {`${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                          </text>
                        )}
                      >
                        {categoryData.map((_, index) => {
                          const color =
                            chartColors.pie[index % chartColors.pie.length];
                          return (
                            <Cell
                              key={index}
                              fill={color}
                              fillOpacity={0.1}
                              stroke={color}
                              strokeOpacity={0.5}
                              strokeWidth={1.5}
                            />
                          );
                        })}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                      <Legend
                        wrapperStyle={{ color: "var(--color-foreground)" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Expenses</CardTitle>
          <Link href={`/${slug}/expenses`}>
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {stats.recentExpenses.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No expenses yet this month
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pb-4 pl-6">Date</TableHead>
                  <TableHead className="pb-4">Category</TableHead>
                  <TableHead className="pb-4">Description</TableHead>
                  <TableHead className="pb-4">Added By</TableHead>
                  <TableHead className="text-right pb-4 pr-6">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="pl-6">
                      {format(new Date(expense.date), "MMM dd")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={CATEGORY_COLORS[expense.category]}
                        variant="secondary"
                      >
                        {expense.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] whitespace-normal break-words">
                      {expense.description || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          {expense.added_by_name}
                          <Badge
                            variant={
                              expense.added_by_role === "admin"
                                ? "default"
                                : "secondary"
                            }
                            className="text-[10px] px-1.5 py-0"
                          >
                            {expense.added_by_role === "admin"
                              ? "Admin"
                              : "Member"}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {expense.added_by_phone ||
                            expense.added_by_email ||
                            ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold pr-6">
                      {expense.amount}৳
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Activity</CardTitle>
          <Link href={`/${slug}/activity`}>
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {!activityData || activityData.logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No activity yet
            </p>
          ) : (
            <div className="divide-y divide-border">
              {activityData.logs.map((log) => {
                const Icon =
                  log.action === "add"
                    ? Plus
                    : log.action === "delete"
                      ? Trash2
                      : Pencil;
                const iconColor =
                  log.action === "add"
                    ? "text-green-600 dark:text-green-400"
                    : log.action === "delete"
                      ? "text-red-600 dark:text-red-400"
                      : "text-blue-600 dark:text-blue-400";
                const badgeClass =
                  log.action === "add"
                    ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                    : log.action === "delete"
                      ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";

                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 px-6 py-3"
                  >
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted ${iconColor}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{log.description}</p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {log.user_name}
                        </span>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] px-1.5 py-0 ${badgeClass}`}
                        >
                          {log.entity}
                        </Badge>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {format(new Date(log.created_at), "MMM dd, hh:mm a")}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
