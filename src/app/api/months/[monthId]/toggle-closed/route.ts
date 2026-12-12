import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError, logActivity, serializeMonth } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);

    const existing = await prisma.month.findUnique({ where: { id: monthId } });
    if (!existing) throw new ApiError('Month not found', 404);

    const updated = await prisma.month.update({
      where: { id: monthId },
      data: {
        isClosed: !existing.isClosed,
        closedAt: existing.isClosed ? null : new Date(),
      },
    });

    const status = updated.isClosed ? 'closed' : 'reopened';
    await logActivity(monthId, user.id, 'update', 'month', `Month ${status}`, { isClosed: updated.isClosed });

    return success(serializeMonth(updated));
  } catch (err) {
    return handleError(err);
  }
}
