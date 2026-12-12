'use client';

import { useState, useEffect } from 'react';
import { useMonthStore } from '@/stores/month.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAllUsers, useToggleUserActive } from '@/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { PageLoader } from '@/components/shared/loading-spinner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { UserPlus, Loader2, Users, Ban, CircleCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { getErrorMessage } from '@/lib/utils';

const avatarSrc = (url: string) => url.startsWith('data:') || url.startsWith('http') ? url : url;

const createMemberSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
  role: z.enum(['admin', 'member']),
}).refine((data) => (data.email && data.email.trim()) || (data.phone && data.phone.trim()), {
  message: 'Email or phone number is required',
  path: ['email'],
}).refine((data) => !data.email || !data.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email), {
  message: 'Please enter a valid email',
  path: ['email'],
});

type CreateMemberForm = z.infer<typeof createMemberSchema>;

export default function MembersPage() {
  const { setActiveMonth } = useMonthStore();
  const { user: currentUser } = useAuthStore();
  useEffect(() => { setActiveMonth(null); }, [setActiveMonth]);
  const { data: users, isLoading } = useAllUsers();
  const queryClient = useQueryClient();
  const toggleActive = useToggleUserActive();
  const [createOpen, setCreateOpen] = useState(false);

  const createUser = useMutation({
    mutationFn: (data: CreateMemberForm) => authService.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setCreateOpen(false);
      reset();
      toast.success('Member account created');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to create member'));
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateMemberForm>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: { role: 'member' },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Members</h1>
          <p className="text-sm text-muted-foreground">All registered members in the system</p>
        </div>
        {currentUser?.role === 'admin' && <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button />}>
            <UserPlus className="mr-2 h-4 w-4" />
            Create Member
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Member Account</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit((data) => createUser.mutate(data))} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" {...register('name')} />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="member@example.com" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input id="phone" placeholder="+880..." {...register('phone')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Min 6 characters" {...register('password')} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={watch('role')} onValueChange={(v) => v && setValue('role', v as 'admin' | 'member')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member (view only)</SelectItem>
                    <SelectItem value="admin">Admin (full access)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">
                The member will use this email and password to log in.
              </p>
              <Button type="submit" className="w-full" disabled={createUser.isPending}>
                {createUser.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Member
              </Button>
            </form>
          </DialogContent>
        </Dialog>}
      </div>

      {users && users.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => (
            <Card key={user.id} className={user.isActive === false ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    {user.avatar_url && <AvatarImage src={avatarSrc(user.avatar_url)} alt={user.name} />}
                    <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{user.name}</p>
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                        {user.role === 'admin' ? 'Admin' : 'Member'}
                      </Badge>
                      {user.isActive === false && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-destructive/40 text-destructive">
                          Disabled
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  {currentUser?.role === 'admin' && user.id !== currentUser.id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-8 w-8 shrink-0 ${user.isActive === false ? 'text-green-600 hover:text-green-600' : 'text-destructive hover:text-destructive'}`}
                      title={user.isActive === false ? 'Enable member' : 'Disable member'}
                      disabled={toggleActive.isPending}
                      onClick={() => toggleActive.mutate(user.id)}
                    >
                      {user.isActive === false ? <CircleCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                    </Button>
                  )}
                </div>
                {user.phone && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Phone</span>
                      <span>{user.phone}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="py-12 text-center">
          <CardContent>
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No members yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Create a member account to get started.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
