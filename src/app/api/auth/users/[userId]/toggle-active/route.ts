import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError } from '@/lib/api-utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  try {
    const { userId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    if (userId === user.id) throw new ApiError('You cannot disable your own account');

    // Only users within the admin's own mess can be toggled.
    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isActive: true, messId: true },
    });
    if (!target || target.messId !== user.messId) throw new ApiError('Member not found', 404);

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !target.isActive },
      select: { id: true, isActive: true },
    });

    return success(updated);
  } catch (err) {
    return handleError(err);
  }
}
