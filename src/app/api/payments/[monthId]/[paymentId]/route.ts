import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, json, handleError, requireAuth, requireMonthOpen, ApiError, logActivity, toSnake } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string; paymentId: string }> }) {
  try {
    const { monthId, paymentId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { userId, amount, method, note, date } = await req.json();

    const existing = await prisma.payment.findFirst({ where: { id: paymentId, monthId } });
    if (!existing) throw new ApiError('Payment not found', 404);

    // If the member is being changed, verify the new user belongs to this month.
    if (userId !== undefined && userId !== existing.userId) {
      const member = await prisma.monthMember.findUnique({
        where: { monthId_userId: { monthId, userId } },
      });
      if (!member) throw new ApiError('User is not a member of this month');
    }

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        ...(userId !== undefined && { userId }),
        ...(amount !== undefined && { amount }),
        ...(method !== undefined && { method }),
        ...(note !== undefined && { note: note || null }),
        ...(date !== undefined && { date: new Date(date + 'T00:00:00.000Z') }),
      },
    });

    await logActivity(monthId, user.id, 'update', 'payment', `Updated payment to ৳${amount ?? existing.amount}`, { paymentId, userId, amount, method, date });

    return success(toSnake(updated));
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ monthId: string; paymentId: string }> }) {
  try {
    const { monthId, paymentId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const existing = await prisma.payment.findFirst({ where: { id: paymentId, monthId } });
    if (!existing) throw new ApiError('Payment not found', 404);

    await prisma.payment.delete({ where: { id: paymentId } });

    await logActivity(monthId, user.id, 'delete', 'payment', `Deleted payment of ৳${existing.amount}`, { paymentId, amount: Number(existing.amount) });

    return json({ success: true, message: 'Payment deleted' });
  } catch (err) {
    return handleError(err);
  }
}
