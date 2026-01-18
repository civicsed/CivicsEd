import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET() {
    const session = (await getServerSession(authOptions));
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const memberships = await prisma.membership.findMany({
        where: { userId: user.id },
        include: { classroom: true },
    });
    const results = memberships.map((m) => ({
        classroom: {
            id: m.classroom.id,
            name: m.classroom.name,
            createdAt: m.classroom.createdAt,
            joinCode: m.classroom.joinCode,
        },
        role: m.role,
        joinedAt: m.joinedAt,
    }));
    return NextResponse.json(results);
}
export async function POST(req) {
    const session = (await getServerSession(authOptions));
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const name = body?.name?.toString()?.trim();
    if (!name)
        return NextResponse.json({ error: "Missing name" }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    // generate a short, human-friendly join code and ensure uniqueness
    const makeCode = () => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let out = "";
        for (let i = 0; i < 6; i++)
            out += chars[Math.floor(Math.random() * chars.length)];
        return out;
    };
    let joinCode = makeCode();
    for (let i = 0; i < 6; i++) {
        const exists = await prisma.classroom.findUnique({ where: { joinCode } });
        if (!exists)
            break;
        joinCode = makeCode();
    }
    const classroom = await prisma.classroom.create({ data: { name, joinCode } });
    const membership = await prisma.membership.create({
        data: { userId: user.id, classroomId: classroom.id, role: "OWNER" },
    });
    return NextResponse.json({ classroom, membership });
}
