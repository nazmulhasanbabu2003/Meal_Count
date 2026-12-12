import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string; memberId: string }> }) {
  try {
    const { monthId, memberId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const existing = await prisma.monthMember.findUnique({
      where: { monthId_userId: { monthId, userId: memberId } },
    });
    if (!existing) throw new ApiError('Member not found', 404);

    const updated = await prisma.monthMember.update({
      where: { monthId_userId: { monthId, userId: memberId } },
      data: { isActive: !existing.isActive },
    });

    const memberInfo = await prisma.user.findUnique({ where: { id: memberId }, select: { name: true } });
    const newStatus = updated.isActive ? 'active' : 'inactive';
    await logActivity(monthId, user.id, 'update', 'member', `Set ${memberInfo?.name || 'member'} to ${newStatus}`, { memberId, isActive: updated.isActive });

    return success(updated);
  } catch (err) {
    return handleError(err);
  }
}
