import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function PATCH(req, context) {
    const { params } = context;
    const { id: classroomId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    // ensure requester is owner of the classroom
    const requesterMembership = await prisma.membership.findFirst({ where: { userId: user.id, classroomId } });
    if (!requesterMembership || requesterMembership.role !== "OWNER") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();
    const { userId, role } = body || {};
    if (!userId || !role)
        return NextResponse.json({ error: "Missing userId or role" }, { status: 400 });
    // allowed roles: EDITOR or MEMBER (owner cannot be granted here)
    if (!["EDITOR", "MEMBER"].includes(role))
        return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    const targetMembership = await prisma.membership.findFirst({ where: { userId, classroomId } });
    if (!targetMembership)
        return NextResponse.json({ error: "Membership not found" }, { status: 404 });
    const membership = await prisma.membership.update({
        where: { id: targetMembership.id },
        data: { role },
    });
    return NextResponse.json({ membership });
}
