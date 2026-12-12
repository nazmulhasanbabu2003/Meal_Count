import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/db';
import { success, handleError, ApiError, setTokenCookie, isValidMessName } from '@/lib/api-utils';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, phone, messName } = await req.json();

    if (!name || !password) throw new ApiError('Name and password are required');
    if (!email && !phone) throw new ApiError('Email or phone number is required');
    if (password.length < 6) throw new ApiError('Password must be at least 6 characters');

    const mess = (messName || '').trim().toLowerCase();
    if (!mess) throw new ApiError('Mess name is required');
    if (!isValidMessName(mess)) throw new ApiError('Mess name may only contain lowercase letters and hyphens');

    if (email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) throw new ApiError('Email already registered', 409);
    }
    if (phone) {
      const existing = await prisma.user.findUnique({ where: { phone } });
      if (existing) throw new ApiError('Phone number already registered', 409);
    }

    const existingMess = await prisma.mess.findUnique({ where: { name: mess } });
    if (existingMess) throw new ApiError('This mess name is already taken', 409);

    const hashedPassword = await bcrypt.hash(password, 12);

    // Every registrant is the admin of a brand-new mess. Create the user and
    // the mess together, then link them.
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { name, email: email || null, password: hashedPassword, phone: phone || null, role: 'admin' },
      });
      const newMess = await tx.mess.create({ data: { name: mess } });
      await tx.user.update({ where: { id: created.id }, data: { messId: newMess.id } });
      return { id: created.id, name: created.name, email: created.email, phone: created.phone, role: 'admin', messName: newMess.name };
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: 60 * 60 * 24 * 7 });

    const response = success({ user, token }, 201);
    return setTokenCookie(response, token);
  } catch (err) {
    return handleError(err);
  }
}
