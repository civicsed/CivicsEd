import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { normalizeUSCity } from "@/lib/usCities";
import { NextResponse } from "next/server";
export async function GET() {
    const session = (await getServerSession(authOptions));
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const ownedMemberships = await prisma.membership.findMany({
        where: { userId: user.id, role: "OWNER" },
        include: { classroom: true },
        orderBy: { joinedAt: "desc" },
    });
    const comments = await prisma.comment.findMany({
        where: { authorId: user.id },
        include: {
            post: {
                select: {
                    id: true,
                    question: true,
                    classroom: { select: { id: true, name: true } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
        take: 20,
    });
    return NextResponse.json({
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            city: user.city,
        },
        ownedClassrooms: ownedMemberships.map((m) => ({
            id: m.classroom.id,
            name: m.classroom.name,
            joinCode: m.classroom.joinCode,
            createdAt: m.classroom.createdAt,
            joinedAt: m.joinedAt,
        })),
        comments: comments.map((c) => ({
            id: c.id,
            content: c.content,
            createdAt: c.createdAt,
            post: c.post,
        })),
    });
}
export async function PATCH(req) {
    const session = (await getServerSession(authOptions));
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const cityRaw = typeof body.city === "string" ? body.city.trim() : "";
    if (cityRaw.length > 100) {
        return NextResponse.json({ error: "City must be 100 characters or fewer" }, { status: 400 });
    }
    const cityPattern = /^[A-Za-z0-9 .,'-]+$/;
    if (cityRaw && !cityPattern.test(cityRaw)) {
        return NextResponse.json({ error: "City may only include letters, numbers, spaces, commas, periods, apostrophes, and hyphens" }, { status: 400 });
    }
    const cityCheck = normalizeUSCity(cityRaw);
    if (!cityCheck.ok) {
        return NextResponse.json({ error: cityCheck.error }, { status: 400 });
    }
    const updated = await prisma.user.update({
        where: { email: session.user.email },
        data: { city: cityCheck.canonical || null },
        select: { id: true, email: true, name: true, city: true },
    });
    return NextResponse.json({ user: updated });
}
