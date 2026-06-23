import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CATEGORIES } from "@/lib/constants";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let categories = await prisma.category.findMany({
    where: { OR: [{ userId: session.user.id }, { isDefault: true }] },
    orderBy: { name: "asc" },
  });

  if (categories.length === 0) {
    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true })),
      skipDuplicates: true,
    });
    categories = await prisma.category.findMany({
      where: { isDefault: true },
      orderBy: { name: "asc" },
    });
  }

  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, icon, color } = await req.json();
  if (!name || !icon || !color) {
    return NextResponse.json({ error: "name, icon, and color are required" }, { status: 400 });
  }

  const category = await prisma.category.create({
    data: { name: name.trim(), icon, color, userId: session.user.id, isDefault: false },
  });

  return NextResponse.json(category, { status: 201 });
}
