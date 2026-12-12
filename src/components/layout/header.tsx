'use client';

import { Menu, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from './theme-toggle';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Sidebar } from './sidebar';
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { useMonthStore } from '@/stores/month.store';
import { authService } from '@/services/auth.service';
import { useRouter } from 'next/navigation';

const avatarSrc = (url: string) => url.startsWith('data:') || url.startsWith('http') ? url : url;

export function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { activeMonth, setActiveMonth } = useMonthStore();
  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      logout();
      setActiveMonth(null);
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60 lg:px-6">
      {/* Mobile menu */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" />}>
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <Sidebar />
        </SheetContent>
      </Sheet>

      <div className="flex-1" />

      {/* Active Month Link */}
      {activeMonth && (
        <button
          onClick={() => { setActiveMonth(null); router.push(`/${user?.messName}/months`); }}
          className="rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-accent transition-colors"
        >
          View All Months
        </button>
      )}

      <ThemeToggle />

      {/* User Avatar Popover */}
      {user && (
        <Popover>
          <PopoverTrigger
            render={
              <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-accent transition-colors">
                <Avatar className="h-8 w-8">
                  {user.avatar_url && (
                    <AvatarImage src={avatarSrc(user.avatar_url)} alt={user.name} />
                  )}
                  <AvatarFallback className="text-xs">
                    {user.name?.charAt(0).toUpperCase() ?? 'U'}
                  </AvatarFallback>
                </Avatar>
              </button>
            }
          />
          <PopoverContent align="end" className="w-56 p-2">
            <div className="px-2 py-1.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{user.name}</p>
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                  {user.role === 'admin' ? 'Admin' : 'Member'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{user.email || user.phone}</p>
            </div>
            <Separator className="my-1" />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </PopoverContent>
        </Popover>
      )}
    </header>
  );
}
