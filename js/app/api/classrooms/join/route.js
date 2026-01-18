import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function POST(req) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const code = body?.code?.toString()?.trim()?.toUpperCase();
    if (!code)
        return NextResponse.json({ error: "Missing code" }, { status: 400 });
    const classroom = await prisma.classroom.findUnique({ where: { joinCode: code } });
    if (!classroom)
        return NextResponse.json({ error: "Classroom not found" }, { status: 404 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    // ensure not already a member
    const existing = await prisma.membership.findFirst({ where: { userId: user.id, classroomId: classroom.id } });
    if (existing)
        return NextResponse.json({ message: "Already a member" });
    const membership = await prisma.membership.create({
        data: { userId: user.id, classroomId: classroom.id, role: "MEMBER" },
    });
    return NextResponse.json({ membership });
}
