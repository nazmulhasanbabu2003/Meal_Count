import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { json, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ monthId: string; memberId: string }> }) {
  try {
    const { monthId, memberId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const memberInfo = await prisma.user.findUnique({ where: { id: memberId }, select: { name: true, role: true, phone: true, email: true } });

    // A month must always keep at least one admin. If the member being removed
    // is an admin, block the removal when they are the last admin in the month —
    // promote another member to admin first.
    if (memberInfo?.role === 'admin') {
      const adminCount = await prisma.monthMember.count({
        where: { monthId, user: { role: 'admin' } },
      });
      if (adminCount <= 1) {
        throw new ApiError('Cannot remove the only admin. Promote another member to admin first.');
      }
    }

    // Remove the member and wipe all of their history for this month (meals,
    // payments, and expenses they added) so that re-adding them starts fresh.
    await prisma.$transaction([
      prisma.meal.deleteMany({ where: { monthId, userId: memberId } }),
      prisma.payment.deleteMany({ where: { monthId, userId: memberId } }),
      prisma.expense.deleteMany({ where: { monthId, addedBy: memberId } }),
      prisma.monthMember.deleteMany({ where: { monthId, userId: memberId } }),
    ]);

    const removedContact = memberInfo?.phone || memberInfo?.email;
    await logActivity(monthId, user.id, 'delete', 'member', `Removed member ${memberInfo?.name || 'unknown'}${removedContact ? ` (${removedContact})` : ''}`, { memberId });

    return json({ success: true, message: 'Member removed' });
  } catch (err) {
    return handleError(err);
  }
}
