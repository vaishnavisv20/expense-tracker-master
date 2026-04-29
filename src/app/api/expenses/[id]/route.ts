import { NextResponse } from "next/server";
import { prisma } from "@/utils/db";
import { auth } from "@/utils/auth";
import { headers } from "next/headers";
import { Prisma } from '@/generated/prisma/client';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const resolvedParams = await params;

  // First check if the expense exists and belongs to the user
  const expense = await prisma.expense.findUnique({
    where: { id: resolvedParams.id },
    select: { userId: true },
  });

  if (!expense) {
    return NextResponse.json({ error: "Expense not found" }, { status: 404 });
  }

  if (expense.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.expense.delete({
      where: { id: resolvedParams.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete expense error:', error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
