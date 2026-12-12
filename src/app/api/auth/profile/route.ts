import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth } from '@/lib/api-utils';

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const { name, phone } = await req.json();

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
      },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, role: true },
    });

    return success({ ...updated, avatar_url: updated.avatarUrl, avatarUrl: undefined });
  } catch (err) {
    return handleError(err);
  }
}
