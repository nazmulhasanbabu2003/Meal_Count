import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/db';
import { success, handleError, ApiError, setTokenCookie } from '@/lib/api-utils';

export async function POST(req: NextRequest) {
  try {
    const { identifier, password } = await req.json();

    if (!identifier || !password) throw new ApiError('Identifier and password are required');

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { phone: identifier }] },
      include: { mess: { select: { name: true } } },
    });
    if (!user) throw new ApiError('Invalid credentials', 401);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new ApiError('Invalid credentials', 401);

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: 60 * 60 * 24 * 7 });

    const { password: _, avatarUrl, createdAt, updatedAt, mess, ...rest } = user;
    const userData = { ...rest, avatar_url: avatarUrl, created_at: createdAt, updated_at: updatedAt, messName: mess?.name ?? null };
    const response = success({ user: userData, token });
    return setTokenCookie(response, token);
  } catch (err) {
    return handleError(err);
  }
}
