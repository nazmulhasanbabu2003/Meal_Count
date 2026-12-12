'use client';

import { useState } from 'react';
import { useMyMonths, useCreateMonth, useDeleteMonth } from '@/hooks/use-months';
import { useAllUsers } from '@/hooks/use-auth';
import { useAuthStore } from '@/stores/auth.store';
import { useMonthStore } from '@/stores/month.store';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Calendar, Loader2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getMonthSlug } from '@/lib/month-slug';
import type { MessMonth } from '@/types';
import { MONTH_NAMES } from '@/lib/constants';

export function MonthSelector() {
  const { data: months, isLoading } = useMyMonths();
  const { data: allUsers } = useAllUsers();
  const { user } = useAuthStore();
  const messName = user?.messName;
  const { setActiveMonth } = useMonthStore();
  const router = useRouter();
  const createMonth = useCreateMonth();
  const deleteMonth = useDeleteMonth();
  const [open, setOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [deletingMonth, setDeletingMonth] = useState<MessMonth | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  // Other users (exclude current user since they're auto-added)
  const otherUsers = allUsers?.filter((u) => u.id !== user?.id) ?? [];

  const toggleMember = (userId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreate = () => {
    const m = parseInt(selectedMonth);
    const y = parseInt(selectedYear);
    createMonth.mutate(
      { month: m, year: y, memberIds: selectedMembers },
      {
        onSuccess: () => {
          setOpen(false);
          setSelectedMembers([]);
          const slug = getMonthSlug(m, y);
          router.push(`/${messName}/${slug}/dashboard`);
        },
      }
    );
  };

  const handleSelect = (month: MessMonth) => {
    setActiveMonth(month);
    const slug = getMonthSlug(month.month, month.year);
    router.push(`/${messName}/${slug}/dashboard`);
  };

  const handleDeleteClick = (e: React.MouseEvent, month: MessMonth) => {
    e.stopPropagation();
    setDeletingMonth(month);
    setDeleteConfirm('');
  };

  const handleDeleteConfirm = () => {
    if (!deletingMonth) return;
    deleteMonth.mutate(deletingMonth.id, {
      onSuccess: () => setDeletingMonth(null),
    });
  };

  const getMonthLabel = (m: MessMonth) => `${MONTH_NAMES[m.month - 1]} ${m.year}`;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 1 + i);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Your Months</h2>
          <p className="text-sm text-muted-foreground">Select a month to manage</p>
        </div>
        <div className="flex gap-2">
        {user?.role === 'admin' && <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" />
            New Month
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Month</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Month</Label>
                  <Select value={selectedMonth} onValueChange={(v) => v && setSelectedMonth(v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue>{MONTH_NAMES[parseInt(selectedMonth) - 1]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {MONTH_NAMES.map((name, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Year</Label>
                  <Select value={selectedYear} onValueChange={(v) => v && setSelectedYear(v)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((y) => (
                        <SelectItem key={y} value={String(y)}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Add Members (optional)</Label>
                {otherUsers.length > 0 ? (
                  <>
                    <div className="max-h-48 overflow-y-auto rounded-md border p-3 space-y-2">
                      {otherUsers.map((u) => (
                        <label key={u.id} className="flex items-center gap-3 cursor-pointer rounded-md p-1.5 hover:bg-muted transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedMembers.includes(u.id)}
                            onChange={() => toggleMember(u.id)}
                            className="h-4 w-4 rounded border-input accent-primary"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-medium truncate">{u.name}</p>
                              <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0 shrink-0">
                                {u.role === 'admin' ? 'Admin' : 'Member'}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                    {selectedMembers.length > 0 && (
                      <p className="text-xs text-muted-foreground">{selectedMembers.length} member{selectedMembers.length > 1 ? 's' : ''} selected</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground rounded-md border p-4 text-center">
                    No members found. Create members from the Members page first.
                  </p>
                )}
              </div>
              <Button onClick={handleCreate} className="w-full" disabled={createMonth.isPending}>
                {createMonth.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Month
              </Button>
            </div>
          </DialogContent>
        </Dialog>}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="h-32 p-6" />
            </Card>
          ))}
        </div>
      ) : months && months.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {months.map((month) => (
            <Card
              key={month.id}
              className="cursor-pointer transition-shadow hover:shadow-lg"
              onClick={() => handleSelect(month)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    {getMonthLabel(month)}
                  </CardTitle>
                  {month.isAdmin && (
                    <button
                      onClick={(e) => handleDeleteClick(e, month)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      title="Delete month"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <CardDescription>
                  {month.member_count} members
                  {month.isAdmin && (
                    <>
                      {' '}&middot;{' '}
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        admin
                      </Badge>
                    </>
                  )}
                  {month.is_closed && (
                    <>
                      {' '}&middot;{' '}
                      <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                        Closed
                      </Badge>
                    </>
                  )}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="py-12 text-center">
          <CardContent>
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No months yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Create a new month to start tracking expenses.</p>
          </CardContent>
        </Card>
      )}

      {/* Delete Month Confirmation Dialog */}
      <Dialog open={!!deletingMonth} onOpenChange={(v) => !v && setDeletingMonth(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Month</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 space-y-1">
            <p className="text-sm font-medium text-destructive">This action cannot be undone.</p>
            <p className="text-sm text-muted-foreground">
              This will permanently delete <strong className="text-foreground">{deletingMonth && getMonthLabel(deletingMonth)}</strong>, including all meals, expenses, payments, and member data.
            </p>
          </div>
          <div className="space-y-2">
            <Label>
              Type <strong>DELETE</strong> to confirm
            </Label>
            <Input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="Type DELETE"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DialogClose render={<Button variant="outline" className="w-full" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleDeleteConfirm}
              disabled={deleteConfirm !== 'DELETE' || deleteMonth.isPending}
            >
              {deleteMonth.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Forever
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
