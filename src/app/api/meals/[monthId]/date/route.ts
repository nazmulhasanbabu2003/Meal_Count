import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const date = req.nextUrl.searchParams.get('date');
    const mealDate = new Date(date + 'T00:00:00.000Z');

    const members = await prisma.monthMember.findMany({
      where: { monthId },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true, role: true } },
      },
      orderBy: { user: { name: 'asc' } },
    });

    const meals = await prisma.meal.findMany({
      where: { monthId, date: mealDate },
    });
    const mealMap = new Map(meals.map(m => [m.userId, m]));

    const result = members.map(mm => {
      const meal = mealMap.get(mm.userId);
      return {
        user_id: mm.user.id,
        user_name: mm.user.name,
        user_phone: mm.user.phone,
        user_email: mm.user.email,
        user_role: mm.user.role,
        is_active: mm.isActive,
        id: meal?.id ?? null,
        breakfast: meal?.breakfast ?? false,
        lunch: meal?.lunch ?? false,
        dinner: meal?.dinner ?? false,
        breakfast_qty: meal?.breakfastQty ?? 1,
        lunch_qty: meal?.lunchQty ?? 1,
        dinner_qty: meal?.dinnerQty ?? 1,
        month_id: monthId,
        date,
      };
    });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
