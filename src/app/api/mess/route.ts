import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError, isValidMessName } from '@/lib/api-utils';

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    if (!user.messId) throw new ApiError('You do not belong to a mess', 400);

    const { name } = await req.json();
    const messName = (name || '').trim().toLowerCase();
    if (!messName) throw new ApiError('Mess name is required');
    if (!isValidMessName(messName)) {
      throw new ApiError('Mess name may only contain lowercase letters and single hyphens');
    }

    const existing = await prisma.mess.findUnique({ where: { name: messName } });
    if (existing && existing.id !== user.messId) {
      throw new ApiError('This mess name is already taken', 409);
    }

    const updated = await prisma.mess.update({
      where: { id: user.messId },
      data: { name: messName },
      select: { name: true },
    });

    return success({ messName: updated.name });
  } catch (err) {
    return handleError(err);
  }
}
