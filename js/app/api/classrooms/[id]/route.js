import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET(_req, context) {
    const { params } = context;
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const classroom = await prisma.classroom.findUnique({
        where: { id },
        include: { memberships: { include: { user: true } } },
    });
    if (!classroom)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const membership = await prisma.membership.findFirst({ where: { userId: user.id, classroomId: id } });
    if (!membership)
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    // return classroom details including joinCode and member emails
    const members = classroom.memberships.map((m) => ({
        id: m.id,
        userId: m.userId,
        email: m.user.email,
        role: m.role,
        joinedAt: m.joinedAt,
    }));
    return NextResponse.json({
        classroom: { id: classroom.id, name: classroom.name, joinCode: classroom.joinCode, createdAt: classroom.createdAt },
        members,
        currentUserRole: membership.role,
    });
}
