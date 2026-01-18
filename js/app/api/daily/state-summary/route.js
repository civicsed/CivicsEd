import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(req) {
    const cfUrl = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_URL;
    const cfKey = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_KEY;
    if (!cfUrl || !cfKey) {
        return NextResponse.json({ error: "AI worker not configured" }, { status: 500 });
    }
    const url = new URL(req.url);
    const state = (url.searchParams.get("state") || "").toUpperCase();
    if (!state)
        return NextResponse.json({ error: "Missing state parameter" }, { status: 400 });
    try {
        const rows = await prisma.dailyResponse.findMany({
            where: { city: { endsWith: `, ${state}` } },
            orderBy: { createdAt: "desc" },
            select: { id: true, content: true, createdAt: true, city: true },
        });
        const texts = rows.map((r) => r.content);
        const aiRes = await fetch(cfUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${cfKey}`,
            },
            body: JSON.stringify({ task: "state_summary", input: { state, responses: texts } }),
        });
        const aiJson = await aiRes.json().catch(() => null);
        if (!aiRes.ok) {
            const txt = aiJson ?? (await aiRes.text().catch(() => ""));
            return NextResponse.json({ error: "AI worker error", detail: txt }, { status: 502 });
        }
        return NextResponse.json({ state, count: rows.length, responses: rows, ai: aiJson });
    }
    catch (err) {
        return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 });
    }
}
