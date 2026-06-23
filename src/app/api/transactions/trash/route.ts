import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id, deletedAt: { not: null } },
    include: { category: true },
    orderBy: { deletedAt: "desc" },
  });

  return NextResponse.json(transactions);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();

  const existing = await prisma.transaction.findFirst({
    where: { id, userId: session.user.id, deletedAt: { not: null } },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const restored = await prisma.transaction.update({
    where: { id },
    data: { deletedAt: null },
    include: { category: true },
  });

  return NextResponse.json(restored);
}
