import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError } from '@/lib/api-utils';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const formData = await req.formData();
    const file = formData.get('avatar') as File | null;

    if (!file) throw new ApiError('No image file provided');

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = file.type || 'image/jpeg';
    const avatarUrl = `data:${mimeType};base64,${base64}`;

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, role: true },
    });

    return success({ ...updated, avatar_url: updated.avatarUrl, avatarUrl: undefined });
  } catch (err) {
    return handleError(err);
  }
}
