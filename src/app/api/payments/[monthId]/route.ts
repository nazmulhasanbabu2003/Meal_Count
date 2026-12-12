import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMember, requireMonthOpen, ApiError, logActivity, toSnake } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { userId, amount, method, note, date } = await req.json();

    const member = await prisma.monthMember.findUnique({
      where: { monthId_userId: { monthId, userId } },
    });
    if (!member) throw new ApiError('User is not a member of this month');

    const paymentDate = new Date(date + 'T00:00:00.000Z');

    const payment = await prisma.payment.create({
      data: { monthId, userId, amount, method: method || 'cash', note: note || null, date: paymentDate },
      include: { user: { select: { name: true, phone: true, email: true, role: true } } },
    });

    const { user: paymentUser, ...paymentData } = payment;
    const result = {
      ...toSnake(paymentData),
      user_name: paymentUser.name,
      user_phone: paymentUser.phone,
      user_email: paymentUser.email,
      user_role: paymentUser.role,
    };

    await logActivity(monthId, user.id, 'add', 'payment', `Recorded payment of ৳${amount} for ${payment.user.name}`, { paymentId: payment.id, userId, amount, method: method || 'cash', date });

    return success(result, 201);
  } catch (err) {
    return handleError(err);
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    const sp = req.nextUrl.searchParams;
    const userId = sp.get('userId');

    // Payments are scoped to a month by monthId. We intentionally do NOT filter
    // by calendar date range — a payment belongs to the month via its foreign
    // key, regardless of the exact date entered, so all of them must be listed.
    const where: Record<string, unknown> = { monthId };

    if (userId) {
      where.userId = userId;
    }

    const payments = await prisma.payment.findMany({
      where,
      include: { user: { select: { name: true, phone: true, email: true, role: true } } },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });

    const result = payments.map(p => {
      const { user: pUser, ...rest } = p;
      return {
        ...toSnake(rest),
        user_name: pUser.name,
        user_phone: pUser.phone,
        user_email: pUser.email,
        user_role: pUser.role,
      };
    });

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}
