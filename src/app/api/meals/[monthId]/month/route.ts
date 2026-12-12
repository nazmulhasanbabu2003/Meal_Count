import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember, toDateKey } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const meals = await prisma.meal.findMany({
      where: { monthId },
      include: { user: { select: { name: true } } },
      orderBy: [{ date: 'asc' }, { user: { name: 'asc' } }],
    });

    const result = meals.map(m => ({
      ...m,
      date: toDateKey(m.date),
      user_name: m.user.name,
      user: undefined,
    }));

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
