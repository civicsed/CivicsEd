"use client";

import { useState } from "react";
import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";

function RawAiToggle({ raw }: { raw: any }) {
  const [open, setOpen] = useState(false);
  if (!raw) return null;
  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="text-sm text-green-200 underline"
      >
        {open ? "Hide raw AI response" : "Show raw AI response"}
      </button>
      {open && (
        <pre className="mt-2 rounded-lg bg-black/40 border border-green-900/60 p-3 overflow-auto text-xs text-green-50">
          {JSON.stringify(raw, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function HelpPage() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onFilesChange(flist: FileList | null) {
    if (!flist) return;
    const arr = Array.from(flist);
    setFiles(arr);
    Promise.all(
      arr.map(
        (f) =>
          new Promise<string>((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(String(r.result));
            r.onerror = rej;
            r.readAsDataURL(f);
          }),
      ),
    ).then((dataUrls) => setPreviews(dataUrls));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const body = {
        text: text || null,
        images: previews || [],
      };

      const res = await fetch("/api/ai/claim-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || `Request failed (${res.status})`);
      } else {
        setResult(json);
      }
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen max-w-screen bg-[#060903] text-white font-[family-name:var(--font-geist-sans)]">
      <div className="relative min-h-screen">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(33,65,37,0.25),transparent_45%),radial-gradient(circle_at_20%_30%,_rgba(31,90,56,0.2),transparent_35%),linear-gradient(180deg,_#060903_0%,_#0a233f_100%)]" />
        <div className="absolute inset-0 bg-[url('/hero/splash-image.png')] opacity-20 bg-cover bg-center" />

        <Nav />

        <header className="relative z-10 w-full h-[42vh] min-h-[320px] flex items-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#0b1a2c]/70 to-[#060903]" />
          <div className="relative w-full px-6 sm:px-10 lg:px-20">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="max-w-5xl"
            >
              <p className="text-sm uppercase tracking-[0.3em] text-green-200/80 mb-3"></p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-[family-name:var(--font-instrument-serif)] leading-tight text-white">
                Investigate claims and get guidance on direction.
              </h1>
              <p className="mt-4 text-lg text-green-100/80 max-w-3xl">
                Attach screenshots and paste what you are seeing or hearing to
                gain a better understanding of the sources and potential
                limitations.
              </p>
            </motion.div>
          </div>
        </header>

        <section className="relative z-10 px-6 sm:px-10 lg:px-20 pb-20 -mt-16">
          <div className="mx-auto max-w-6xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="bg-[#0b1524]/80 border border-green-900/50 rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/30 backdrop-blur"
            >
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-green-200/80 uppercase tracking-[0.2em] mb-2">
                      Step 1
                    </div>
                    <h2 className="text-3xl font-[family-name:var(--font-instrument-serif)] text-white">
                      Submit the claim
                    </h2>
                    <p className="mt-2 text-sm sm:text-base text-green-100/80">
                      Screenshots may help capture sources like headlines,
                      timestamps, or watermarks.
                    </p
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4 rounded-xl bg-gradient-to-br from-[#0d1d31] via-[#0b1d34] to-[#0c2a46] border border-green-900/60 p-4 sm:p-5 shadow-inner shadow-black/30"
                  >
                    <label className="block text-sm font-medium text-green-100">
                      Claim text / notes
                    </label>
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="w-full rounded-lg border border-green-800/60 bg-black/30 px-4 py-3 h-40 sm:h-44 resize-none text-sm text-white placeholder:text-green-200/40 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-600"
                      placeholder="Paste the claim, headline, quote, or quick notes."
                    />

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-green-100">
                        Images (optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => onFilesChange(e.target.files)}
                        className="w-full text-sm text-green-100 file:mr-3 file:rounded-md file:border-0 file:bg-green-700/60 file:px-3 file:py-2 file:text-white hover:file:bg-green-700 transition-colors"
                      />
                      {previews.length > 0 && (
                        <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {previews.map((p, i) => (
                            <div
                              key={i}
                              className="h-24 w-full overflow-hidden rounded-lg border border-green-800/60 bg-black/30"
                            >
                              <img
                                src={p}
                                alt={`upload-${i}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-tr from-[#1a772d]/80 via-[#1b6628]/80 to-[#3e603c]/80 px-5 py-2.5 text-white font-semibold shadow-lg shadow-green-900/50 hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all disabled:opacity-60"
                        disabled={loading}
                      >
                        {loading ? "Checking..." : "Run claim check"}
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-green-900/70 px-4 py-2 text-green-100 hover:bg-green-900/30 transition-colors"
                        onClick={() => {
                          setText("");
                          setFiles([]);
                          setPreviews([]);
                          setResult(null);
                          setError(null);
                        }}
                      >
                        Clear
                      </button>
                      <p className="text-xs text-green-200/70">
                        We do not store uploads after this session.
                      </p>
                    </div>
                  </form>
                </div>

                <div className="space-y-4">
                  <div className="text-sm text-green-200/80 uppercase tracking-[0.2em] mb-2">
                    Step 2
                  </div>
                  <h2 className="text-3xl font-[family-name:var(--font-instrument-serif)] text-white">
                    Analysis
                  </h2>
                  <p className="text-sm sm:text-base text-green-100/80">
                    View a confidence score, an explanation, and future
                    questions to guide your reserach.
                  </p>

                  {error && (
                    <div className="rounded-xl border border-red-500/50 bg-red-900/30 p-4 text-sm text-red-100 shadow-inner">
                      {error}
                    </div>
                  )}

                  {result ? (
                    <div className="rounded-xl bg-gradient-to-br from-[#0d1d31] via-[#0b1d34] to-[#0c2a46] border border-green-900/60 p-5 shadow-xl shadow-black/30">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-xs uppercase tracking-[0.18em] text-green-200/80">
                            AI analysis
                          </div>
                          <div className="mt-2 flex items-center gap-3">
                            <AssessmentBadge
                              assessment={
                                result.res?.assessment ?? result.res?.verdict
                              }
                            />
                            {result.res?.confidence != null && (
                              <div className="text-xs text-green-200/70">
                                Confidence: {String(result.res.confidence)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-green-200/60 whitespace-nowrap">
                          {new Date().toLocaleDateString()}
                        </div>
                      </div>

                      {result.res?.explanation && (
                        <div className="mt-4 text-sm text-green-50 whitespace-pre-wrap leading-relaxed">
                          {result.res.explanation}
                        </div>
                      )}

                      {Array.isArray(result.res?.reasons) &&
                        result.res.reasons.length > 0 && (
                          <div className="mt-4">
                            <div className="font-semibold text-sm text-green-100 mb-2">
                              Key reasons
                            </div>
                            <div className="grid gap-2">
                              {result.res.reasons.map(
                                (r: string, i: number) => (
                                  <div
                                    key={i}
                                    className="rounded-lg border border-green-800/60 bg-black/30 p-3 text-sm text-green-50"
                                  >
                                    {r}
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        )}

                      {Array.isArray(result.res?.followUps) &&
                        result.res.followUps.length > 0 && (
                          <div className="mt-4">
                            <div className="font-semibold text-sm text-green-100 mb-2">
                              Suggested follow-ups
                            </div>
                            <ol className="list-decimal pl-5 space-y-2 text-sm text-green-50">
                              {result.res.followUps.map(
                                (q: string, i: number) => (
                                  <li key={i}>{q}</li>
                                ),
                              )}
                            </ol>
                          </div>
                        )}

                      <RawAiToggle raw={result?.raw || result} />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-green-900/60 bg-black/30 p-5 text-sm text-green-100 shadow-inner">
                      No result yet. Submit a claim to see AI suggestions.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="mt-12 rounded-2xl border border-green-900/60 bg-gradient-to-br from-[#0b1524]/90 via-[#0b1c31]/90 to-[#0c2a46]/90 p-6 sm:p-8 shadow-xl shadow-black/30"
            >
              <div className="flex flex-col gap-6">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-green-200/80 mb-2">
                    Misinformation defense
                  </p>
                  <h3 className="text-3xl font-[family-name:var(--font-instrument-serif)] text-white">
                    Quick guide to spot shaky claims
                  </h3>
                  <p className="mt-2 text-green-100/80 text-sm sm:text-base max-w-3xl">
                    Keep this checklist nearby when you review headlines,
                    screenshots, or forwarded messages. It is built for calm,
                    quick triage before sharing.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-green-900/60 bg-black/30 p-4">
                    <div className="text-sm text-green-200/80 uppercase tracking-[0.16em] mb-1">
                      Source check
                    </div>
                    <ul className="space-y-2 text-green-50 text-sm leading-relaxed">
                      <li>
                        Look for who published it. Unknown sites with
                        sensational design are a flag.
                      </li>
                      <li>
                        Check the date, location, and author line. Old or
                        missing context often drives confusion.
                      </li>
                      <li>
                        Search the headline in another tab to see if reputable
                        outlets confirm or dispute it.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-green-900/60 bg-black/30 p-4">
                    <div className="text-sm text-green-200/80 uppercase tracking-[0.16em] mb-1">
                      Visuals
                    </div>
                    <ul className="space-y-2 text-green-50 text-sm leading-relaxed">
                      <li>
                        Reverse image search suspicious photos; AI or recycled
                        images often resurface with new captions.
                      </li>
                      <li>
                        Zoom into edges, text, and reflections for signs of
                        edits or overlays.
                      </li>
                      <li>
                        Watermarks or mismatched logos can indicate copied or
                        fabricated graphics.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-green-900/60 bg-black/30 p-4">
                    <div className="text-sm text-green-200/80 uppercase tracking-[0.16em] mb-1">
                      Language cues
                    </div>
                    <ul className="space-y-2 text-green-50 text-sm leading-relaxed">
                      <li>
                        All-caps, extra punctuation, or urgent commands ("share
                        now!") are common in manipulative posts.
                      </li>
                      <li>
                        Emotional hooks without specifics (who, where, when)
                        usually mask weak evidence.
                      </li>
                      <li>
                        Check quotes against original speeches or transcripts
                        where possible.
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-green-900/60 bg-black/30 p-4">
                    <div className="text-sm text-green-200/80 uppercase tracking-[0.16em] mb-1">
                      Behavior
                    </div>
                    <ul className="space-y-2 text-green-50 text-sm leading-relaxed">
                      <li>
                        Pause before forwarding. If it triggers a strong
                        reaction, verify twice.
                      </li>
                      <li>
                        Cross-check with official sources (agencies,
                        universities, reputable news) before acting.
                      </li>
                      <li>
                        Note your uncertainty and add a source when you share;
                        transparency beats speed.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </main>
  );
}

function AssessmentBadge({ assessment }: { assessment: string | undefined }) {
  const a = (assessment || "UNDETERMINED").toString().toUpperCase();
  let cls = "bg-zinc-100 text-zinc-800";
  if (a.includes("JUST") || a.includes("TRUE"))
    cls = "bg-green-100 text-green-800";
  else if (a.includes("NOT") || a.includes("FALSE") || a.includes("MISINFO"))
    cls = "bg-red-100 text-red-800";
  else cls = "bg-amber-100 text-amber-800";

  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${cls}`}>
      {a}
    </span>
  );
}
