import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Only admin can manage meals', 403);
    await requireMonthOpen(monthId, user);

    const { date, breakfast, lunch, dinner, userId: targetUserId } = await req.json();
    const userId = targetUserId || user.id;
    const mealDate = new Date(date + 'T00:00:00.000Z');

    const result = await prisma.meal.upsert({
      where: { monthId_userId_date: { monthId, userId, date: mealDate } },
      create: { monthId, userId, date: mealDate, breakfast, lunch, dinner },
      update: { breakfast, lunch, dinner },
    });

    const userName = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
    const meals = [breakfast && 'breakfast', lunch && 'lunch', dinner && 'dinner'].filter(Boolean).join(', ');
    await logActivity(monthId, user.id, 'update', 'meal', `Updated meals (${meals || 'none'}) for ${userName?.name || 'member'} on ${date}`, { userId, date, breakfast, lunch, dinner });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
