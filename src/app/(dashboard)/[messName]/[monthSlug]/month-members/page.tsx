'use client';

import { useState } from 'react';
import { useMonthStore } from '@/stores/month.store';
import { useAuthStore } from '@/stores/auth.store';
import { useMonth, useUpdateMemberRent, useDeleteMonth, useAddMembers, useToggleMemberActive, useRemoveMember, useMakeMemberAdmin, useMakeMemberRegular } from '@/hooks/use-months';
import { useMonthlyReport } from '@/hooks/use-reports';
import { useAllUsers } from '@/hooks/use-auth';
import { PageLoader } from '@/components/shared/loading-spinner';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { UserMinus, Trash2, Loader2, UserPlus, ShieldCheck, ShieldOff } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

const avatarSrc = (url: string) => url.startsWith('data:') || url.startsWith('http') ? url : url;

export default function MonthMembersPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return <MonthMembersContent monthId={activeMonth.id} month={activeMonth.month} year={activeMonth.year} />;
}

function MonthMembersContent({ monthId, month: activeMonth, year }: { monthId: string; month: number; year: number }) {
  const { data: month, isLoading, isError, refetch } = useMonth(monthId);
  const { data: report } = useMonthlyReport(monthId, activeMonth, year);
  const { data: allUsers } = useAllUsers();
  const updateRent = useUpdateMemberRent();
  const deleteMonthMutation = useDeleteMonth();
  const addMembers = useAddMembers();
  const toggleActive = useToggleMemberActive();
  const removeMember = useRemoveMember();
  const makeAdmin = useMakeMemberAdmin();
  const makeMember = useMakeMemberRegular();
  const [editingRent, setEditingRent] = useState<string | null>(null);
  const [rentValue, setRentValue] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [removingMember, setRemovingMember] = useState<{ id: string; name: string } | null>(null);
  const [removeConfirmName, setRemoveConfirmName] = useState('');
  const [promotingMember, setPromotingMember] = useState<{ id: string; name: string } | null>(null);
  const [demotingMember, setDemotingMember] = useState<{ id: string; name: string } | null>(null);

  const { user: currentUser } = useAuthStore();
  const isAdmin = month?.userRole === 'admin';
  const isClosed = month?.is_closed === true;

  // Users not already in this month
  const memberIds = new Set(month?.members?.map((m) => m.id) ?? []);
  // Disabled members can't be added to the month until an admin re-enables them.
  const availableUsers = allUsers?.filter((u) => !memberIds.has(u.id) && u.isActive !== false) ?? [];

  // A month must keep at least one admin, so the last remaining admin can't be removed.
  const adminCount = month?.members?.filter((m) => m.role === 'admin').length ?? 0;

  const handleRentSave = (memberId: string) => {
    updateRent.mutate({ monthId, memberId, rent: parseFloat(rentValue) || 0 });
    setEditingRent(null);
  };

  const handleToggleActive = (memberId: string) => {
    toggleActive.mutate({ monthId, memberId });
  };

  const handleRemoveMember = () => {
    if (!removingMember) return;
    removeMember.mutate(
      { monthId, memberId: removingMember.id },
      { onSuccess: () => setRemovingMember(null) }
    );
  };

  const handleMakeAdmin = () => {
    if (!promotingMember) return;
    makeAdmin.mutate(
      { monthId, memberId: promotingMember.id },
      { onSuccess: () => setPromotingMember(null) }
    );
  };

  const handleMakeMember = () => {
    if (!demotingMember) return;
    makeMember.mutate(
      { monthId, memberId: demotingMember.id },
      { onSuccess: () => setDemotingMember(null) }
    );
  };

  const handleAddMembers = () => {
    if (selectedMemberIds.length === 0) return;
    addMembers.mutate(
      { monthId, memberIds: selectedMemberIds },
      {
        onSuccess: () => {
          setSelectedMemberIds([]);
          setAddMemberOpen(false);
        },
      }
    );
  };

  const toggleMemberSelection = (userId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleDeleteMonth = () => {
    if (deleteConfirm !== 'DELETE') {
      toast.error('Type DELETE to confirm');
      return;
    }
    deleteMonthMutation.mutate(monthId);
    setDeleteDialogOpen(false);
  };

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!month) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Month Members</h1>
        {isAdmin && !isClosed && (
          <div className="flex gap-2">
            {/* Add Existing Member */}
            <Dialog open={addMemberOpen} onOpenChange={(open) => { setAddMemberOpen(open); if (!open) setSelectedMemberIds([]); }}>
              <DialogTrigger render={<Button />}>
                <UserPlus className="mr-2 h-4 w-4" />
                Add Member
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Member to Month</DialogTitle>
                </DialogHeader>
                {availableUsers.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">Select members to add to this month.</p>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {availableUsers.map((u) => (
                        <label
                          key={u.id}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent"
                        >
                          <input
                            type="checkbox"
                            checked={selectedMemberIds.includes(u.id)}
                            onChange={() => toggleMemberSelection(u.id)}
                            className="h-4 w-4 rounded border-gray-300"
                          />
                          <Avatar className="h-9 w-9">
                            {u.avatar_url && <AvatarImage src={avatarSrc(u.avatar_url)} alt={u.name} />}
                            <AvatarFallback className="text-xs">{u.name.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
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
                    <Button
                      className="w-full"
                      onClick={handleAddMembers}
                      disabled={selectedMemberIds.length === 0 || addMembers.isPending}
                    >
                      {addMembers.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Add {selectedMemberIds.length > 0 ? `(${selectedMemberIds.length})` : ''}
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <p className="text-center text-sm text-muted-foreground">
                      All members are already in this month. Create new members from the Members page first.
                    </p>
                    <Link href={`/${currentUser?.messName}/members`}>
                      <Button variant="outline" size="sm">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Go to Members
                      </Button>
                    </Link>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            {/* Delete Month */}
            <Dialog open={deleteDialogOpen} onOpenChange={(open) => { setDeleteDialogOpen(open); setDeleteConfirm(''); }}>
              <DialogTrigger render={<Button variant="destructive" />}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Month
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Month</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4">
                    <p className="text-sm font-medium text-destructive">This action cannot be undone.</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      This will permanently delete this month, including all meals, expenses, payments, and member data.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Type <strong>DELETE</strong> to confirm</Label>
                    <Input
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                      placeholder="Type DELETE"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setDeleteDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={deleteConfirm !== 'DELETE' || deleteMonthMutation.isPending}
                      onClick={handleDeleteMonth}
                    >
                      {deleteMonthMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Delete Forever
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>


      {/* Members List */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {month.members?.map((member) => (
          <Card key={member.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    {member.avatar_url && <AvatarImage src={avatarSrc(member.avatar_url)} alt={member.name} />}
                    <AvatarFallback>{member.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{member.name}</p>
                      <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                        {member.role === 'admin' ? 'Admin' : 'Member'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{member.email}</p>
                  </div>
                </div>
                {isAdmin && !isClosed && (
                  <div className="flex items-center gap-1">
                    {member.role !== 'admin' ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        title="Make admin"
                        onClick={() => setPromotingMember({ id: member.id, name: member.name })}
                      >
                        <ShieldCheck className="h-4 w-4" />
                      </Button>
                    ) : adminCount > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        title="Change to member"
                        onClick={() => setDemotingMember({ id: member.id, name: member.name })}
                      >
                        <ShieldOff className="h-4 w-4" />
                      </Button>
                    )}
                    {!(member.role === 'admin' && adminCount <= 1) && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        title="Remove from month"
                        onClick={() => { setRemovingMember({ id: member.id, name: member.name }); setRemoveConfirmName(''); }}
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <Separator className="my-3" />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  {isAdmin && !isClosed ? (
                    <Badge
                      variant="outline"
                      className={`cursor-pointer ${member.isActive ? 'border-transparent bg-green-500/10 text-green-600 dark:text-green-400' : ''}`}
                      onClick={() => handleToggleActive(member.id)}
                    >
                      {member.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className={member.isActive ? 'border-transparent bg-green-500/10 text-green-600 dark:text-green-400' : ''}
                    >
                      {member.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Rent</span>
                  {isAdmin && !isClosed && editingRent === member.id ? (
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        value={rentValue}
                        onChange={(e) => setRentValue(e.target.value)}
                        className="h-7 w-24"
                      />
                      <Button size="sm" variant="ghost" className="h-7" onClick={() => handleRentSave(member.id)}>
                        Save
                      </Button>
                    </div>
                  ) : (
                    <span
                      className={isAdmin && !isClosed ? 'cursor-pointer font-medium hover:underline' : 'font-medium'}
                      onClick={isAdmin && !isClosed ? () => {
                        setEditingRent(member.id);
                        setRentValue(String(member.rent));
                      } : undefined}
                    >
                      {member.rent}৳
                    </span>
                  )}
                </div>
                {(() => {
                  const memberReport = report?.members.find((m) => m.userId === member.id);
                  return memberReport ? (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Total Bill</span>
                      <span className="font-semibold">{memberReport.totalBill}৳</span>
                    </div>
                  ) : null;
                })()}
                {member.phone && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Phone</span>
                    <span>{member.phone}</span>
                  </div>
                )}
              </div>

            </CardContent>
          </Card>
        ))}
      </div>

      {/* Make Admin Confirmation Dialog */}
      <Dialog open={!!promotingMember} onOpenChange={(v) => !v && setPromotingMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make Admin</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border p-4 space-y-1">
            <p className="text-sm text-muted-foreground">
              Promote <strong className="text-foreground">{promotingMember?.name}</strong> to admin. Admins have full
              control across the mess, including managing members, meals, expenses and closing months.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DialogClose render={<Button variant="outline" className="w-full" />}>
              Cancel
            </DialogClose>
            <Button
              className="w-full"
              onClick={handleMakeAdmin}
              disabled={makeAdmin.isPending}
            >
              {makeAdmin.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Make Admin
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change to Member Confirmation Dialog */}
      <Dialog open={!!demotingMember} onOpenChange={(v) => !v && setDemotingMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change to Member</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border p-4 space-y-1">
            <p className="text-sm text-muted-foreground">
              Change <strong className="text-foreground">{demotingMember?.name}</strong> from admin to a regular member.
              They will lose admin access across the mess.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DialogClose render={<Button variant="outline" className="w-full" />}>
              Cancel
            </DialogClose>
            <Button
              className="w-full"
              onClick={handleMakeMember}
              disabled={makeMember.isPending}
            >
              {makeMember.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Change to Member
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Member Confirmation Dialog */}
      <Dialog open={!!removingMember} onOpenChange={(v) => !v && setRemovingMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Member</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-4 space-y-1">
            <p className="text-sm font-medium text-destructive">This action cannot be undone.</p>
            <p className="text-sm text-muted-foreground">
              This will remove <strong className="text-foreground">{removingMember?.name}</strong> from this month.
            </p>
          </div>
          <div className="space-y-2">
            <Label>
              Type <strong>{removingMember?.name}</strong> to confirm
            </Label>
            <Input
              value={removeConfirmName}
              onChange={(e) => setRemoveConfirmName(e.target.value)}
              placeholder="Enter member name"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DialogClose render={<Button variant="outline" className="w-full" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleRemoveMember}
              disabled={removeConfirmName !== removingMember?.name || removeMember.isPending}
            >
              {removeMember.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remove Forever
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
