import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMember, requireMonthOpen, ApiError, logActivity, toSnake } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const contentType = req.headers.get('content-type') || '';
    let category: string, amount: number, description: string | null, date: string;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      category = formData.get('category') as string;
      amount = parseFloat(formData.get('amount') as string);
      description = (formData.get('description') as string) || null;
      date = formData.get('date') as string;
    } else {
      const body = await req.json();
      category = body.category;
      amount = body.amount;
      description = body.description || null;
      date = body.date;
    }

    const expenseDate = new Date(date + 'T00:00:00.000Z');

    const expense = await prisma.expense.create({
      data: { monthId, addedBy: user.id, category, amount, description, date: expenseDate },
      include: { adder: { select: { name: true, phone: true, email: true, role: true } } },
    });

    const { adder, ...expenseData } = expense;
    const result = {
      ...toSnake(expenseData),
      added_by_name: adder.name,
      added_by_phone: adder.phone,
      added_by_email: adder.email,
      added_by_role: adder.role,
    };

    await logActivity(monthId, user.id, 'add', 'expense', `Added ${category} expense of ৳${amount}`, { expenseId: expense.id, category, amount, description, date });

    return success(result, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const sp = req.nextUrl.searchParams;
    const category = sp.get('category');

    // Expenses are scoped to a month by monthId. We intentionally do NOT filter
    // by calendar date range — an expense belongs to the month via its foreign
    // key, regardless of the exact date entered, so all of them must be listed.
    const where: Record<string, unknown> = { monthId };

    if (category) {
      where.category = category;
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: { adder: { select: { name: true, phone: true, email: true, role: true } } },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    const result = expenses.map(e => {
      const { adder, ...rest } = e;
      return {
        ...toSnake(rest),
        added_by_name: adder.name,
        added_by_phone: adder.phone,
        added_by_email: adder.email,
        added_by_role: adder.role,
      };
    });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
