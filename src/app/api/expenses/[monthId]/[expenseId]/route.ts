import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, json, handleError, requireAuth, requireMonthOpen, ApiError, logActivity, toSnake } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string; expenseId: string }> }) {
  try {
    const { monthId, expenseId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { category, amount, description, date } = await req.json();

    const existing = await prisma.expense.findFirst({ where: { id: expenseId, monthId } });
    if (!existing) throw new ApiError('Expense not found', 404);

    const updated = await prisma.expense.update({
      where: { id: expenseId },
      data: {
        ...(category !== undefined && { category }),
        ...(amount !== undefined && { amount }),
        ...(description !== undefined && { description }),
        ...(date !== undefined && { date: new Date(date + 'T00:00:00.000Z') }),
      },
    });

    await logActivity(monthId, user.id, 'update', 'expense', `Updated expense to ${category || existing.category} ৳${amount || existing.amount}`, { expenseId, category, amount, date });

    return success(toSnake(updated));
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ monthId: string; expenseId: string }> }) {
  try {
    const { monthId, expenseId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const existing = await prisma.expense.findFirst({ where: { id: expenseId, monthId } });
    if (!existing) throw new ApiError('Expense not found', 404);

    await prisma.expense.delete({ where: { id: expenseId } });

    await logActivity(monthId, user.id, 'delete', 'expense', `Deleted ${existing.category} expense of ৳${existing.amount}`, { expenseId, category: existing.category, amount: Number(existing.amount) });

    return json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    return handleError(err);
  }
}
