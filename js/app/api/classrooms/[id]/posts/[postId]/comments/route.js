import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function POST(req, context) {
    const { params } = context;
    const { id: classroomId, postId } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.email)
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user)
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    const membership = await prisma.membership.findFirst({ where: { userId: user.id, classroomId } });
    if (!membership)
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const body = await req.json();
    const { content } = body || {};
    if (!content || typeof content !== "string")
        return NextResponse.json({ error: "Missing content" }, { status: 400 });
    // Optional: include post context to help AI judge nuance
    const post = await prisma.post.findUnique({ where: { id: postId } });
    // Call Cloudflare AI worker to judge whether the comment is "nuanced"
    const cfUrl = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_URL;
    const cfKey = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_KEY;
    if (!cfUrl || !cfKey) {
        return NextResponse.json({ error: "AI moderation not configured" }, { status: 500 });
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
                    post: post
                        ? { question: post.question, description: post.description ?? null }
                        : null,
                    comment: content,
                },
            }),
        });
        if (!aiRes.ok) {
            const text = await aiRes.text();
            return NextResponse.json({ error: "AI check failed", details: text }, { status: 502 });
        }
        const aiJson = await aiRes.json();
        // Normalize the worker response so callers can rely on `ai.reasons` being
        // an array of human-readable strings when available. Different worker
        // implementations may place explanations in different fields, so check
        // several common names (`reasons`, `explanations`, `explanation`,
        // `detail`, `reason`, `output`, `choices`, etc.).
        const reasons = [];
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
            // Some workers return a text output field or `raw` structure
            const maybeText = aiJson?.output || aiJson?.output_text || aiJson?.text || aiJson?.raw?.text;
            if (!reasons.length && typeof maybeText === "string" && maybeText.trim())
                reasons.push(maybeText.trim());
            // OpenAI-like responses use `choices` with `text` or `message.content`.
            if (!reasons.length && Array.isArray(aiJson?.choices)) {
                for (const c of aiJson.choices) {
                    if (typeof c?.text === "string")
                        reasons.push(c.text);
                    else if (typeof c?.message?.content === "string")
                        reasons.push(c.message.content);
                }
            }
            // As a last resort, if aiJson contains a top-level stringable value,
            // include it so the client has something to show.
            if (!reasons.length) {
                const fallback = aiJson && (typeof aiJson === "string" ? aiJson : JSON.stringify(aiJson || {}));
                if (fallback && typeof fallback === "string" && fallback !== "{}") {
                    // Put a short truncated version to avoid huge payloads
                    reasons.push(fallback.slice(0, 1000));
                }
            }
        }
        catch (e) {
            // If normalization throws for some reason, log and continue with empty reasons
            console.error("Error normalizing AI response:", e);
        }
        // If the worker returned a raw JSON string in `raw` or we only have a
        // single fallback blob containing a JSON-like object, try to parse it and
        // extract a cleaner list of reason lines. Example worker payloads sometimes
        // embed a `response` string that contains a status header and bullet list
        // (e.g. "NOT_NUANCED\n\n- No clear opinion...").
        function extractReasonsFromResponseText(text) {
            if (!text || typeof text !== "string")
                return [];
            try {
                // Normalize line endings and split
                const lines = text.replace(/\r/g, "").split("\n").map((l) => l.trim());
                // If there are explicit bullet lines starting with '-', return them
                const bulletLines = lines.filter((l) => l.startsWith("- ")).map((l) => l.replace(/^-\s*/, "").trim());
                if (bulletLines.length)
                    return bulletLines;
                // If first line is an uppercase status like 'NOT_NUANCED', take the
                // subsequent non-empty lines as reasons
                if (lines.length > 1 && /^[A-Z_\- ]+$/.test(lines[0])) {
                    const rest = lines.slice(1).filter((l) => l.length).map((l) => l.replace(/^-\s*/, "").trim());
                    if (rest.length)
                        return rest;
                }
                // Otherwise, try splitting on '\n\n- ' which some responses use
                const doubleSplit = text.split(/\n\n-\s*/).slice(1).map((s) => s.trim()).filter(Boolean);
                if (doubleSplit.length)
                    return doubleSplit;
                // As a last resort, return any non-empty lines
                const nonEmpty = lines.filter((l) => l.length);
                return nonEmpty;
            }
            catch (e) {
                return [];
            }
        }
        // Prefer any explicit raw.response if present
        try {
            let parsedRaw = undefined;
            if (aiJson?.raw) {
                if (typeof aiJson.raw === "string") {
                    try {
                        parsedRaw = JSON.parse(aiJson.raw);
                    }
                    catch (e) {
                        // not JSON, leave as string
                        parsedRaw = { response: String(aiJson.raw) };
                    }
                }
                else if (typeof aiJson.raw === "object") {
                    parsedRaw = aiJson.raw;
                }
            }
            // If we parsed a nested response string, extract bullets from it
            if (parsedRaw?.response && typeof parsedRaw.response === "string") {
                const extracted = extractReasonsFromResponseText(parsedRaw.response);
                if (extracted.length) {
                    // prefer these extracted reasons over previous fallbacks
                    reasons.length = 0;
                    reasons.push(...extracted);
                }
            }
            // If earlier we only had a single fallback that looks like JSON, try to parse it
            if (reasons.length === 1 && typeof reasons[0] === "string" && reasons[0].trim().startsWith("{")) {
                try {
                    const maybeObj = JSON.parse(reasons[0]);
                    const cand = maybeObj?.response || maybeObj?.output || maybeObj?.text;
                    if (cand && typeof cand === "string") {
                        const extracted = extractReasonsFromResponseText(cand);
                        if (extracted.length) {
                            reasons.length = 0;
                            reasons.push(...extracted);
                        }
                    }
                }
                catch (e) {
                    // ignore parse errors
                }
            }
        }
        catch (e) {
            // ignore any normalization errors here
        }
        const normalizedAi = { ...aiJson, reasons };
        // Determine nuance verdict. Prefer an explicit boolean `nuanced` but
        // also accept textual signals from various fields (some workers return a
        // plain text response that begins with "NUANCED" or "NOT_NUANCED").
        function textIndicatesNuanced(text) {
            if (!text)
                return false;
            try {
                // If text is actually JSON encoded, try to parse and look for nested fields
                if (typeof text === "string") {
                    const trimmed = text.trim();
                    // quick JSON parse attempt
                    if (trimmed.startsWith("{")) {
                        try {
                            const parsed = JSON.parse(trimmed);
                            const candidate = parsed?.response || parsed?.output || parsed?.text;
                            if (candidate && typeof candidate === "string")
                                return /^\s*nuanced\b/i.test(candidate.trim());
                        }
                        catch (e) {
                            // fall through to string checks below
                        }
                    }
                    // check first line for 'NUANCED' prefix
                    const firstLine = trimmed.split(/\r?\n/)[0]?.trim();
                    if (/^nuanced\b/i.test(firstLine))
                        return true;
                }
                // If it's an object with a `response` or similar, inspect that
                if (typeof text === "object") {
                    const candidate = text?.response || text?.output || text?.text;
                    if (typeof candidate === "string" && /^\s*nuanced\b/i.test(candidate.trim()))
                        return true;
                }
            }
            catch (e) {
                // ignore
            }
            return false;
        }
        const isNuanced = aiJson?.nuanced === true
            || textIndicatesNuanced(aiJson?.response)
            || textIndicatesNuanced(aiJson?.output)
            || textIndicatesNuanced(aiJson?.text)
            || textIndicatesNuanced(aiJson?.raw)
            || textIndicatesNuanced(normalizedAi?.reasons?.[0]);
        if (!isNuanced) {
            console.log("AI nuance check failed:", normalizedAi);
            return NextResponse.json({ error: "Comment does not meet nuance requirements", ai: normalizedAi }, { status: 422 });
        }
    }
    catch (err) {
        return NextResponse.json({ error: "AI check error", message: err?.message ?? String(err) }, { status: 502 });
    }
    const comment = await prisma.comment.create({
        data: { postId, authorId: user.id, content: content.toString() },
        include: { author: { select: { id: true, email: true } } },
    });
    return NextResponse.json({ comment });
}
