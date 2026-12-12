"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMonthStore } from "@/stores/month.store";
import {
  useExpenses,
  useExpenseSummary,
  useAddExpense,
  useUpdateExpense,
  useDeleteExpense,
} from "@/hooks/use-expenses";
import { useMonth } from "@/hooks/use-months";
import { PageLoader } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { CATEGORY_COLORS } from "@/lib/constants";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Trash2,
  Pencil,
  Receipt,
  Loader2,
  Paperclip,
  Image as ImageIcon,
  ShoppingCart,
  Zap,
  Flame,
  HandPlatter,
  Home,
  Calculator,
  Wifi,
  Plug,
} from "lucide-react";
import { format } from "date-fns";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StatCard } from "@/components/shared/stat-card";
import type { Expense, ExpenseCategory } from "@/types";
import { useRef } from "react";

const resolveUrl = (url: string) =>
  url.startsWith("data:") || url.startsWith("http") ? url : url;

const expenseSchema = z.object({
  category: z.enum(["bazaar", "utility", "gas", "cooking", "wifi", "current"]),
  amount: z.coerce
    .number()
    .refine((n) => Number.isFinite(n) && n !== 0, "Enter a non-zero amount"),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

// Input = raw form values (amount arrives as a string), Output = parsed/coerced values.
type ExpenseFormInput = z.input<typeof expenseSchema>;
type ExpenseForm = z.output<typeof expenseSchema>;

export default function ExpensesPage() {
  const { activeMonth } = useMonthStore();
  if (!activeMonth) return <PageLoader />;
  return (
    <ExpensesContent
      monthId={activeMonth.id}
      month={activeMonth.month}
      year={activeMonth.year}
      isAdmin={activeMonth.isAdmin === true}
      isClosed={activeMonth.is_closed === true}
    />
  );
}

function ExpensesContent({
  monthId,
  month,
  year,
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
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const {
    data: expenses,
    isLoading,
    isError,
    refetch,
  } = useExpenses(monthId, { month, year });

  // Fetch all expenses once on load and filter by category on the client so
  // switching tabs is instant and doesn't re-hit the API.
  const filteredExpenses =
    categoryFilter === "all"
      ? expenses
      : expenses?.filter((e) => e.category === categoryFilter);
  const { data: summary } = useExpenseSummary(monthId, month, year);
  const { data: monthData } = useMonth(monthId);
  const totalRent =
    monthData?.members?.reduce((sum, m) => sum + Number(m.rent), 0) ?? 0;
  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ExpenseFormInput, unknown, ExpenseForm>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { date: format(new Date(), "yyyy-MM-dd") },
  });

  const onSubmit = (data: ExpenseForm) => {
    addExpense.mutate(
      { monthId, ...data, receipt: receiptFile || undefined },
      {
        onSuccess: () => {
          setDialogOpen(false);
          reset();
          setReceiptFile(null);
        },
      },
    );
  };

  if (isLoading) return <PageLoader />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Expenses</h1>
        {isAdmin && !isClosed && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger render={<Button />}>
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Expense</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    onValueChange={(v) =>
                      setValue("category", v as ExpenseCategory)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bazaar">
                        Bazaar (Meal Market)
                      </SelectItem>
                      <SelectItem value="utility">Utility Bill</SelectItem>
                      <SelectItem value="gas">Gas Bill</SelectItem>
                      <SelectItem value="cooking">Cooking Bill</SelectItem>
                      <SelectItem value="wifi">Wifi Bill</SelectItem>
                      <SelectItem value="current">Current Bill</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className="text-xs text-destructive">
                      {errors.category.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Amount (৳ Taka)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register("amount")}
                  />
                  {errors.amount && (
                    <p className="text-xs text-destructive">
                      {errors.amount.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" {...register("date")} />
                  {errors.date && (
                    <p className="text-xs text-destructive">
                      {errors.date.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Textarea
                    placeholder="What was purchased?"
                    {...register("description")}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Receipt (optional)</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => receiptInputRef.current?.click()}
                    >
                      <Paperclip className="mr-2 h-4 w-4" />
                      {receiptFile ? receiptFile.name : "Attach receipt"}
                    </Button>
                    {receiptFile && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setReceiptFile(null)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={(e) =>
                      setReceiptFile(e.target.files?.[0] || null)
                    }
                    className="hidden"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={addExpense.isPending}
                >
                  {addExpense.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Add Expense
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Bazaar"
            value={summary.bazaar}
            suffix="৳"
            icon={ShoppingCart}
          />
          <StatCard
            title="Utility"
            value={summary.utility}
            suffix="৳"
            icon={Zap}
          />
          <StatCard title="Gas" value={summary.gas} suffix="৳" icon={Flame} />
          <StatCard
            title="Cooking"
            value={summary.cooking}
            suffix="৳"
            icon={HandPlatter}
          />
          <StatCard title="Wifi" value={summary.wifi} suffix="৳" icon={Wifi} />
          <StatCard
            title="Current"
            value={summary.current}
            suffix="৳"
            icon={Plug}
          />
          <StatCard
            title="House Rent"
            value={totalRent}
            suffix="৳"
            icon={Home}
          />
          <StatCard
            title="Total"
            value={summary.total + totalRent}
            suffix="৳"
            icon={Calculator}
            className="border-primary"
          />
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {["all", "bazaar", "utility", "gas", "cooking", "wifi", "current"].map((cat) => (
          <Button
            key={cat}
            variant={categoryFilter === cat ? "default" : "outline"}
            size="sm"
            onClick={() => setCategoryFilter(cat)}
            className="capitalize"
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Expenses Table */}
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pb-4 pl-6">Date</TableHead>
                <TableHead className="pb-4">Category</TableHead>
                <TableHead className="pb-4">Description</TableHead>
                <TableHead className="pb-4">Added By</TableHead>
                <TableHead
                  className={`text-right pb-4 ${isAdmin && !isClosed ? "" : "pr-6"}`}
                >
                  Amount
                </TableHead>
                {isAdmin && !isClosed && (
                  <TableHead className="w-12 pb-4 pr-6"></TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses && filteredExpenses.length > 0 ? (
                filteredExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="pl-6">
                      {format(new Date(expense.date), "MMM dd")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={CATEGORY_COLORS[expense.category]}
                        variant="secondary"
                      >
                        {expense.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] whitespace-normal break-words">
                      <div className="flex items-center gap-2">
                        <span>{expense.description || "—"}</span>
                        {expense.receipt_url && (
                          <a
                            href={resolveUrl(expense.receipt_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View receipt"
                          >
                            <ImageIcon className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          {expense.added_by_name}
                          <Badge
                            variant={
                              expense.added_by_role === "admin"
                                ? "default"
                                : "secondary"
                            }
                            className="text-[10px] px-1.5 py-0"
                          >
                            {expense.added_by_role === "admin"
                              ? "Admin"
                              : "Member"}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          {expense.added_by_phone ||
                            expense.added_by_email ||
                            ""}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${isAdmin && !isClosed ? "" : "pr-6"}`}
                    >
                      {expense.amount}৳
                    </TableCell>
                    {isAdmin && !isClosed && (
                      <TableCell className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditingExpense(expense)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeleteTarget(expense.id)}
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
                      icon={Receipt}
                      title="No expenses"
                      description="Add your first expense to get started"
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
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Expense"
        description="Are you sure you want to delete this expense? This action cannot be undone."
        onConfirm={() => {
          if (deleteTarget) {
            deleteExpense.mutate(
              { monthId, expenseId: deleteTarget },
              { onSuccess: () => setDeleteTarget(null) },
            );
          }
        }}
        isPending={deleteExpense.isPending}
      />

      {editingExpense && (
        <EditExpenseDialog
          expense={editingExpense}
          monthId={monthId}
          open={!!editingExpense}
          onOpenChange={(open) => {
            if (!open) setEditingExpense(null);
          }}
          onSuccess={() => setEditingExpense(null)}
        />
      )}
    </div>
  );
}

function EditExpenseDialog({
  expense,
  monthId,
  open,
  onOpenChange,
  onSuccess,
}: {
  expense: Expense;
  monthId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const updateExpense = useUpdateExpense();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ExpenseFormInput, unknown, ExpenseForm>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: expense.category,
      amount: expense.amount,
      description: expense.description || "",
      date: expense.date.split("T")[0],
    },
  });

  const onSubmit = (data: ExpenseForm) => {
    updateExpense.mutate(
      { monthId, expenseId: expense.id, ...data },
      { onSuccess },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              defaultValue={expense.category}
              onValueChange={(v) => setValue("category", v as ExpenseCategory)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bazaar">Bazaar (Meal Market)</SelectItem>
                <SelectItem value="utility">Utility Bill</SelectItem>
                <SelectItem value="gas">Gas Bill</SelectItem>
                <SelectItem value="cooking">Cooking Bill</SelectItem>
                <SelectItem value="wifi">Wifi Bill</SelectItem>
                <SelectItem value="current">Current Bill</SelectItem>
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-xs text-destructive">
                {errors.category.message}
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
            <Label>Date</Label>
            <Input type="date" {...register("date")} />
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Description (optional)</Label>
            <Textarea {...register("description")} />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={updateExpense.isPending}
          >
            {updateExpense.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Update Expense
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
