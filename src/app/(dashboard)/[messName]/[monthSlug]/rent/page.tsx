'use client';

import { useState } from 'react';
import { useMonthStore } from '@/stores/month.store';
import { useMonth, useUpdateMemberRent } from '@/hooks/use-months';
import { PageLoader } from '@/components/shared/loading-spinner';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/shared/stat-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Home, Users, Calculator, Save, Loader2 } from 'lucide-react';


export default function RentPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return <RentContent monthId={activeMonth.id} />;
}

function RentContent({ monthId }: { monthId: string }) {
  const { data: month, isLoading, isError, refetch } = useMonth(monthId);
  const updateRent = useUpdateMemberRent();
  const [localRents, setLocalRents] = useState<Record<string, string>>({});

  const isAdmin = month?.userRole === 'admin';
  const members = month?.members ?? [];

  const getRentValue = (memberId: string, serverRent: number): string => {
    if (memberId in localRents) return localRents[memberId];
    return String(serverRent);
  };

  const handleRentChange = (memberId: string, value: string) => {
    setLocalRents((prev) => ({ ...prev, [memberId]: value }));
  };

  const handleSave = (memberId: string) => {
    const rent = parseFloat(localRents[memberId]) || 0;
    updateRent.mutate(
      { monthId, memberId, rent },
      {
        onSuccess: () => {
          setLocalRents((prev) => {
            const next = { ...prev };
            delete next[memberId];
            return next;
          });
        },
      }
    );
  };

  // Summary calculations
  const totalRent = members.reduce((sum, m) => sum + Number(m.rent), 0);
  const activeMembers = members.filter((m) => m.isActive).length;
  const avgRent = activeMembers > 0 ? totalRent / activeMembers : 0;

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!month) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Rent</h1>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Monthly Rent"
          value={totalRent}
          suffix="৳"
          icon={Home}
        />
        <StatCard
          title="Active Members"
          value={activeMembers}
          icon={Users}
        />
        <StatCard
          title="Average Rent"
          value={Math.round(avgRent)}
          suffix="৳"
          icon={Calculator}
        />
      </div>

      {/* Rent Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pb-4 pl-6">Member</TableHead>
                <TableHead className="pb-4">Status</TableHead>
                <TableHead className="pb-4">Current Rent</TableHead>
                {isAdmin && <TableHead className="text-right pb-4 pr-6">Action</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const rentVal = getRentValue(member.id, member.rent);
                const hasChanged =
                  member.id in localRents &&
                  (parseFloat(localRents[member.id]) || 0) !== Number(member.rent);

                return (
                  <TableRow key={member.id}>
                    <TableCell className="pl-6">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{member.name}</span>
                          <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                            {member.role === 'admin' ? 'Admin' : 'Member'}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-muted-foreground">{member.phone || member.email || ''}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={member.isActive ? 'border-transparent bg-green-500/10 text-green-600 dark:text-green-400' : ''}
                      >
                        {member.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {isAdmin ? (
                        <div className="flex items-center gap-1">
                          <span className="text-muted-foreground">&#2547;</span>
                          <Input
                            type="number"
                            value={rentVal}
                            onChange={(e) => handleRentChange(member.id, e.target.value)}
                            className={`h-8 w-28 ${hasChanged ? 'border-primary' : ''}`}
                            min={0}
                          />
                        </div>
                      ) : (
                        <span className="font-medium">&#2547;{Number(member.rent).toLocaleString()}</span>
                      )}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right pr-6">
                        {hasChanged && (
                          <Button
                            size="sm"
                            onClick={() => handleSave(member.id)}
                            disabled={updateRent.isPending}
                          >
                            {updateRent.isPending ? (
                              <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                            ) : (
                              <Save className="mr-1 h-3 w-3" />
                            )}
                            Save
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
