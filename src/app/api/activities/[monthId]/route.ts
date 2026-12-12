import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember, toSnake } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const sp = req.nextUrl.searchParams;
    const limit = Math.min(parseInt(sp.get('limit') || '50'), 100);
    const offset = parseInt(sp.get('offset') || '0');

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where: { monthId },
        include: { user: { select: { name: true, phone: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.activityLog.count({ where: { monthId } }),
    ]);

    const result = logs.map(al => {
      const { user: alUser, ...rest } = al;
      return {
        ...toSnake(rest),
        user_name: alUser.name,
        user_phone: alUser.phone,
        user_email: alUser.email,
      };
    });

    return success({ logs: result, total });
  } catch (err) {
    return handleError(err);
  }
}
