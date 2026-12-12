import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Only admin can manage meals', 403);
    await requireMonthOpen(monthId, user);

    const { date, mealType, quantity, userId: targetUserId } = await req.json();
    const userId = targetUserId || user.id;
    const qty = quantity != null ? Math.max(0, parseFloat(quantity)) : 0;
    const isOn = qty > 0;

    const mealDate = new Date(date + 'T00:00:00.000Z');

    const mealData: Record<string, unknown> = {
      [mealType]: isOn,
      [`${mealType}Qty`]: qty,
    };

    const result = await prisma.meal.upsert({
      where: { monthId_userId_date: { monthId, userId, date: mealDate } },
      create: { monthId, userId, date: mealDate, ...mealData },
      update: mealData,
    });

    const userName = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    await logActivity(monthId, user.id, 'update', 'meal', `${isOn ? 'Added' : 'Removed'} ${qty > 1 ? qty + ' ' : ''}${mealType} for ${userName?.name || 'member'} on ${date}`, { userId, date, mealType, quantity: qty });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
