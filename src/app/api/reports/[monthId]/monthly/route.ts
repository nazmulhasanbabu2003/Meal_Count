import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const month = parseInt(req.nextUrl.searchParams.get('month')!);
    const year = parseInt(req.nextUrl.searchParams.get('year')!);

    // All expenses/meals/payments are scoped to the month by monthId. The month
    // is the accounting period, so we don't further filter by calendar date.
    const [expenses, activeCount, memberData] = await Promise.all([
      prisma.expense.findMany({
        where: { monthId },
      }),
      prisma.monthMember.count({ where: { monthId, isActive: true } }),
      prisma.monthMember.findMany({
        where: { monthId },
        include: {
          user: { select: { id: true, name: true, phone: true, email: true, role: true } },
        },
      }),
    ]);

    let totalBazaar = 0, totalUtility = 0, totalGas = 0, totalCooking = 0, totalWifi = 0, totalCurrent = 0;
    expenses.forEach(e => {
      const amount = Number(e.amount);
      switch (e.category) {
        case 'bazaar': totalBazaar += amount; break;
        case 'utility': totalUtility += amount; break;
        case 'gas': totalGas += amount; break;
        case 'cooking': totalCooking += amount; break;
        case 'wifi': totalWifi += amount; break;
        case 'current': totalCurrent += amount; break;
      }
    });

    const meals = await prisma.meal.findMany({
      where: { monthId },
    });

    const mealsByUser: Record<string, { breakfasts: number; lunches: number; dinners: number; totalMeals: number }> = {};
    meals.forEach(m => {
      if (!mealsByUser[m.userId]) mealsByUser[m.userId] = { breakfasts: 0, lunches: 0, dinners: 0, totalMeals: 0 };
      const u = mealsByUser[m.userId];
      if (m.breakfast) { const qty = Number(m.breakfastQty); u.breakfasts += qty; u.totalMeals += qty; }
      if (m.lunch) { const qty = Number(m.lunchQty); u.lunches += qty; u.totalMeals += qty; }
      if (m.dinner) { const qty = Number(m.dinnerQty); u.dinners += qty; u.totalMeals += qty; }
    });

    const payments = await prisma.payment.findMany({
      where: { monthId },
    });
    const paymentsByUser: Record<string, number> = {};
    payments.forEach(p => {
      paymentsByUser[p.userId] = (paymentsByUser[p.userId] || 0) + Number(p.amount);
    });

    const totalGroupMeals = Object.values(mealsByUser).reduce((sum, u) => sum + u.totalMeals, 0);
    const costPerMeal = totalGroupMeals > 0 ? totalBazaar / totalGroupMeals : 0;
    const sharedCostPerMember = activeCount > 0 ? (totalUtility + totalGas + totalCooking + totalWifi + totalCurrent) / activeCount : 0;

    const members = memberData.map(mm => {
      const userMeals = mealsByUser[mm.userId] || { breakfasts: 0, lunches: 0, dinners: 0, totalMeals: 0 };
      const mealCost = userMeals.totalMeals * costPerMeal;
      const rent = Number(mm.rent);
      const totalPaid = paymentsByUser[mm.userId] || 0;
      const totalBill = mealCost + (mm.isActive ? sharedCostPerMember : 0) + rent;
      const balance = totalPaid - totalBill;

      return {
        userId: mm.user.id,
        name: mm.user.name,
        phone: mm.user.phone,
        email: mm.user.email,
        role: mm.user.role,
        isActive: mm.isActive,
        breakfasts: userMeals.breakfasts,
        lunches: userMeals.lunches,
        dinners: userMeals.dinners,
        totalMeals: userMeals.totalMeals,
        mealCost: Math.round(mealCost * 100) / 100,
        sharedCost: mm.isActive ? Math.round(sharedCostPerMember * 100) / 100 : 0,
        rent,
        totalBill: Math.round(totalBill * 100) / 100,
        totalPaid,
        balance: Math.round(balance * 100) / 100,
      };
    });

    return success({
      month,
      year,
      summary: {
        totalBazaar,
        totalUtility,
        totalGas,
        totalCooking,
        totalWifi,
        totalCurrent,
        totalExpenses: totalBazaar + totalUtility + totalGas + totalCooking + totalWifi + totalCurrent,
        totalGroupMeals,
        costPerMeal: Math.round(costPerMeal * 100) / 100,
        sharedCostPerMember: Math.round(sharedCostPerMember * 100) / 100,
        activeMembers: activeCount,
      },
      members,
    });
  } catch (err) {
    return handleError(err);
  }
}
