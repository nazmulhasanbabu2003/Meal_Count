'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getMonthSlug } from '@/lib/month-slug';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  CreditCard,
  BarChart3,
  Calendar,
  Home,
  UsersRound,
  History,
  Settings,
  Users,
} from 'lucide-react';
import { useMonthStore } from '@/stores/month.store';
import { useAuthStore } from '@/stores/auth.store';

const monthDockItems = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'meals', label: 'Meals', icon: UtensilsCrossed },
  { path: 'expenses', label: 'Expenses', icon: Receipt },
  { path: 'payments', label: 'Payments', icon: CreditCard },
  { path: 'month-members', label: 'Members', icon: UsersRound },
  { path: 'rent', label: 'Rent', icon: Home },
  { path: 'reports', label: 'Reports', icon: BarChart3 },
  { path: 'activity', label: 'Activity', icon: History },
];

const globalDockItems = [
  { path: 'months', label: 'Months', icon: Calendar },
  { path: 'members', label: 'Members', icon: Users },
  { path: 'settings', label: 'Settings', icon: Settings },
];

export function MobileDock() {
  const pathname = usePathname();
  const { activeMonth } = useMonthStore();
  const { user } = useAuthStore();
  const messName = user?.messName;

  const slug = activeMonth ? getMonthSlug(activeMonth.month, activeMonth.year) : null;

  const dockItems = activeMonth && slug
    ? monthDockItems.map((item) => ({ href: `/${messName}/${slug}/${item.path}`, label: item.label, icon: item.icon }))
    : globalDockItems.map((item) => ({ href: `/${messName}/${item.path}`, label: item.label, icon: item.icon }));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 lg:hidden">
      <div className={cn(
        'flex items-center px-1 py-1',
        activeMonth && slug ? 'overflow-x-auto scrollbar-none' : 'justify-around',
      )}>
        {dockItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex min-w-[4rem] flex-col items-center gap-0.5 rounded-lg py-1.5 px-2 text-[10px] font-medium transition-colors shrink-0',
                !activeMonth && 'flex-1',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground',
              )}
            >
              <item.icon className={cn('h-5 w-5', isActive && 'stroke-[2.5]')} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
