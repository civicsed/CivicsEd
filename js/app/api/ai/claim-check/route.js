import { NextResponse } from "next/server";
const CF_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_URL;
const CF_KEY = process.env.NEXT_PUBLIC_CLOUDFLARE_AI_KEY;
function extractReasons(obj) {
    if (!obj)
        return [];
    const candidates = [];
    const pushText = (v) => {
        if (!v)
            return;
        if (Array.isArray(v))
            v.forEach((x) => pushText(x));
        else if (typeof v === "string")
            candidates.push(v);
        else if (typeof v === "object")
            pushText(JSON.stringify(v));
    };
    // common fields
    pushText(obj.reasons || obj.explanations || obj.explanation || obj.reason);
    pushText(obj.choices || obj.output || obj.text || obj.result || obj.detail);
    // choices may have text fields
    if (Array.isArray(obj.choices)) {
        for (const c of obj.choices) {
            if (c?.text)
                pushText(c.text);
            if (c?.message)
                pushText(c.message);
        }
    }
    // parse raw.response if embedded
    if (obj.raw && typeof obj.raw === "string") {
        try {
            const pj = JSON.parse(obj.raw);
            pushText(pj?.response || pj?.output || pj?.text || pj?.explanation);
        }
        catch (e) {
            // ignore
        }
    }
    // split long strings into lines and bullets
    const parts = [];
    for (const c of candidates) {
        const s = String(c).trim();
        if (!s)
            continue;
        // split on newlines and bullets
        for (const line of s.split(/\r?\n|\u2022|\-|•/)) {
            const t = line.trim();
            if (t)
                parts.push(t);
        }
    }
    // deduplicate and return
    return Array.from(new Set(parts)).slice(0, 20);
}
function extractFollowUps(obj) {
    const lines = extractReasons(obj);
    return lines.filter((l) => l.endsWith("?")).slice(0, 10);
}
export async function POST(req) {
    try {
        if (!CF_URL || !CF_KEY) {
            return NextResponse.json({ error: "AI worker not configured" }, { status: 500 });
        }
        const body = await req.json().catch(() => ({}));
        // Only support the `help` task from this route. Accept either legacy { text, images }
        // or explicit { task: 'help', input } shapes, but always forward { task: 'help', input } to worker.
        const input = body?.input ?? { text: body?.text, images: body?.images };
        const { text, images } = input || {};
        if (!text && (!images || images.length === 0)) {
            return NextResponse.json({ error: "Provide text or at least one image" }, { status: 400 });
        }
        const payload = { task: "help", input };
        const r = await fetch(CF_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${CF_KEY}`,
            },
            body: JSON.stringify(payload),
        });
        const aiJson = await r.json().catch(() => null);
        // Try to locate a structured ai object from several possible worker shapes.
        let responseAi = aiJson?.raw?.response ?? null;
        let rawText = null;
        // Helper: try to parse candidate (string or object) into an object
        const tryParse = (cand) => {
            if (!cand)
                return null;
            if (typeof cand === "object")
                return cand;
            if (typeof cand === "string") {
                try {
                    return JSON.parse(cand);
                }
                catch (e) {
                    const first = cand.indexOf("{");
                    const last = cand.lastIndexOf("}");
                    if (first !== -1 && last !== -1 && last > first) {
                        try {
                            return JSON.parse(cand.slice(first, last + 1));
                        }
                        catch (e) {
                            // ignore
                        }
                    }
                }
            }
            return null;
        };
        const rawWrapper = aiJson?.raw ?? aiJson;
        if (!responseAi && rawWrapper) {
            // Some workers wrap the structured result under raw.ai
            if (!responseAi && rawWrapper.ai) {
                responseAi = rawWrapper.ai;
            }
            if (rawWrapper.response) {
                responseAi = tryParse(rawWrapper.response) ?? responseAi;
                if (!responseAi && typeof rawWrapper.response === "string")
                    rawText = rawWrapper.response;
            }
            if (!responseAi && rawWrapper.output_text) {
                responseAi = tryParse(rawWrapper.output_text) ?? responseAi;
                if (!responseAi)
                    rawText = rawWrapper.output_text;
            }
            // Also handle nested raw.response (some bindings nest further)
            if (!responseAi && rawWrapper.raw && rawWrapper.raw.response) {
                responseAi = tryParse(rawWrapper.raw.response) ?? responseAi;
                if (!responseAi && typeof rawWrapper.raw.response === "string")
                    rawText = rawWrapper.raw.response;
            }
            if (!responseAi && rawWrapper.output) {
                const out = rawWrapper.output;
                if (Array.isArray(out) && out.length > 0) {
                    const first = out[0];
                    if (first?.content) {
                        if (typeof first.content === "string") {
                            responseAi = tryParse(first.content) ?? responseAi;
                            if (!responseAi)
                                rawText = first.content;
                        }
                        else if (Array.isArray(first.content)) {
                            const joined = first.content.map((c) => c?.text ?? c).filter(Boolean).join("\n");
                            responseAi = tryParse(joined) ?? responseAi;
                            if (!responseAi)
                                rawText = joined;
                        }
                    }
                    else if (first?.text) {
                        responseAi = tryParse(first.text) ?? responseAi;
                        if (!responseAi)
                            rawText = first.text;
                    }
                }
            }
            if (!responseAi && typeof rawWrapper === "string") {
                responseAi = tryParse(rawWrapper) ?? responseAi;
                if (!responseAi)
                    rawText = rawWrapper;
            }
        }
        if (responseAi && typeof responseAi === "object") {
            const reasons = Array.isArray(responseAi.reasons) ? responseAi.reasons : extractReasons(responseAi);
            const followUps = Array.isArray(responseAi.followUps) ? responseAi.followUps : extractFollowUps(responseAi);
            const ai = {
                assessment: responseAi.assessment ?? responseAi.verdict ?? null,
                explanation: responseAi.explanation ?? responseAi.explain ?? responseAi.summary ?? responseAi.text ?? null,
                confidence: responseAi.confidence ?? null,
                reasons,
                followUps,
                raw: aiJson,
            };
            console.log(ai);
            console.log(JSON.parse(ai.raw.raw.response));
            return NextResponse.json({ ai });
        }
        const heurText = rawText ?? (typeof aiJson === "string" ? aiJson : JSON.stringify(aiJson || ""));
        const reasons = extractReasons(aiJson ?? heurText);
        const followUps = extractFollowUps(aiJson ?? heurText);
        const textified = String(heurText).toLowerCase();
        let assessment = null;
        if (/misinformation|false|incorrect|unsupported|not true/.test(textified))
            assessment = "NOT_JUSTIFIED";
        else if (/justified|supported|likely true|evidence/.test(textified))
            assessment = "JUSTIFIED";
        else
            assessment = "UNDETERMINED";
        const ai = {
            assessment,
            explanation: aiJson?.explanation || aiJson?.summary || aiJson?.text || null,
            confidence: aiJson?.confidence ?? null,
            reasons,
            followUps,
            raw: aiJson,
        };
        // console.log(ai);
        const res = JSON.parse(ai.raw.raw.response);
        return NextResponse.json({ res });
    }
    catch (err) {
        return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 });
    }
}
