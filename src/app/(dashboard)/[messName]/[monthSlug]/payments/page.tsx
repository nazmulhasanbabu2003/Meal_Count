"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMonthStore } from "@/stores/month.store";
import { useMonth } from "@/hooks/use-months";
import {
  usePayments,
  useAddPayment,
  useUpdatePayment,
  useDeletePayment,
} from "@/hooks/use-payments";
import { PageLoader } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Pencil, CreditCard, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { Payment, MonthMember } from "@/types";

const paymentSchema = z.object({
  userId: z.string().min(1, "Select a member"),
  amount: z.coerce
    .number()
    .refine((n) => Number.isFinite(n) && n !== 0, "Enter a non-zero amount"),
  method: z.string().optional(),
  note: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

// Input = raw form values (amount arrives as a string), Output = parsed/coerced values.
type PaymentFormInput = z.input<typeof paymentSchema>;
type PaymentForm = z.output<typeof paymentSchema>;

export default function PaymentsPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return (
    <PaymentsContent
      monthId={activeMonth.id}
      month={activeMonth.month}
      year={activeMonth.year}
      isAdmin={activeMonth.isAdmin === true}
      isClosed={activeMonth.is_closed === true}
    />
  );
}

function PaymentsContent({
  monthId,
  month: activeMonthNum,
  year: activeYear,
  isAdmin,
  isClosed,
}: {
  monthId: string;
  month: number;
  year: number;
  isAdmin: boolean;
  isClosed: boolean;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const { data: month } = useMonth(monthId);
  const {
    data: payments,
    isLoading,
    isError,
    refetch,
  } = usePayments(monthId, {
    month: activeMonthNum,
    year: activeYear,
  });
  const addPayment = useAddPayment();
  const deletePayment = useDeletePayment();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormInput, unknown, PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { date: format(new Date(), "yyyy-MM-dd"), method: "cash" },
  });

  const onSubmit = (data: PaymentForm) => {
    addPayment.mutate(
      { monthId, ...data },
      {
        onSuccess: () => {
          setDialogOpen(false);
          reset();
        },
      },
    );
  };

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const totalPayments = payments?.reduce((sum, p) => sum + p.amount, 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-sm text-muted-foreground">
            Total collected:{" "}
            <span className="font-semibold text-primary">
              {totalPayments.toLocaleString()}৳
            </span>
          </p>
        </div>
        {isAdmin && !isClosed && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="mr-2 h-4 w-4" />
              Record Payment
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Payment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>Member</Label>
                  <Select
                    onValueChange={(v) => setValue("userId", v as string)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select member" />
                    </SelectTrigger>
                    <SelectContent>
                      {month?.members?.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name} {m.role === 'admin' ? '(Admin)' : '(Member)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.userId && (
                    <p className="text-xs text-destructive">
                      {errors.userId.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Amount (৳ Taka)</Label>
                  <Input type="number" step="0.01" {...register("amount")} />
                  {errors.amount && (
                    <p className="text-xs text-destructive">
                      {errors.amount.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Method</Label>
                  <Select
                    defaultValue="cash"
                    onValueChange={(v) =>
                      setValue("method", (v as string) ?? undefined)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bkash">bKash</SelectItem>
                      <SelectItem value="nagad">Nagad</SelectItem>
                      <SelectItem value="bank">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" {...register("date")} />
                </div>
                <div className="space-y-2">
                  <Label>Note (optional)</Label>
                  <Input {...register("note")} placeholder="Payment note" />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={addPayment.isPending}
                >
                  {addPayment.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Record Payment
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pb-4 pl-6">Date</TableHead>
                <TableHead className="pb-4">Member</TableHead>
                <TableHead className="pb-4">Method</TableHead>
                <TableHead className="pb-4">Note</TableHead>
                <TableHead className={`text-right pb-4 ${isAdmin ? '' : 'pr-6'}`}>Amount</TableHead>
                {isAdmin && !isClosed && <TableHead className="w-12 pb-4 pr-6"></TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments && payments.length > 0 ? (
                payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="pl-6">
                      {format(new Date(payment.date), "MMM dd")}
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          {payment.user_name}
                          <Badge variant={payment.user_role === 'admin' ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                            {payment.user_role === 'admin' ? 'Admin' : 'Member'}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-muted-foreground">{payment.user_phone || payment.user_email || ''}</span>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">
                      {payment.method}
                    </TableCell>
                    <TableCell>{payment.note || "—"}</TableCell>
                    <TableCell className={`text-right font-semibold ${isAdmin ? '' : 'pr-6'}`}>
                      {payment.amount}৳
                    </TableCell>
                    {isAdmin && !isClosed && (
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditingPayment(payment)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(payment.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6}>
                    <EmptyState
                      icon={CreditCard}
                      title="No payments"
                      description="Record the first payment"
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="Delete Payment"
        description="Are you sure you want to delete this payment? This action cannot be undone."
        onConfirm={() => {
          if (deleteTarget) {
            deletePayment.mutate(
              { monthId, paymentId: deleteTarget },
              { onSuccess: () => setDeleteTarget(null) }
            );
          }
        }}
        isPending={deletePayment.isPending}
      />

      {editingPayment && (
        <EditPaymentDialog
          payment={editingPayment}
          monthId={monthId}
          members={month?.members ?? []}
          open={!!editingPayment}
          onOpenChange={(open) => { if (!open) setEditingPayment(null); }}
          onSuccess={() => setEditingPayment(null)}
        />
      )}
    </div>
  );
}

function EditPaymentDialog({
  payment,
  monthId,
  members,
  open,
  onOpenChange,
  onSuccess,
}: {
  payment: Payment;
  monthId: string;
  members: MonthMember[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const updatePayment = useUpdatePayment();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormInput, unknown, PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      userId: payment.user_id,
      amount: payment.amount,
      method: payment.method || "cash",
      note: payment.note || "",
      date: payment.date.split("T")[0],
    },
  });

  const onSubmit = (data: PaymentForm) => {
    updatePayment.mutate(
      { monthId, paymentId: payment.id, ...data },
      { onSuccess },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Payment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Member</Label>
            <Select defaultValue={payment.user_id} onValueChange={(v) => setValue("userId", v as string)}>
              <SelectTrigger>
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name} {m.role === "admin" ? "(Admin)" : "(Member)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.userId && <p className="text-xs text-destructive">{errors.userId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Amount (৳ Taka)</Label>
            <Input type="number" step="0.01" {...register("amount")} />
            {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Method</Label>
            <Select defaultValue={payment.method || "cash"} onValueChange={(v) => setValue("method", (v as string) ?? undefined)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="bkash">bKash</SelectItem>
                <SelectItem value="nagad">Nagad</SelectItem>
                <SelectItem value="bank">Bank Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input type="date" {...register("date")} />
            {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Note (optional)</Label>
            <Input {...register("note")} placeholder="Payment note" />
          </div>
          <Button type="submit" className="w-full" disabled={updatePayment.isPending}>
            {updatePayment.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Update Payment
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
