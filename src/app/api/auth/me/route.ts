import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth } from '@/lib/api-utils';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);

    const result = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        mess: { select: { name: true } },
        monthMembers: {
          select: {
            month: {
              select: { id: true, month: true, year: true, createdBy: true },
            },
          },
        },
      },
    });

    const userData = {
      ...result,
      avatar_url: result?.avatarUrl,
      avatarUrl: undefined,
      created_at: result?.createdAt,
      createdAt: undefined,
      messName: result?.mess?.name ?? null,
      mess: undefined,
      months: result?.monthMembers.map(mm => ({
        monthId: mm.month.id,
        month: mm.month.month,
        year: mm.month.year,
        isAdmin: mm.month.createdBy === user.id,
      })) || null,
      monthMembers: undefined,
    };

    return success(userData);
  } catch (err) {
    return handleError(err);
  }
}
