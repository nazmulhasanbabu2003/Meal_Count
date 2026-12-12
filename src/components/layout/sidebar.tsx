"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getMonthSlug } from "@/lib/month-slug";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  BarChart3,
  Users,
  UsersRound,
  Home,
  Settings,
  ChefHat,
  Calendar,
  History,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useMonthStore } from "@/stores/month.store";
import { useAuthStore } from "@/stores/auth.store";
import { MONTH_NAMES } from "@/lib/constants";

const monthNavItems = [
  { path: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "meals", label: "Meals", icon: UtensilsCrossed },
  { path: "month-members", label: "Month Members", icon: UsersRound },
  { path: "expenses", label: "Expenses", icon: Receipt },
  { path: "payments", label: "Payments", icon: CreditCard },
  { path: "rent", label: "Rent", icon: Home },
  { path: "reports", label: "Reports", icon: BarChart3 },
  { path: "activity", label: "Activity", icon: History },
];

const globalNavItems = [
  { path: "months", label: "Months", icon: Calendar },
  { path: "members", label: "Members", icon: Users },
  { path: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { activeMonth } = useMonthStore();
  const { user } = useAuthStore();
  const messName = user?.messName;

  // Derive the brand label from the mess name: hyphenated words become PascalCase
  // (e.g. "green" -> "Green", "green-house" -> "GreenHouse").
  const brandName = messName
    ? messName
        .split("-")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join("")
    : "MessManager";

  const slug = activeMonth ? getMonthSlug(activeMonth.month, activeMonth.year) : null;

  return (
    <aside className={cn("flex h-full flex-col border-r bg-card", className)}>
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-6">
        <ChefHat className="h-7 w-7 text-primary" />
        <span className="text-lg font-bold">{brandName}</span>
      </div>

      <Separator />

      {/* Active Month Label */}
      {activeMonth && (
        <div className="px-4 py-3">
          <p className="text-xs font-medium text-muted-foreground">Active Month</p>
          <p className="text-sm font-semibold">{MONTH_NAMES[activeMonth.month - 1]} {activeMonth.year}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {activeMonth && slug
          ? monthNavItems.map((item) => {
              const href = `/${messName}/${slug}/${item.path}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={item.path}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })
          : globalNavItems.map((item) => {
              const href = `/${messName}/${item.path}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={item.path}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
      </nav>
    </aside>
  );
}
