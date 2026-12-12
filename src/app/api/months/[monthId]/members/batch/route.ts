import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { json, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { memberIds } = await req.json();
    if (!memberIds || memberIds.length === 0) throw new ApiError('No members selected');

    // Only enabled members (in this admin's mess) can be added. Disabled members
    // stay out of the month until an admin re-enables them.
    const users = await prisma.user.findMany({
      where: { id: { in: memberIds }, isActive: true, messId: user.messId },
      select: { id: true, name: true, phone: true, email: true },
    });
    if (users.length === 0) throw new ApiError('Selected member(s) are disabled and cannot be added.');
    const activeIds = users.map(u => u.id);

    await prisma.$transaction(async (tx) => {
      for (const userId of activeIds) {
        const existing = await tx.monthMember.findUnique({
          where: { monthId_userId: { monthId, userId } },
        });
        if (!existing) {
          await tx.monthMember.create({ data: { monthId, userId } });
        }
      }
    });

    const names = users.map(u => {
      const contact = u.phone || u.email;
      return contact ? `${u.name} (${contact})` : u.name;
    }).join(', ');
    await logActivity(monthId, user.id, 'add', 'member', `Added ${activeIds.length} member(s): ${names}`, { memberIds: activeIds });

    return json({ success: true, message: `${activeIds.length} member(s) added` }, 201);
  } catch (err) {
    return handleError(err);
  }
}
