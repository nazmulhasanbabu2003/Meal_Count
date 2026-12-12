import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const { user } = await requireMember(req, monthId);

    const sp = req.nextUrl.searchParams;
    const targetUserId = sp.get('userId') || user.id;

    const meals = await prisma.meal.findMany({
      where: {
        monthId,
        userId: targetUserId,
      },
    });

    let total_breakfast = 0, total_lunch = 0, total_dinner = 0;
    meals.forEach(m => {
      if (m.breakfast) total_breakfast += Number(m.breakfastQty);
      if (m.lunch) total_lunch += Number(m.lunchQty);
      if (m.dinner) total_dinner += Number(m.dinnerQty);
    });

    return success({
      total_breakfast,
      total_lunch,
      total_dinner,
      total_meals: total_breakfast + total_lunch + total_dinner,
    });
  } catch (err) {
    return handleError(err);
  }
}
