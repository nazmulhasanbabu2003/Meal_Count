import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { json, handleError, requireAuth, ApiError } from '@/lib/api-utils';

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    const { currentPassword, newPassword } = await req.json();

    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true } });
    const isMatch = await bcrypt.compare(currentPassword, dbUser!.password);
    if (!isMatch) throw new ApiError('Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

    return json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    return handleError(err);
  }
}
