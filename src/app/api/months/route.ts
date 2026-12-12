import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError, logActivity, serializeMonth } from '@/lib/api-utils';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Only admin can create months', 403);

    if (!user.messId) throw new ApiError('You must belong to a mess to create a month', 403);

    const { month, year, memberIds } = await req.json();
    if (!month || !year) throw new ApiError('Month and year are required');

    const existing = await prisma.month.findFirst({
      where: { month, year, messId: user.messId, deletedAt: null },
    });
    if (existing) throw new ApiError('This mess already has an entry for this period', 409);

    const newMonth = await prisma.$transaction(async (tx) => {
      const created = await tx.month.create({
        data: { month, year, createdBy: user.id, messId: user.messId! },
      });

      await tx.monthMember.create({ data: { monthId: created.id, userId: user.id } });

      if (memberIds && memberIds.length > 0) {
        // Disabled members are excluded — they get no access to newly created
        // months until an admin re-enables them.
        const activeMembers = await tx.user.findMany({
          where: { id: { in: memberIds }, isActive: true },
          select: { id: true },
        });
        for (const { id: userId } of activeMembers) {
          if (userId !== user.id) {
            await tx.monthMember.create({ data: { monthId: created.id, userId } });
          }
        }
      }

      return created;
    });

    const memberCount = await prisma.monthMember.count({ where: { monthId: newMonth.id } });

    return success({ ...serializeMonth(newMonth), member_count: memberCount, isAdmin: true }, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);

    // Admins see every month in their mess; members see only months they belong to.
    const where: Record<string, unknown> = { messId: user.messId, deletedAt: null };
    if (user.role !== 'admin') {
      where.members = { some: { userId: user.id } };
    }

    const months = await prisma.month.findMany({
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      include: { _count: { select: { members: true } } },
    });

    const result = months.map(m => ({
      ...serializeMonth(m),
      member_count: m._count.members,
      isAdmin: user.role === 'admin',
      _count: undefined,
    }));

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
