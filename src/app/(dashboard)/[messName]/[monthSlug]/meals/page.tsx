'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useMonthStore } from '@/stores/month.store';
import { useAuthStore } from '@/stores/auth.store';
import { useMealsByDate, useToggleMeal, useGroupMealSummary, useMonthGrid } from '@/hooks/use-meals';
import { PageLoader } from '@/components/shared/loading-spinner';
import { ErrorState } from '@/components/shared/error-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, UtensilsCrossed } from 'lucide-react';
import { format, addDays, subDays, getDaysInMonth } from 'date-fns';
import type { MealDay } from '@/types';

export default function MealsPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;

  return <MealsContent monthId={activeMonth.id} month={activeMonth.month} year={activeMonth.year} isAdmin={activeMonth.isAdmin === true} isClosed={activeMonth.is_closed === true} />;
}

// Input component that uses local state for smooth typing, saves on blur/Enter
function MealInput({
  value,
  onSave,
  disabled,
  className,
}: {
  value: number;
  onSave: (v: number) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [localValue, setLocalValue] = useState(value.toFixed(2));
  const lastSaved = useRef(value);

  // Sync from server when the server value changes
  useEffect(() => {
    if (value !== lastSaved.current) {
      setLocalValue(value.toFixed(2));
      lastSaved.current = value;
    }
  }, [value]);

  const commit = () => {
    const parsed = parseFloat(localValue);
    const v = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    setLocalValue(v.toFixed(2));
    if (v !== lastSaved.current) {
      lastSaved.current = v;
      onSave(v);
    }
  };

  return (
    <Input
      type="text"
      inputMode="decimal"
      value={localValue}
      disabled={disabled}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }
      }}
      className={className}
    />
  );
}

