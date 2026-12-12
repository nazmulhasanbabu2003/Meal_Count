import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember, toDateKey } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const membersResult = await prisma.monthMember.findMany({
      where: { monthId },
      include: { user: { select: { id: true, name: true, phone: true, email: true, role: true } } },
      orderBy: { user: { name: 'asc' } },
    });

    const mealsResult = await prisma.meal.findMany({
      where: { monthId },
      orderBy: { date: 'asc' },
    });

    const mealMap: Record<string, Record<string, { breakfast: boolean; lunch: boolean; dinner: boolean; breakfast_qty: number; lunch_qty: number; dinner_qty: number }>> = {};
    mealsResult.forEach(m => {
      if (!mealMap[m.userId]) mealMap[m.userId] = {};
      // Use calendar-date components (not toISOString, which is UTC and shifts
      // the day) so the key matches the client's "yyyy-MM-dd" grid columns.
      const dateStr = toDateKey(m.date);
      mealMap[m.userId][dateStr] = {
        breakfast: m.breakfast,
        lunch: m.lunch,
        dinner: m.dinner,
        breakfast_qty: Number(m.breakfastQty) || 1,
        lunch_qty: Number(m.lunchQty) || 1,
        dinner_qty: Number(m.dinnerQty) || 1,
      };
    });

    const members = membersResult.map(mm => ({
      userId: mm.user.id,
      name: mm.user.name,
      phone: mm.user.phone,
      email: mm.user.email,
      role: mm.user.role,
      isActive: mm.isActive,
      meals: mealMap[mm.userId] || {},
    }));

    return success({ members });
  } catch (err) {
    return handleError(err);
  }
}
