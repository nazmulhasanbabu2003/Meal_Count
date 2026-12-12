import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, handleError, requireMember } from '@/lib/api-utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ monthId: string }> }) {
  try {
    const { monthId } = await params;
    await requireMember(req, monthId);

    // Scope by monthId only — the month is the accounting period, so every
    // expense with this monthId counts toward the summary.
    const expenses = await prisma.expense.findMany({
      where: { monthId },
    });

    const summary: Record<string, number> = { bazaar: 0, utility: 0, gas: 0, cooking: 0, wifi: 0, current: 0, total: 0 };
    expenses.forEach(e => {
      const amount = Number(e.amount);
      summary[e.category] = (summary[e.category] || 0) + amount;
      summary.total += amount;
    });

    return success(summary);
  } catch (err) {
    return handleError(err);
  }
}
