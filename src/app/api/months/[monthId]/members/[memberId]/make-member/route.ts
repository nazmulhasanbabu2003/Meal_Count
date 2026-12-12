import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string; memberId: string }> }) {
  try {
    const { monthId, memberId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    // The member must belong to this month (tenant-safe: month was verified above).
    const membership = await prisma.monthMember.findUnique({
      where: { monthId_userId: { monthId, userId: memberId } },
    });
    if (!membership) throw new ApiError('Member not found in month', 404);

    const target = await prisma.user.findUnique({ where: { id: memberId }, select: { name: true, role: true } });
    if (!target) throw new ApiError('Member not found', 404);
    if (target.role !== 'admin') throw new ApiError('Member is already a regular member');

    // A month must always keep at least one admin, so the last admin can't be demoted.
    const adminCount = await prisma.monthMember.count({
      where: { monthId, user: { role: 'admin' } },
    });
    if (adminCount <= 1) {
      throw new ApiError('Cannot demote the only admin. Promote another member to admin first.');
    }

    await prisma.user.update({ where: { id: memberId }, data: { role: 'member' } });

    await logActivity(monthId, user.id, 'update', 'member', `Changed ${target.name} to member`, { memberId });

    return success({ id: memberId, role: 'member' });
  } catch (err) {
    return handleError(err);
  }
}
