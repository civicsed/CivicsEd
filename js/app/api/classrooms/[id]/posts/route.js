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
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const membership = await prisma.membership.findFirst({ where: { userId: user.id, classroomId: id } });
    if (!membership)
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const posts = await prisma.post.findMany({
        where: { classroomId: id },
        include: { author: { select: { id: true, email: true } }, comments: { include: { author: { select: { id: true, email: true } } } } },
        orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ posts });
}
export async function POST(req, context) {
    const { params } = context;
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const membership = await prisma.membership.findFirst({ where: { userId: user.id, classroomId: id } });
    if (!membership || !["OWNER", "EDITOR"].includes(membership.role))
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body = await req.json();
    const { question, description, imageUrl } = body || {};
    if (!question || typeof question !== "string")
        return NextResponse.json({ error: "Missing question" }, { status: 400 });
    const post = await prisma.post.create({
        data: {
            classroomId: id,
            authorId: user.id,
            question: question.toString(),
            description: description ? description.toString() : null,
            imageUrl: imageUrl ? imageUrl.toString() : null,
        },
        include: { author: { select: { id: true, email: true } } },
    });
    return NextResponse.json({ post });
}
