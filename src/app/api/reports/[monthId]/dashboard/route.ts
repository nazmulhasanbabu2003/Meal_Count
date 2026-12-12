import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember, toSnake } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    // Use the month record for the label instead of "now" — the dashboard is
    // for the month being viewed, which may differ from the current calendar month.
    const monthRecord = await prisma.month.findUnique({
      where: { id: monthId },
      select: { month: true, year: true },
    });
    const month = monthRecord?.month ?? new Date().getMonth() + 1;
    const year = monthRecord?.year ?? new Date().getFullYear();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    const [expenses, todayMeals, memberCount, payments, overallMeals, recentExpenses] = await Promise.all([
      // Scope by monthId — all expenses/payments for this month count.
      prisma.expense.findMany({
        where: { monthId },
      }),
      prisma.meal.findMany({
        where: { monthId, date: { gte: today, lte: todayEnd } },
      }),
      prisma.monthMember.groupBy({
        by: ['monthId'],
        where: { monthId },
        _count: { _all: true },
      }).then(async () => {
        const total = await prisma.monthMember.count({ where: { monthId } });
        const active = await prisma.monthMember.count({ where: { monthId, isActive: true } });
        return { total, active };
      }),
      prisma.payment.findMany({
        where: { monthId },
      }),
      prisma.meal.findMany({
        where: { monthId },
      }),
      prisma.expense.findMany({
        where: { monthId },
        include: { adder: { select: { name: true, phone: true, email: true } } },
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: 5,
      }),
    ]);

    let totalExpenses = 0, totalBazaar = 0;
    expenses.forEach(e => {
      const amount = Number(e.amount);
      totalExpenses += amount;
      if (e.category === 'bazaar') totalBazaar += amount;
    });

    let todayBreakfasts = 0, todayLunches = 0, todayDinners = 0;
    todayMeals.forEach(m => {
      if (m.breakfast) todayBreakfasts += Number(m.breakfastQty);
      if (m.lunch) todayLunches += Number(m.lunchQty);
      if (m.dinner) todayDinners += Number(m.dinnerQty);
    });

    let overallBreakfasts = 0, overallLunches = 0, overallDinners = 0;
    overallMeals.forEach(m => {
      if (m.breakfast) overallBreakfasts += Number(m.breakfastQty);
      if (m.lunch) overallLunches += Number(m.lunchQty);
      if (m.dinner) overallDinners += Number(m.dinnerQty);
    });

    const totalPayments = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    const recentExpensesResult = recentExpenses.map(e => {
      const { adder, ...rest } = e;
      return {
        ...toSnake(rest),
        added_by_name: adder.name,
        added_by_phone: adder.phone,
        added_by_email: adder.email,
      };
    });

    return success({
      currentMonth: { month, year },
      totalExpenses,
      totalBazaar,
      todayMeals: { breakfasts: todayBreakfasts, lunches: todayLunches, dinners: todayDinners },
      overallMeals: { breakfasts: overallBreakfasts, lunches: overallLunches, dinners: overallDinners },
      members: memberCount,
      totalPayments,
      recentExpenses: recentExpensesResult,
    });
  } catch (err) {
    return handleError(err);
  }
}
