"use client";

import { useState } from "react";

export default function CommentForm({
  onSubmit,
}: {
  // onSubmit should return a result object that indicates whether the AI
  // moderation passed and may include `ai` details when it failed.
  onSubmit: (
    content: string
  ) => Promise<{ success: boolean; ai?: any; error?: string }> | void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ai?: any; error?: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!text.trim()) return;
    setLoading(true);
    try {
      const result = await (onSubmit as any)(text.trim());
      // If caller returned a structured result, show AI feedback when not successful
      if (result && typeof result === "object") {
        if (!result.success) {
          setFeedback({ ai: result.ai, error: result.error });
        } else {
          setText("");
          setFeedback(null);
        }
      } else {
        // no structured result: assume success
        setText("");
      }
    } catch (err: any) {
      setFeedback({ error: err?.message ?? String(err) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <textarea
          //   value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded border px-2 py-1 text-white"
        />
        <button
          disabled={loading}
          className="rounded bg-black px-3 py-1 text-white"
          type="submit"
        >
          {loading ? "…" : "Reply"}
        </button>
      </form>

      {feedback ? (
        <div className="mt-2 rounded border-l-4 border-amber-500 bg-amber-50 p-3 text-sm">
          {feedback.error ? (
            <div className="text-red-700">{feedback.error}</div>
          ) : (
            <>
              <div className="font-semibold text-amber-800">
                Your comment wasn't considered nuanced enough{" "}
              </div>
              {feedback.ai?.reasons || feedback.ai?.explanation ? (
                <ul className="mt-2 list-disc pl-5 text-zinc-800">
                  {(
                    feedback.ai.reasons ||
                    (feedback.ai.explanation ? [feedback.ai.explanation] : [])
                  ).map((r: any, i: number) => (
                    <li key={i}>
                      {typeof r === "string" ? r : JSON.stringify(r)}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-1 text-white">
                  Try adding more context, evidence, or acknowledging
                  counterarguments.
                </div>
              )}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
