import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { DEFAULT_CATEGORIES } from "@/lib/constants/categories";
import { categorySchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  let categories = await prisma.category.findMany({
    where: { userId },
    orderBy: { name: "asc" },
  });

  if (categories.length === 0) {
    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map((cat) => ({
        ...cat,
        userId,
      })),
      skipDuplicates: true,
    });

    categories = await prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" },
    });
  }

  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const validation = categorySchema.safeParse(body);

  if (!validation.success) {
    return NextResponse.json(
      { error: "Invalid input", issues: validation.error.issues },
      { status: 400 }
    );
  }

  const { name, color } = validation.data;

  const category = await prisma.category.create({
    data: {
      name,
      color,
      userId: session.user.id,
    },
  });

  return NextResponse.json(category);
}
