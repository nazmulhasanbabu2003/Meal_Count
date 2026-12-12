import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { success, handleError, requireAuth, requireMonthOpen, ApiError, logActivity } from '@/lib/api-utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);
    await requireMonthOpen(monthId, user);

    const { name, email, password, phone } = await req.json();

    const result = await prisma.$transaction(async (tx) => {
      const existing = email ? await tx.user.findUnique({ where: { email } }) : null;
      let userId: string;

      if (existing) {
        if (!existing.isActive) throw new ApiError('This member is disabled. Enable them before adding.', 403);
        userId = existing.id;
        const alreadyMember = await tx.monthMember.findUnique({
          where: { monthId_userId: { monthId, userId } },
        });
        if (alreadyMember) throw new ApiError('This user is already a member of this month', 409);
      } else {
        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = await tx.user.create({
          data: { name, email, password: hashedPassword, phone: phone || null },
        });
        userId = newUser.id;
      }

      await tx.monthMember.create({ data: { monthId, userId } });
      return userId;
    });

    const member = await prisma.monthMember.findUnique({
      where: { monthId_userId: { monthId, userId: result } },
      include: { user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true } } },
    });

    const contact = phone || email;
    await logActivity(monthId, user.id, 'add', 'member', `Added member ${name}${contact ? ` (${contact})` : ''}`, { userId: result, name, email });

    return success({
      id: member!.user.id,
      name: member!.user.name,
      email: member!.user.email,
      phone: member!.user.phone,
      avatar_url: member!.user.avatarUrl,
      rent: member!.rent,
      isActive: member!.isActive,
      addedAt: member!.addedAt,
    }, 201);
  } catch (err) {
    return handleError(err);
  }
}
