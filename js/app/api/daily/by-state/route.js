import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(req) {
    const url = new URL(req.url);
    const state = url.searchParams.get("state");
    try {
        if (state) {
            const st = (state || "").toUpperCase();
            // find responses where city ends with ", ST"
            const responses = await prisma.dailyResponse.findMany({
                where: {
                    city: { endsWith: `, ${st}` },
                },
                include: { author: { select: { id: true, name: true, email: true, city: true } } },
                orderBy: { createdAt: "desc" },
            });
            return NextResponse.json({ state: st, responses });
        }
        // aggregate counts per state
        const rows = await prisma.dailyResponse.findMany({
            where: { city: { not: null } },
            select: { city: true },
        });
        const counts = {};
        for (const r of rows) {
            const m = r.city?.match(/,\s*([A-Za-z]{2})$/);
            if (m) {
                const st = m[1].toUpperCase();
                counts[st] = (counts[st] || 0) + 1;
            }
        }
        return NextResponse.json({ counts });
    }
    catch (err) {
        return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
    }
}
