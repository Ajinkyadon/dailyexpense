import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id, date: { gte: start, lte: end }, deletedAt: null },
    include: { category: true },
  });

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum: number, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum: number, t) => sum + t.amount, 0);

  const totalUpi = transactions
    .filter((t) => t.type === "UPI")
    .reduce((sum: number, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense - totalUpi;

  // Daily spend for chart
  const dailyMap: Record<number, number> = {};
  for (let d = 1; d <= new Date(year, month, 0).getDate(); d++) dailyMap[d] = 0;
  transactions
    .filter((t) => t.type !== "INCOME")
    .forEach((t) => {
      const day = new Date(t.date).getDate();
      dailyMap[day] = (dailyMap[day] || 0) + t.amount;
    });
  const dailySpend = Object.entries(dailyMap).map(([day, amount]) => ({
    day: parseInt(day),
    amount,
  }));

  // Category breakdown
  const categoryMap: Record<string, { name: string; icon: string; color: string; amount: number }> = {};
  transactions
    .filter((t) => t.type !== "INCOME" && t.category)
    .forEach((t) => {
      const key = t.category!.name;
      if (!categoryMap[key]) {
        categoryMap[key] = { name: key, icon: t.category!.icon, color: t.category!.color, amount: 0 };
      }
      categoryMap[key].amount += t.amount;
    });
  const categoryBreakdown = Object.values(categoryMap).sort((a, b) => b.amount - a.amount);

  return NextResponse.json({
    totalIncome,
    totalExpense,
    totalUpi,
    balance,
    dailySpend,
    categoryBreakdown,
    transactionCount: transactions.length,
  });
}
