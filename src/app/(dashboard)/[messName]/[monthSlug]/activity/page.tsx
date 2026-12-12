"use client";

import { useMonthStore } from "@/stores/month.store";
import { useActivities } from "@/hooks/use-activities";
import { PageLoader } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Plus, Pencil, Trash2, Activity } from "lucide-react";
import type { ActivityLog } from "@/types";

const ACTION_CONFIG: Record<
  string,
  { icon: typeof Plus; color: string; badgeClass: string }
> = {
  add: {
    icon: Plus,
    color: "text-green-600 dark:text-green-400",
    badgeClass:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  },
  update: {
    icon: Pencil,
    color: "text-blue-600 dark:text-blue-400",
    badgeClass:
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  },
  delete: {
    icon: Trash2,
    color: "text-red-600 dark:text-red-400",
    badgeClass: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  },
};

export default function ActivityPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return <ActivityContent monthId={activeMonth.id} />;
}

function ActivityContent({ monthId }: { monthId: string }) {
  const { data, isLoading, isError, refetch } = useActivities(monthId, {
    limit: 100,
  });

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data || data.logs.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Activity History</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <Activity className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No activity recorded yet
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Group logs by date
  const grouped = groupByDate(data.logs);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Activity History</h1>
        <p className="text-sm text-muted-foreground">
          {data.total} total actions
        </p>
      </div>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />

        <div className="space-y-8">
          {Object.entries(grouped).map(([dateStr, logs]) => (
            <div key={dateStr}>
              {/* Date header */}
              <div className="relative mb-4 flex items-center gap-3">
                <div className="z-10 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  {format(new Date(dateStr), "dd")}
                </div>
                <span className="text-sm font-semibold">
                  {format(new Date(dateStr), "EEEE, MMMM dd, yyyy")}
                </span>
              </div>

              {/* Logs for this date */}
              <div className="ml-5 space-y-3 border-l border-transparent pl-[22px]">
                {logs.map((log) => {
                  const config =
                    ACTION_CONFIG[log.action] || ACTION_CONFIG.update;
                  const Icon = config.icon;
                  return (
                    <div
                      key={log.id}
                      className="relative flex items-start gap-3"
                    >
                      {/* Dot on timeline */}
                      <div
                        className={`absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-background ${
                          log.action === "add"
                            ? "bg-green-500"
                            : log.action === "delete"
                              ? "bg-red-500"
                              : "bg-blue-500"
                        }`}
                      />

                      <Card className="flex-1">
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <Icon
                                className={`mt-0.5 h-4 w-4 shrink-0 ${config.color}`}
                              />
                              <div>
                                <p className="text-sm">{log.description}</p>
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                  <span className="text-xs text-muted-foreground">
                                    by {log.user_name}
                                    {(log.user_phone || log.user_email) && (
                                      <span className="text-muted-foreground/70">
                                        {' '}({log.user_phone || log.user_email})
                                      </span>
                                    )}
                                  </span>
                                  <Badge
                                    variant="secondary"
                                    className={`text-[10px] px-1.5 py-0 ${config.badgeClass}`}
                                  >
                                    {log.action}
                                  </Badge>
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] px-1.5 py-0"
                                  >
                                    {log.entity}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] text-muted-foreground">
                              {format(new Date(log.created_at), "hh:mm a")}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function groupByDate(logs: ActivityLog[]): Record<string, ActivityLog[]> {
  const groups: Record<string, ActivityLog[]> = {};
  for (const log of logs) {
    const dateStr = format(new Date(log.created_at), "yyyy-MM-dd");
    if (!groups[dateStr]) groups[dateStr] = [];
    groups[dateStr].push(log);
  }
  return groups;
}
