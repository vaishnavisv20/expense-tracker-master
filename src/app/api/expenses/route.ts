import { auth } from '@/utils/auth';
import { prisma } from '@/utils/db';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { expenseSchema } from '@/lib/validation/schemas';

export async function GET() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const expenses = await prisma.expense.findMany({
        where: { userId: session.user.id },
        include: { category: true },
        orderBy: { date: 'desc' },
    });

    return NextResponse.json(expenses);
}

export async function POST(req: Request) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = expenseSchema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json(
            { error: 'Invalid input', issues: validation.error.issues },
            { status: 400 }
        );
    }

    const { amount, description, categoryId, date } = validation.data;

    // Verify the category belongs to the user
    const category = await prisma.category.findFirst({
        where: {
            id: categoryId,
            userId: session.user.id,
        },
    });

    if (!category) {
        return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
    }

    const expense = await prisma.expense.create({
        data: {
            amount,
            description,
            categoryId,
            date: new Date(date),
            userId: session.user.id,
        },
        include: { category: true },
    });

    return NextResponse.json(expense);
}
