import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const members = await prisma.monthMember.findMany({
      where: { monthId },
      include: { user: { select: { id: true, name: true, phone: true, email: true, role: true } } },
      orderBy: { user: { name: 'asc' } },
    });

    const meals = await prisma.meal.findMany({
      where: { monthId },
    });

    const mealsByUser: Record<string, { total_breakfast: number; total_lunch: number; total_dinner: number }> = {};
    meals.forEach(m => {
      if (!mealsByUser[m.userId]) mealsByUser[m.userId] = { total_breakfast: 0, total_lunch: 0, total_dinner: 0 };
      if (m.breakfast) mealsByUser[m.userId].total_breakfast += Number(m.breakfastQty);
      if (m.lunch) mealsByUser[m.userId].total_lunch += Number(m.lunchQty);
      if (m.dinner) mealsByUser[m.userId].total_dinner += Number(m.dinnerQty);
    });

    const result = members.map(mm => {
      const summary = mealsByUser[mm.userId] || { total_breakfast: 0, total_lunch: 0, total_dinner: 0 };
      return {
        user_id: mm.user.id,
        user_name: mm.user.name,
        user_phone: mm.user.phone,
        user_email: mm.user.email,
        user_role: mm.user.role,
        total_breakfast: summary.total_breakfast,
        total_lunch: summary.total_lunch,
        total_dinner: summary.total_dinner,
        total_meals: summary.total_breakfast + summary.total_lunch + summary.total_dinner,
      };
    });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
