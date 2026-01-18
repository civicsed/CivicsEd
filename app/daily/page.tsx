"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-client";
import { useSession, signIn } from "next-auth/react";
import Nav from "@/components/Navbar";
import CommentForm from "@/components/CommentForm";
import Link from "next/link";
import StatesMap from "@/components/StatesMap";

interface DailyQuestion {
  id: string;
  prompt: string;
  date: string;
  createdAt: string;
}

interface DailyResponse {
  id: string;
  city: string | null;
  content: string;
  createdAt: string;
  author?: { id: string; name?: string | null; email?: string | null } | null;
}

export default function DailyPage() {
  const { status } = useSession();
  const [question, setQuestion] = useState<DailyQuestion | null>(null);
  const [responses, setResponses] = useState<DailyResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadDaily() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/daily");
      const json = await res.json();
      if (!res.ok)
        throw new Error(json?.error || "Failed to load daily question");
      setQuestion(json.question);
      setResponses(json.responses || []);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load daily question");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDaily();
  }, []);

  async function submitResponse(content: string) {
    const res = await fetch("/api/daily", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 422) {
        return { success: false, ai: json?.ai, error: json?.error } as any;
      }
      return {
        success: false,
        error: json?.error || "Failed to submit",
      } as any;
    }
    setResponses((prev) => [json.response, ...prev]);
    return { success: true } as any;
  }

  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
      <div className="bg-[#060903] min-h-screen">
        <Nav />

        <header className="w-full h-[40vh] min-h-fit pb-8 overflow-hidden">
          <div className="absolute w-full object-cover h-[40vh] overflow-hidden">
            <img
              className="md:brightness-50 brightness-30 w-full object-cover h-[40vh] overflow-hidden"
              src="/hero/splash-image.png"
              alt="Daily discussion header"
            />
          </div>
          <div className="flex flex-col z-30 items-center justify-center pb-[4rem] pt-[max(8.75rem,10vh)]">
            <div className="lg:w-3/4 px-8 text-left flex justify-between sm:flex-row flex-col w-full">
              <div className="z-30 w-full sm:px-5 font-light text-4xl text-white sm:text-5xl lg:text-6xl text-left justify-start break-words leading-tight">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    y: {
                      type: "spring",
                      stiffness: 100,
                      damping: 20,
                      delay: 0.1,
                    },
                    opacity: { duration: 0.5, delay: 0.1 },
                  }}
                >
                  <div className="flex flex-row gap-3 items-center text-white font-[family-name:var(--font-instrument-serif)]">
                    Daily Question
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    y: {
                      type: "spring",
                      stiffness: 100,
                      damping: 20,
                      delay: 0.2,
                    },
                    opacity: { duration: 0.5, delay: 0.2 },
                  }}
                  className="mt-3 text-lg sm:text-xl lg:text-2xl text-green-100/80"
                >
                  {question?.prompt || "Loading today's prompt..."}
                </motion.div>
              </div>
            </div>
          </div>
        </header>

        <section className="bg-[#0a233f] px-8 border-t-2 z-50 min-h-fit pb-16 w-full flex justify-center flex-col">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              y: { type: "spring", stiffness: 100, damping: 20, delay: 0.3 },
              opacity: { duration: 0.5, delay: 0.3 },
            }}
            className="flex justify-center w-full lg:px-52 sm:px-24"
          >
            <div className="pt-16 w-full max-w-6xl space-y-8">
              {error && (
                <div className="rounded-lg border border-red-500/60 bg-red-900/30 p-3 text-sm text-red-100">
                  {error}
                </div>
              )}

              <div className="rounded-2xl bg-[#0b1524]/80 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-green-200/80">
                      Today
                    </p>
                    <h3 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                      {question?.prompt || "Today's prompt"}
                    </h3>
                  </div>
                  {loading && (
                    <span className="text-xs text-green-200/70">Loading…</span>
                  )}
                </div>
                {status === "authenticated" ? (
                  <div className="bg-[#1a2332] rounded-lg p-6 border border-green-700/30 mb-6">
                    <h4 className="font-semibold text-white text-lg mb-3 font-[family-name:var(--font-instrument-serif)]">
                      Share your response
                    </h4>
                    <CommentForm onSubmit={submitResponse as any} />
                  </div>
                ) : (
                  <div className="text-sm text-green-100/80 mb-6">
                    Please{" "}
                    <button onClick={() => signIn()} className="underline">
                      sign in
                    </button>{" "}
                    to respond.
                  </div>
                )}

                <div className="space-y-4">
                  <div className="mb-4">
                    <Link
                      href="/daily/map"
                      className="text-sm underline text-green-200/90"
                    >
                      View responses map
                    </Link>
                  </div>
                  {responses.length === 0 ? (
                    <div className="text-sm text-green-100/70">
                      No responses yet. Be the first to share!
                    </div>
                  ) : (
                    responses.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl border border-green-800/60 bg-black/30 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-green-200/70">
                            {new Date(r.createdAt).toLocaleString()}
                          </div>
                          <div className="text-xs text-green-100/80">
                            {r?.city || "Anonymous"}
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-green-50 leading-relaxed break-words">
                          {r.content}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