function MealsContent({ monthId, month, year, isAdmin, isClosed }: { monthId: string; month: number; year: number; isAdmin: boolean; isClosed: boolean }) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    return today >= firstDay && today <= lastDay ? today : firstDay;
  });
  const dateStr = format(selectedDate, 'yyyy-MM-dd');

  const gridMonth = month;
  const gridYear = year;

  const { data: meals, isLoading, isError, refetch } = useMealsByDate(monthId, dateStr);
  const { data: summary } = useGroupMealSummary(monthId, gridMonth, gridYear);
  const { data: grid, isLoading: gridLoading } = useMonthGrid(monthId, gridMonth, gridYear);
  const toggleMeal = useToggleMeal();
  const { user } = useAuthStore();

  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  const daysInMonth = useMemo(() => {
    const count = getDaysInMonth(firstDay);
    return Array.from({ length: count }, (_, i) => {
      const day = i + 1;
      const d = new Date(gridYear, gridMonth - 1, day);
      return {
        day,
        date: format(d, 'yyyy-MM-dd'),
        dayName: format(d, 'EEE'),
        isToday: format(d, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd'),
      };
    });
  }, [firstDay, gridMonth, gridYear]);

  const handleSetMeal = (userId: string, mealType: string, quantity: number, date?: string) => {
    toggleMeal.mutate({
      monthId,
      date: date || dateStr,
      mealType,
      quantity: Math.max(0, quantity),
      userId,
    });
  };

  const canEdit = (): boolean => isAdmin && !isClosed;

  const getGridMealCount = (dayMeal: MealDay | undefined) => {
    if (!dayMeal) return 0;
    let count = 0;
    if (dayMeal.breakfast) count += Number(dayMeal.breakfast_qty) || 1;
    if (dayMeal.lunch) count += Number(dayMeal.lunch_qty) || 1;
    if (dayMeal.dinner) count += Number(dayMeal.dinner_qty) || 1;
    return count;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Meal Management</h1>

      <Tabs defaultValue="grid">
        <TabsList>
          <TabsTrigger value="grid">Meal Table</TabsTrigger>
          <TabsTrigger value="daily">Daily View</TabsTrigger>
          <TabsTrigger value="summary">Monthly Summary</TabsTrigger>
        </TabsList>

        {/* ============ DAY-WISE GRID TABLE ============ */}
        <TabsContent value="grid" className="space-y-4">
          {gridLoading ? (
            <PageLoader />
          ) : grid && grid.members.length > 0 ? (
            <Card>
              <CardContent className="p-0">
                <Table containerClassName="max-h-[calc(100vh-16rem)] overflow-auto">
                  <TableHeader className="sticky top-0 z-20 [&_th]:bg-card">
                    <TableRow>
                      <TableHead className="min-w-[80px] pb-4 pl-6">Date</TableHead>
                      {grid.members.map((member) => (
                        <TableHead key={member.userId} className="text-center min-w-[100px] pb-4">
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="truncate">{member.name}</span>
                            <span className="text-[10px] font-normal text-muted-foreground truncate max-w-[120px]">
                              {member.phone || member.email || ''}
                            </span>
                            <Badge variant={member.role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1">
                              {member.role === 'admin' ? 'Admin' : 'Member'}
                            </Badge>
                          </div>
                        </TableHead>
                      ))}
                      <TableHead className="text-right font-semibold pb-4 pr-6">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {daysInMonth.map((d) => {
                      let dayTotal = 0;
                      grid.members.forEach((member) => {
                        dayTotal += getGridMealCount(member.meals[d.date]);
                      });

                      return (
                        <TableRow key={d.date} className={d.isToday ? 'bg-primary/5' : ''}>
                          <TableCell className="font-medium pl-6">
                            <div>
                              <span className="font-semibold">{d.day}</span>{' '}
                              <span className="text-muted-foreground text-xs">{d.dayName}</span>
                            </div>
                          </TableCell>
                          {grid.members.map((member) => {
                            const dayMeal = member.meals[d.date];
                            const bq = dayMeal?.breakfast ? (Number(dayMeal.breakfast_qty) || 1) : 0;
                            const lq = dayMeal?.lunch ? (Number(dayMeal.lunch_qty) || 1) : 0;
                            const dq = dayMeal?.dinner ? (Number(dayMeal.dinner_qty) || 1) : 0;
                            const editable = canEdit();

                            return (
                              <TableCell key={member.userId} className="text-center">
                                <div className="flex justify-center gap-0.5">
                                  {editable ? (
                                    <>
                                      <MealDot value={bq} label="B" onClick={() => handleSetMeal(member.userId, 'breakfast', bq > 0 ? 0 : 1, d.date)} clickable />
                                      <MealDot value={lq} label="L" onClick={() => handleSetMeal(member.userId, 'lunch', lq > 0 ? 0 : 1, d.date)} clickable />
                                      <MealDot value={dq} label="D" onClick={() => handleSetMeal(member.userId, 'dinner', dq > 0 ? 0 : 1, d.date)} clickable />
                                    </>
                                  ) : (
                                    <>
                                      <MealDot value={bq} label="B" />
                                      <MealDot value={lq} label="L" />
                                      <MealDot value={dq} label="D" />
                                    </>
                                  )}
                                </div>
                              </TableCell>
                            );
                          })}
                          <TableCell className="text-right font-semibold text-xs pr-6">
                            {dayTotal || '—'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                  <TableFooter className="sticky bottom-0 z-20 border-t-2 [&_td]:bg-card">
                    <TableRow className="font-semibold hover:bg-transparent">
                      <TableCell className="pl-6">Total</TableCell>
                      {grid.members.map((member) => {
                        let memberTotal = 0;
                        daysInMonth.forEach((d) => {
                          memberTotal += getGridMealCount(member.meals[d.date]);
                        });
                        return (
                          <TableCell key={member.userId} className="text-center">
                            {memberTotal}
                          </TableCell>
                        );
                      })}
                      <TableCell className="text-right pr-6">
                        {(() => {
                          let grand = 0;
                          grid.members.forEach((m) =>
                            daysInMonth.forEach((d) => {
                              grand += getGridMealCount(m.meals[d.date]);
                            })
                          );
                          return grand;
                        })()}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </CardContent>
            </Card>
          ) : (
            <Card className="py-12 text-center">
              <CardContent>
                <UtensilsCrossed className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No members in this month</h3>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-sm bg-primary" /> Has meal
            </div>
            <div className="flex items-center gap-1">
              <div className="h-3 w-3 rounded-sm border border-muted-foreground/30" /> No meal
            </div>
            <span>B = Breakfast, L = Lunch, D = Dinner</span>
          </div>
        </TabsContent>

        {/* ============ DAILY VIEW ============ */}
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <Button
                variant="outline"
                size="icon"
                disabled={selectedDate <= firstDay}
                onClick={() => setSelectedDate(subDays(selectedDate, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="text-center">
                <p className="text-lg font-semibold">{format(selectedDate, 'EEEE')}</p>
                <p className="text-sm text-muted-foreground">{format(selectedDate, 'MMMM dd, yyyy')}</p>
              </div>
              <Button
                variant="outline"
                size="icon"
                disabled={selectedDate >= lastDay}
                onClick={() => setSelectedDate(addDays(selectedDate, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {isLoading ? (
            <PageLoader />
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : (<>
          {/* Your Meals */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your Meals</CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const myMeal = meals?.find((m) => m.user_id === user?.id);
                const editable = canEdit();
                return (
                  <div className="grid grid-cols-3 gap-4">
                    {(['breakfast', 'lunch', 'dinner'] as const).map((type) => {
                      const qty = myMeal?.[type] ? (parseFloat(String(myMeal[`${type}_qty` as keyof typeof myMeal])) || 1) : 0;
                      return (
                        <div key={type} className="flex flex-col items-center gap-2">
                          <div className={`flex w-full flex-col items-center gap-3 rounded-xl border-2 p-4 ${
                            qty > 0
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-muted'
                          }`}>
                            <UtensilsCrossed className="h-6 w-6" />
                            <span className="text-sm font-medium capitalize">{type}</span>
                            {editable ? (
                              <MealInput
                                value={qty}
                                onSave={(v) => handleSetMeal(user!.id, type, v)}
                                className="h-9 w-24 text-center text-base font-semibold"
                              />
                            ) : (
                              <span className="text-2xl font-bold">{qty.toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </CardContent>
          </Card>

          {/* All members today */}
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pb-4 pl-6">Member</TableHead>
                    <TableHead className="text-center pb-4">Breakfast</TableHead>
                    <TableHead className="text-center pb-4">Lunch</TableHead>
                    <TableHead className="text-right pb-4 pr-6">Dinner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meals && meals.length > 0 ? (
                    meals.map((meal) => {
                      const editable = canEdit();
                      return (
                        <TableRow key={meal.user_id}>
                          <TableCell className="font-medium pl-6">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                {meal.user_name}
                                <Badge variant={meal.user_role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                                  {meal.user_role === 'admin' ? 'Admin' : 'Member'}
                                </Badge>
                                {!meal.is_active && (
                                  <Badge variant="outline" className="text-[10px] px-1 text-muted-foreground">Inactive</Badge>
                                )}
                              </div>
                              <span className="text-[11px] text-muted-foreground">{meal.user_phone || meal.user_email || ''}</span>
                            </div>
                          </TableCell>
                          {(['breakfast', 'lunch', 'dinner'] as const).map((type, i) => {
                            const isOn = meal[type];
                            const qty = isOn ? (parseFloat(String(meal[`${type}_qty` as keyof typeof meal])) || 1) : 0;
                            const isLast = i === 2;
                            return (
                              <TableCell key={type} className={isLast ? 'text-right pr-6' : 'text-center'}>
                                {editable ? (
                                  <MealInput
                                    value={qty}
                                    onSave={(v) => handleSetMeal(meal.user_id, type, v)}
                                    className="h-8 w-20 text-center mx-auto"
                                  />
                                ) : (
                                  <span className="font-medium">{qty.toFixed(2)}</span>
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                        No meal data for this date
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          </>)}
        </TabsContent>

        {/* ============ MONTHLY SUMMARY ============ */}
        <TabsContent value="summary">
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pb-4 pl-6">Member</TableHead>
                    <TableHead className="text-center pb-4">Breakfast</TableHead>
                    <TableHead className="text-center pb-4">Lunch</TableHead>
                    <TableHead className="text-center pb-4">Dinner</TableHead>
                    <TableHead className="text-right pb-4 pr-6">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary && summary.length > 0 ? (
                    summary.map((row) => (
                      <TableRow key={row.user_id}>
                        <TableCell className="font-medium pl-6">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              {row.user_name}
                              <Badge variant={row.user_role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                                {row.user_role === 'admin' ? 'Admin' : 'Member'}
                              </Badge>
                            </div>
                            <span className="text-[11px] text-muted-foreground">{row.user_phone || row.user_email || ''}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{row.total_breakfast}</TableCell>
                        <TableCell className="text-center">{row.total_lunch}</TableCell>
                        <TableCell className="text-center">{row.total_dinner}</TableCell>
                        <TableCell className="text-right font-semibold pr-6">{row.total_meals}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                        No meal data this month
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MealDot({ value, label, onClick, clickable }: { value: number; label: string; onClick?: () => void; clickable?: boolean }) {
  const active = value > 0;
  return (
    <span
      className={`flex h-4 min-w-[16px] items-center justify-center rounded-sm px-0.5 text-[8px] font-bold ${
        active
          ? 'bg-primary text-primary-foreground'
          : 'border border-muted-foreground/30 text-muted-foreground'
      }${clickable ? ' cursor-pointer hover:opacity-80' : ''}`}
      title={`${label}: ${value}`}
      onClick={onClick}
    >
      {active && value !== 1 ? value : label}
    </span>
  );
}
