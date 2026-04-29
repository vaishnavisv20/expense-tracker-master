import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Use aggregation for better performance
  const [totalResult, monthResult, categoryResult] = await Promise.all([
    // Total spent
    prisma.expense.aggregate({
      where: { userId },
      _sum: { amount: true },
      _count: true,
    }),
    // Current month
    prisma.expense.aggregate({
      where: {
        userId,
        date: { gte: currentMonthStart },
      },
      _sum: { amount: true },
    }),
    // By category
    prisma.expense.groupBy({
      by: ['categoryId'],
      where: { userId },
      _sum: { amount: true },
    }),
  ]);

  const totalSpent = totalResult._sum.amount || 0;
  const currentMonthTotal = monthResult._sum.amount || 0;
  const transactionCount = totalResult._count;

  // Fetch category details for chart data
  const categoryIds = categoryResult.map(c => c.categoryId).filter((id): id is string => id !== null);
  const categories = await prisma.category.findMany({
    where: {
      id: { in: categoryIds },
    },
    select: { id: true, name: true, color: true },
  });

  const categoryMap = new Map(categories.map(c => [c.id, c]));

  const chartData = categoryResult
    .filter((item): item is { categoryId: string; _sum: { amount: number | null } } => item.categoryId !== null)
    .map(item => {
      const category = categoryMap.get(item.categoryId);
      if (!category) return null;
      return {
        name: category.name,
        value: item._sum.amount || 0,
        fill: category.color,
      };
    })
    .filter((item): item is { name: string; value: number; fill: string } => item !== null)
    .sort((a, b) => b.value - a.value);

  return NextResponse.json({
    totalSpent,
    currentMonthTotal,
    transactionCount,
    chartData,
  });
}
