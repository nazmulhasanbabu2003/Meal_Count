import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, json, handleError, requireAuth, requireMember, ApiError, serializeMonth } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const { user } = await requireMember(req, monthId);

    const monthData = await prisma.month.findUnique({
      where: { id: monthId, deletedAt: null },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true, avatarUrl: true, role: true } },
          },
        },
      },
    });

    if (!monthData) throw new ApiError('Month not found', 404);

    const result = {
      ...serializeMonth(monthData),
      members: monthData.members.map(mm => ({
        id: mm.user.id,
        name: mm.user.name,
        email: mm.user.email,
        phone: mm.user.phone,
        avatar_url: mm.user.avatarUrl,
        role: mm.user.role,
        rent: mm.rent,
        isActive: mm.isActive,
        addedAt: mm.addedAt,
      })),
      userRole: user.role,
    };

    return success(result);
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);

    const { month, year } = await req.json();
    const updated = await prisma.month.update({
      where: { id: monthId },
      data: {
        ...(month !== undefined && { month }),
        ...(year !== undefined && { year }),
      },
    });

    return success(serializeMonth(updated));
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    const user = await requireAuth(req);
    if (user.role !== 'admin') throw new ApiError('Admin access required', 403);

    const result = await prisma.month.updateMany({
      where: { id: monthId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    if (result.count === 0) throw new ApiError('Month not found', 404);

    return json({ success: true, message: 'Month deleted successfully' });
  } catch (err) {
    return handleError(err);
  }
}
