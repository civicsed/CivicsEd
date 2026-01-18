import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
async function runClassroomNuanceCheck(content, context) {
    const cfUrl = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_URL;
    const cfKey = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_KEY;
    if (!cfUrl || !cfKey) {
        return { ok: false, error: "AI moderation not configured" };
    }
    try {
        const aiRes = await fetch(cfUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${cfKey}`,
            },
            body: JSON.stringify({
                task: "nuance_check",
                input: {
                    post: context || null,
                    comment: content,
                },
            }),
        });
        if (!aiRes.ok) {
            const text = await aiRes.text();
            return { ok: false, error: "AI check failed", detail: text };
        }
        const aiJson = await aiRes.json();
        // reuse classroom nuance verdict logic: look for explicit nuanced or textual signal
        const reasons = [];
        const extractReasonsFromString = (s) => {
            if (!s || typeof s !== "string")
                return [];
            const lines = s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
            const out = [];
            // collect explicit list items that start with -, *, • or numbered list
            for (const line of lines) {
                const m = line.match(/^([-*•]\s+|\d+[.)]\s+)(.*)$/);
                if (m) {
                    out.push(m[2].trim());
                    continue;
                }
            }
            // if we found list items, return them
            if (out.length)
                return out;
            // If the response has a short header like "NOT_NUANCED" followed by lines,
            // treat subsequent lines as reasons
            if (lines.length >= 2 && /^NOT_?NUANCED\b/i.test(lines[0])) {
                const tail = lines.slice(1).map((l) => l.replace(/^[-*•]\s+/, "").trim()).filter(Boolean);
                if (tail.length)
                    return tail;
            }
            // If still nothing, try to split the text into sentences as fallback
            const sentences = s
                .replace(/\r?\n+/g, " ")
                .split(/[.?!]\s+/)
                .map((p) => p.trim())
                .filter(Boolean);
            if (sentences.length > 1)
                return sentences;
            return [];
        };
        try {
            if (Array.isArray(aiJson?.reasons))
                reasons.push(...aiJson.reasons.map(String));
            if (Array.isArray(aiJson?.explanations))
                reasons.push(...aiJson.explanations.map(String));
            if (aiJson?.explanation && typeof aiJson.explanation === "string")
                reasons.push(aiJson.explanation);
            if (aiJson?.detail && typeof aiJson.detail === "string")
                reasons.push(aiJson.detail);
            if (aiJson?.reason && typeof aiJson.reason === "string")
                reasons.push(aiJson.reason);
            const extracted = extractReasonsFromString(JSON.parse(aiJson.raw).response);
            if (extracted.length)
                reasons.push(...extracted);
            //   }
        }
        catch (e) {
            // ignore
        }
        const textIndicatesNuanced = (text) => {
            if (!text)
                return false;
            try {
                if (typeof text === "string") {
                    const trimmed = text.trim();
                    const firstLine = trimmed.split(/\r?\n/)[0]?.trim();
                    if (/^nuanced\b/i.test(firstLine))
                        return true;
                }
                if (typeof text === "object") {
                    const candidate = text?.response || text?.output || text?.text;
                    if (typeof candidate === "string" && /^nuanced\b/i.test(candidate.trim()))
                        return true;
                }
            }
            catch (e) {
                return false;
            }
            return false;
        };
        const isNuanced = aiJson?.nuanced === true
            || textIndicatesNuanced(JSON.parse(aiJson?.raw)?.response)
            || textIndicatesNuanced(aiJson?.output)
            || textIndicatesNuanced(aiJson?.text)
            || textIndicatesNuanced(aiJson?.raw)
            || textIndicatesNuanced(reasons?.[0]);
        if (!isNuanced) {
            return {
                ok: false,
                status: 422,
                error: "",
                ai: { ...aiJson, reasons },
            };
        }
        return { ok: true, ai: { ...aiJson, reasons } };
    }
    catch (err) {
        return { ok: false, error: err?.message ?? "AI check error" };
    }
}
const prompts = [
    "What recent local event made you think differently about your community?",
    "Name one policy you'd change at your school and why.",
    "Where have you seen civic action make a difference?",
    "What news story deserves more student attention today?",
    "If you could invite one local leader to class, who and why?",
    "How do you decide whether a source is trustworthy?",
    "What's one small change that would improve student life this month?",
    "How can students contribute to safer, kinder online spaces?",
    "What is one environmental issue in your area and a possible fix?",
    "When have you changed your mind on a public issue?"
];
function startOfTodayUTC() {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
async function ensureTodayQuestion() {
    const start = startOfTodayUTC();
    let question = await prisma.dailyQuestion.findUnique({ where: { date: start } });
    if (!question) {
        const idx = start.getUTCDate() % prompts.length;
        const prompt = prompts[idx];
        question = await prisma.dailyQuestion.create({ data: { prompt, date: start } });
    }
    return question;
}
export async function GET() {
    const question = await ensureTodayQuestion();
    const responses = await prisma.dailyResponse.findMany({
        where: { questionId: question.id },
        include: { author: { select: { id: true, name: true, email: true, city: true } } },
        orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ question, responses });
}
export async function POST(req) {
    const session = (await getServerSession(authOptions));
    if (!session?.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content || content.length < 3) {
        return NextResponse.json({ error: "Response is too short" }, { status: 400 });
    }
    if (content.length > 1000) {
        return NextResponse.json({ error: "Response must be 1000 characters or fewer" }, { status: 400 });
    }
    const question = await ensureTodayQuestion();
    const nuance = await runClassroomNuanceCheck(content, { question: question.prompt, description: null });
    if (!nuance.ok) {
        const status = nuance.status ?? (nuance.error ? 500 : 500);
        return NextResponse.json({
            error: nuance.error || "",
            ai: nuance.ai,
            detail: nuance.detail,
        }, { status });
    }
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const response = await prisma.dailyResponse.create({
        data: {
            questionId: question.id,
            authorId: user.id,
            content,
            city: user.city ?? null,
        },
        include: { author: { select: { id: true, name: true, email: true } } },
    });
    return NextResponse.json({ response });
}
