import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, ApiError } from '@/lib/api-utils';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    // Only users belonging to the same mess are visible.
    const users = await prisma.user.findMany({
      where: { messId: user.messId },
      select: { id: true, name: true, email: true, phone: true, avatarUrl: true, role: true, isActive: true },
      orderBy: { name: 'asc' },
    });
    return success(users.map(u => ({ ...u, avatar_url: u.avatarUrl, avatarUrl: undefined })));
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Only admin can create members', 403);

    const { name, email, password, phone, role } = await req.json();
    if (!email && !phone) throw new ApiError('Email or phone number is required');
    if (!password || password.length < 6) throw new ApiError('Password must be at least 6 characters');

    const memberRole = role === 'admin' ? 'admin' : 'member';

    if (email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new ApiError('Email already registered', 409);
    }
    if (phone) {
      const existing = await prisma.user.findUnique({ where: { phone } });
      if (existing) throw new ApiError('Phone number already registered', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    // New users join the creating admin's mess.
    const newUser = await prisma.user.create({
      data: { name, email: email || null, password: hashedPassword, phone: phone || null, role: memberRole, messId: user.messId },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    return success(newUser, 201);
  } catch (err) {
    return handleError(err);
  }
}
