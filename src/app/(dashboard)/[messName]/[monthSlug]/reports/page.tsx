"use client";

import { useMemo } from "react";
import { useMonthStore } from "@/stores/month.store";
import { useMonthlyReport } from "@/hooks/use-reports";
import { useMonthGrid } from "@/hooks/use-meals";
import { PageLoader } from "@/components/shared/loading-spinner";
import { format, getDaysInMonth } from "date-fns";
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
  Download,
  FileSpreadsheet,
  ShoppingCart,
  Split,
  Home,
  UtensilsCrossed,
  Users,
  Calculator,
} from "lucide-react";
import { MONTH_NAMES } from "@/lib/constants";
import { StatCard } from "@/components/shared/stat-card";

export default function ReportsPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return (
    <ReportsContent
      monthId={activeMonth.id}
      month={activeMonth.month}
      year={activeMonth.year}
    />
  );
}

function ReportsContent({
  monthId,
  month,
  year,
}: {
  monthId: string;
  month: number;
  year: number;
}) {
  const {
    data: report,
    isLoading,
    isError,
    refetch,
  } = useMonthlyReport(monthId, month, year);
  const { data: grid } = useMonthGrid(monthId, month, year);

  const daysInMonth = useMemo(() => {
    const count = getDaysInMonth(new Date(year, month - 1, 1));
    return Array.from({ length: count }, (_, i) => {
      const d = new Date(year, month - 1, i + 1);
      return {
        day: i + 1,
        date: format(d, "yyyy-MM-dd"),
        dayName: format(d, "EEE"),
      };
    });
  }, [month, year]);

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!report) return null;

  const { summary, members } = report;
  const totalRent = members.reduce((sum, m) => sum + Number(m.rent), 0);
  const monthLabel = `${MONTH_NAMES[month - 1]} ${year}`;

  function handleDownloadCSV() {
    const headers = [
      "Member",
      "Role",
      "Phone",
      "Breakfasts",
      "Lunches",
      "Dinners",
      "Total Meals",
      "Meal Cost",
      "Shared Cost",
      "Rent",
      "Total Bill",
      "Total Paid",
      "Balance",
    ];
    const rows = members.map((m) => [
      m.name,
      m.role,
      m.phone || m.email || "",
      m.breakfasts,
      m.lunches,
      m.dinners,
      m.totalMeals,
      m.mealCost,
      m.sharedCost,
      m.rent,
      m.totalBill,
      m.totalPaid,
      m.balance,
    ]);

    const totalExpenses =
      summary.totalBazaar +
      summary.totalUtility +
      summary.totalGas +
      summary.totalCooking +
      summary.totalWifi +
      summary.totalCurrent;
    const summaryRows = [
      [],
      ["Summary"],
      ["Total Expenses", totalExpenses],
      ["Bazaar", summary.totalBazaar],
      ["Utility", summary.totalUtility],
      ["Gas", summary.totalGas],
      ["Cooking", summary.totalCooking],
      ["Wifi", summary.totalWifi],
      ["Current", summary.totalCurrent],
      ["Cost Per Meal", summary.costPerMeal],
      ["Shared Per Member", summary.sharedCostPerMember],
      ["Total Meals", summary.totalGroupMeals],
      ["Active Members", summary.activeMembers],
    ];

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(",")),
      ...summaryRows.map((r) => r.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${monthLabel.replace(" ", "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadPDF() {
    const generatedDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const totalExpenses =
      summary.totalBazaar +
      summary.totalUtility +
      summary.totalGas +
      summary.totalCooking +
      summary.totalWifi +
      summary.totalCurrent;

    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Report - ${monthLabel}</title>
<style>
  @page { size: A4; margin: 8mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif; color: #222; font-size: 9px; line-height: 1.3; }

  .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1.5px solid #222; }
  .header h1 { font-size: 14px; font-weight: 800; }
  .header .month { font-size: 10px; color: #555; font-weight: 600; }
  .header .meta { font-size: 8px; color: #888; }

  .top-row { display: flex; gap: 6px; margin-bottom: 6px; align-items: stretch; }
  .top-row .banner { border: 1.5px solid #222; border-radius: 6px; padding: 5px 10px; display: flex; flex-direction: column; justify-content: center; min-width: 130px; }
  .top-row .banner .lbl { font-size: 7px; text-transform: uppercase; letter-spacing: 0.5px; color: #555; font-weight: 600; }
  .top-row .banner .val { font-size: 16px; font-weight: 800; }
  .top-row .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; flex: 1; }
  .card { border: 1px solid #ccc; border-radius: 6px; padding: 4px 6px; }
  .card .lbl { font-size: 7px; text-transform: uppercase; letter-spacing: 0.5px; color: #666; font-weight: 600; }
  .card .val { font-size: 12px; font-weight: 800; }
  .card .sub { color: #888; font-size: 7px; }

  .tables { display: flex; flex-direction: column; gap: 5px; }

  .tbl-wrap { border: 1px solid #ccc; border-radius: 6px; overflow: hidden; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; padding: 3px 4px; font-size: 7px; text-transform: uppercase; letter-spacing: 0.4px; color: #555; font-weight: 700; border-bottom: 1.5px solid #ccc; }
  td { padding: 2.5px 4px; border-bottom: 1px solid #eee; font-size: 8px; }
  tr:last-child td { border-bottom: none; }
  .text-right { text-align: right; }
  .text-center { text-align: center; }
  .font-semibold { font-weight: 700; }
  .positive { color: #16a34a; font-weight: 700; }
  .negative { color: #dc2626; font-weight: 700; }
  .member-name { font-weight: 600; font-size: 8px; white-space: nowrap; }
  .badge { display: inline-block; font-size: 6px; padding: 0 3px; border: 1px solid #aaa; font-weight: 600; margin-left: 2px; vertical-align: middle; }
  .meals-detail { font-size: 7px; color: #888; }

  .section-label { font-size: 8px; font-weight: 700; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px; }

  .meal-table th { padding: 4px 3px; font-size: 7px; text-transform: uppercase; color: #555; font-weight: 700; border-bottom: 1.5px solid #ccc; text-align: center; white-space: nowrap; }
  .meal-table th:first-child { text-align: left; padding-left: 6px; }
  .meal-table th:last-child { padding-right: 6px; }
  .meal-table td { padding: 3px 2px; border-bottom: 1px solid #eee; text-align: center; font-size: 8px; }
  .meal-table td:first-child { text-align: left; padding-left: 6px; font-weight: 600; font-size: 8px; }
  .meal-table td:last-child { padding-right: 6px; }
  .meal-table .total-row { border-top: 1.5px solid #ccc; }
  .meal-table .total-row td { font-weight: 700; padding: 4px 2px; }
  .meal-dot { display: inline-block; width: 11px; height: 11px; font-size: 6.5px; line-height: 11px; text-align: center; font-weight: 700; border: 1px solid #999; margin: 0 0.5px; }
  .meal-on { background: #222; color: white; }
  .meal-off { background: white; color: #ccc; }

  .footer { margin-top: 4px; padding-top: 3px; border-top: 1px solid #ccc; display: flex; justify-content: space-between; font-size: 7px; color: #888; }
  .legend { display: flex; gap: 8px; align-items: center; }
  .legend span { display: flex; align-items: center; gap: 2px; }

  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head><body>

<div class="header">
  <div><h1>Monthly Report</h1><div class="month">${monthLabel}</div></div>
  <div class="meta">Generated on ${generatedDate}</div>
</div>

<div class="top-row">
  <div class="banner">
    <div class="lbl">Total Expenses</div>
    <div class="val">${totalExpenses.toLocaleString()}৳</div>
  </div>
  <div class="cards">
    <div class="card"><div class="lbl">Bazaar</div><div class="val">${summary.totalBazaar.toLocaleString()}৳</div></div>
    <div class="card"><div class="lbl">Shared Costs</div><div class="val">${(summary.totalUtility + summary.totalGas + summary.totalCooking + summary.totalWifi + summary.totalCurrent).toLocaleString()}৳</div><div class="sub">Util ${summary.totalUtility}৳ | Gas ${summary.totalGas}৳ | Cooking ${summary.totalCooking}৳ | Wifi ${summary.totalWifi}৳ | Current ${summary.totalCurrent}৳</div></div>
    <div class="card"><div class="lbl">Cost/Meal</div><div class="val">${Number(summary.costPerMeal).toFixed(2)}৳</div><div class="sub">${summary.totalGroupMeals} meals</div></div>
    <div class="card"><div class="lbl">Shared/Member</div><div class="val">${Number(summary.sharedCostPerMember).toLocaleString()}৳</div><div class="sub">${summary.activeMembers} active</div></div>
  </div>
</div>

<div class="tables">
  <div class="left">
    <div class="section-label">Member Breakdown</div>
    <div class="tbl-wrap">
    <table>
      <thead><tr>
        <th>Member</th><th class="text-right">Meals</th><th class="text-right">Meal Cost</th><th class="text-right">Shared</th><th class="text-right">Rent</th><th class="text-right">Bill</th><th class="text-right">Paid</th><th class="text-right">Balance</th>
      </tr></thead>
      <tbody>${members
        .map(
          (m, i) => `<tr>
        <td><div><span class="member-name">${i + 1}. ${m.name}</span><span class="badge">${m.role === "admin" ? "A" : "M"}</span></div>${m.phone || m.email ? `<div class="member-contact">${m.phone || m.email}</div>` : ""}</td>
        <td class="text-right"><span class="font-semibold">${m.totalMeals}</span> <span class="meals-detail">B${m.breakfasts} L${m.lunches} D${m.dinners}</span></td>
        <td class="text-right">${m.mealCost}৳</td>
        <td class="text-right">${m.sharedCost}৳</td>
        <td class="text-right">${m.rent}৳</td>
        <td class="text-right font-semibold">${m.totalBill}৳</td>
        <td class="text-right">${m.totalPaid}৳</td>
        <td class="text-right ${m.balance >= 0 ? "positive" : "negative"}">${m.balance >= 0 ? "+" : ""}${m.balance}৳</td>
      </tr>`,
        )
        .join("")}</tbody>
    </table>
    </div>
  </div>

${
  grid && grid.members.length > 0
    ? `
  <div class="right" style="margin-top:8px">
    <div class="section-label">Meal Table</div>
    <div class="tbl-wrap">
    <table class="meal-table">
      <thead><tr>
        <th>Day</th>
        ${grid.members.map((m) => `<th>${m.name}</th>`).join("")}
        <th>Total</th>
      </tr></thead>
      <tbody>
        ${daysInMonth
          .map((d) => {
            let dayTotal = 0;
            const cells = grid.members
              .map((m) => {
                const meal = m.meals[d.date];
                const bq = meal?.breakfast
                  ? Number(meal.breakfast_qty) || 1
                  : 0;
                const lq = meal?.lunch ? Number(meal.lunch_qty) || 1 : 0;
                const dq = meal?.dinner ? Number(meal.dinner_qty) || 1 : 0;
                dayTotal += bq + lq + dq;
                return `<td><span class="meal-dot ${bq > 0 ? "meal-on" : "meal-off"}">${bq > 1 ? bq : "B"}</span><span class="meal-dot ${lq > 0 ? "meal-on" : "meal-off"}">${lq > 1 ? lq : "L"}</span><span class="meal-dot ${dq > 0 ? "meal-on" : "meal-off"}">${dq > 1 ? dq : "D"}</span></td>`;
              })
              .join("");
            return `<tr><td>${d.day}</td>${cells}<td class="font-semibold">${dayTotal || "—"}</td></tr>`;
          })
          .join("")}
        <tr class="total-row">
          <td>Total</td>
          ${grid.members
            .map((m) => {
              let t = 0;
              daysInMonth.forEach((d) => {
                const meal = m.meals[d.date];
                if (meal) {
                  if (meal.breakfast) t += Number(meal.breakfast_qty) || 1;
                  if (meal.lunch) t += Number(meal.lunch_qty) || 1;
                  if (meal.dinner) t += Number(meal.dinner_qty) || 1;
                }
              });
              return `<td>${t}</td>`;
            })
            .join("")}
          <td>${(() => {
            let g = 0;
            grid.members.forEach((m) =>
              daysInMonth.forEach((d) => {
                const meal = m.meals[d.date];
                if (meal) {
                  if (meal.breakfast) g += Number(meal.breakfast_qty) || 1;
                  if (meal.lunch) g += Number(meal.lunch_qty) || 1;
                  if (meal.dinner) g += Number(meal.dinner_qty) || 1;
                }
              }),
            );
            return g;
          })()}</td>
        </tr>
      </tbody>
    </table>
    </div>
  </div>
`
    : ""
}
</div>

<div class="footer">
  <div>Mess Management — ${monthLabel}</div>
  <div class="legend">
    <span><span class="meal-dot meal-on">B</span> Has meal</span>
    <span><span class="meal-dot meal-off">B</span> No meal</span>
    <span>B=Breakfast L=Lunch D=Dinner</span>
  </div>
</div>

</body></html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const printWindow = window.open(url, "_blank");
    if (!printWindow) return;
    printWindow.onload = () => {
      printWindow.print();
      URL.revokeObjectURL(url);
    };
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Monthly Report</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadCSV}>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            CSV
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Bazaar"
          value={summary.totalBazaar}
          suffix="৳"
          icon={ShoppingCart}
        />
        <StatCard
          title="Shared Costs"
          value={summary.totalUtility + summary.totalGas + summary.totalCooking + summary.totalWifi + summary.totalCurrent}
          suffix="৳"
          icon={Split}
          description={`Utility: ${summary.totalUtility}৳ | Gas: ${summary.totalGas}৳ | Cooking: ${summary.totalCooking}৳ | Wifi: ${summary.totalWifi}৳ | Current: ${summary.totalCurrent}৳`}
        />
        <StatCard title="House Rent" value={totalRent} suffix="৳" icon={Home} />
        <StatCard
          title="Cost Per Meal"
          value={Number(summary.costPerMeal)}
          suffix="৳"
          decimalPlaces={2}
          icon={UtensilsCrossed}
          description={`${summary.totalGroupMeals} total meals`}
        />
        <StatCard
          title="Shared Per Member"
          value={Number(summary.sharedCostPerMember)}
          suffix="৳"
          icon={Users}
          description={`${summary.activeMembers} active members`}
        />
        <StatCard
          title="Total"
          value={
            summary.totalBazaar +
            summary.totalUtility +
            summary.totalGas +
            summary.totalCooking +
            summary.totalWifi +
            summary.totalCurrent +
            totalRent
          }
          suffix="৳"
          icon={Calculator}
          className="border-primary"
        />
      </div>

      {/* Member breakdown table */}
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pb-4 pl-6">Member</TableHead>
                <TableHead className="text-center pb-4">Meals</TableHead>
                <TableHead className="text-right pb-4">Meal Cost</TableHead>
                <TableHead className="text-right pb-4">Shared</TableHead>
                <TableHead className="text-right pb-4">Rent</TableHead>
                <TableHead className="text-right pb-4">Total Bill</TableHead>
                <TableHead className="text-right pb-4">Paid</TableHead>
                <TableHead className="text-right pb-4 pr-6">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.userId}>
                  <TableCell className="pl-6">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{member.name}</span>
                        <Badge
                          variant={
                            member.role === "admin" ? "default" : "secondary"
                          }
                          className="text-[10px] px-1.5 py-0"
                        >
                          {member.role === "admin" ? "Admin" : "Member"}
                        </Badge>
                        {!member.isActive && (
                          <Badge variant="outline" className="text-xs">
                            Inactive
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {member.phone || member.email || ""}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="text-xs text-muted-foreground">
                      B:{member.breakfasts} L:{member.lunches} D:
                      {member.dinners}
                    </span>
                    <br />
                    <span className="font-medium">{member.totalMeals}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {member.mealCost}৳
                  </TableCell>
                  <TableCell className="text-right">
                    {member.sharedCost}৳
                  </TableCell>
                  <TableCell className="text-right">{member.rent}৳</TableCell>
                  <TableCell className="text-right font-semibold">
                    {member.totalBill}৳
                  </TableCell>
                  <TableCell className="text-right">
                    {member.totalPaid}৳
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <span
                      className={
                        member.balance >= 0
                          ? "font-semibold text-green-600 dark:text-green-400"
                          : "font-semibold text-red-600 dark:text-red-400"
                      }
                    >
                      {member.balance >= 0 ? "+" : ""}
                      {member.balance}৳
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Formula reference */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Calculation Formula</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>Cost Per Meal</strong> = Total Bazaar / Total Group Meals
          </p>
          <p>
            <strong>Shared Cost</strong> = (Utility + Gas + Cooking + Wifi +
            Current) / Active Members
          </p>
          <p>
            <strong>Total Bill</strong> = (User Meals x Cost Per Meal) + Shared
            Cost + Rent
          </p>
          <p>
            <strong>Balance</strong> = Total Paid - Total Bill (positive =
            overpaid)
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
