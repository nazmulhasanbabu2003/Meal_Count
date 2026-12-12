import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string; memberId: string }> }) {
  try {
    const { monthId, memberId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { rent } = await req.json();

    const existing = await prisma.monthMember.findUnique({
      where: { monthId_userId: { monthId, userId: memberId } },
    });
    if (!existing) throw new ApiError('Member not found in month', 404);

    const updated = await prisma.monthMember.update({
      where: { monthId_userId: { monthId, userId: memberId } },
      data: { rent },
    });

    const memberInfo = await prisma.user.findUnique({ where: { id: memberId }, select: { name: true } });
    await logActivity(monthId, user.id, 'update', 'rent', `Updated rent to ৳${rent} for ${memberInfo?.name || 'member'}`, { memberId, rent });

    return success(updated);
  } catch (err) {
    return handleError(err);
  }
}
