"use client";

import { useEffect, useState } from "react";
import { useSession, signOut, signIn } from "next-auth/react";
import Link from "next/link";
import Nav from "@/components/Navbar";
import * as motion from "motion/react-client";

type OwnedClassroom = {
  id: string;
  name: string;
  joinCode: string;
  createdAt: string;
  joinedAt: string;
};
type UserComment = {
  id: string;
  content: string;
  createdAt: string;
  post: {
    id: string;
    question: string;
    classroom: { id: string; name: string };
  };
};

export default function AccountPage() {
  const { data: session, status } = useSession();
  const [ownedClassrooms, setOwnedClassrooms] = useState<OwnedClassroom[]>([]);
  const [comments, setComments] = useState<UserComment[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [savingCity, setSavingCity] = useState(false);
  const [citySaved, setCitySaved] = useState(false);
  const [cityError, setCityError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;
    setLoadingSummary(true);
    setError(null);
    fetch("/api/account/summary")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok) {
          setError(data?.error || "Failed to load account data");
          return;
        }
        setOwnedClassrooms(data.ownedClassrooms || []);
        setComments(data.comments || []);
        setCity(data.user?.city || "");
      })
      .catch((e) => setError(e?.message ?? "Failed to load"))
      .finally(() => setLoadingSummary(false));
  }, [status]);

  async function saveCity() {
    setSavingCity(true);
    setCitySaved(false);
    setError(null);
    setCityError(null);
    try {
      const res = await fetch("/api/account/summary", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data?.error || "Failed to save location";
        setError(errMsg);
        setCityError(errMsg);
        return;
      }
      setCity(data.user?.city || "");
      setCitySaved(true);
      setTimeout(() => setCitySaved(false), 2000);
    } catch (e: any) {
      const errMsg = e?.message ?? "Failed to save location";
      setError(errMsg);
      setCityError(errMsg);
    } finally {
      setSavingCity(false);
    }
  }

  if (status === "loading") {
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
        <Nav />
        <div className="flex items-center justify-center min-h-[80vh]">
          <p className="text-white text-xl opacity-65">Loading…</p>
        </div>
      </main>
    );
  }

  if (!session)
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
        <Nav />
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="bg-[#0b1524]/80 border border-green-900/50 rounded-2xl p-8 shadow-xl shadow-black/40">
            <p className="mb-4 text-lg">You are not signed in.</p>
            <div className="flex gap-3 flex-wrap items-center">
              <button
                className="rounded-full bg-gradient-to-tr from-[#1a772d] via-[#1b6628] to-[#3e603c] px-4 py-2 font-semibold text-white shadow-md shadow-black/30 transition hover:-translate-y-0.5 hover:shadow-green-900/40"
                onClick={() => signIn()}
              >
                Sign in
              </button>
              <Link
                href="/"
                className="text-sm text-green-200 underline-offset-4 hover:underline"
              >
                ← Back home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
      <div className="bg-[#060903] min-h-screen">
        <Nav />

        <header className="relative w-full h-[36vh] min-h-[300px] overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/hero/splash-image.png"
              alt="Account hero"
              className="h-full w-full object-cover brightness-50"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#0b1a2c]/70 to-[#060903]" />
          <div className="relative flex h-full items-center px-6 sm:px-10 lg:px-20">
            <div className="max-w-4xl">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <p className="text-sm uppercase tracking-[0.3em] text-green-200/80 mb-2">
                  Account
                </p>
                <h1 className="text-4xl sm:text-5xl font-[family-name:var(--font-instrument-serif)] text-white leading-tight">
                  Welcome back, {session.user?.name ?? session.user?.email}
                </h1>
              </motion.div>
            </div>
          </div>
        </header>

        <section className="relative z-10 px-6 sm:px-10 lg:px-20 pb-16 -mt-10">
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="rounded-2xl bg-[#0b1524]/80 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-green-200/80 uppercase tracking-[0.2em] mb-1">
                    Profile
                  </p>
                  <h2 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                    {session.user?.email}
                  </h2>
                  {session.user?.name && (
                    <p className="text-green-100/80 text-sm">
                      {session.user.name}
                    </p>
                  )}
                  <div className="mt-3 space-y-2 max-w-sm">
                    <label className="block text-xs uppercase tracking-[0.18em] text-green-200/70">
                      City (for local initiatives)
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Seattle, WA"
                        maxLength={100}
                        className="w-full rounded-lg bg-black/30 border border-green-800/60 px-3 py-2 text-sm text-green-50 placeholder:text-green-200/40 focus:outline-none focus:border-green-500"
                      />
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        whileHover={{ scale: 1.02 }}
                        onClick={saveCity}
                        disabled={savingCity}
                        className="rounded-lg bg-gradient-to-tr from-[#1a772d] via-[#1b6628] to-[#3e603c] px-3 py-2 text-sm font-semibold text-white shadow-md shadow-black/30 transition disabled:opacity-60"
                      >
                        {savingCity ? "Saving…" : "Save"}
                      </motion.button>
                    </div>
                    <div className="text-xs text-green-200/70">
                      This helps us highlight nearby initiatives.
                    </div>
                    {cityError && (
                      <div className="text-xs text-red-200">{cityError}</div>
                    )}
                    {citySaved && (
                      <div className="text-xs text-green-300">Saved!</div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/"
                    className="rounded-full border border-green-800/60 px-4 py-2 text-sm text-green-100 hover:border-green-500 hover:bg-green-900/30 transition"
                  >
                    ← Home
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="rounded-full bg-gradient-to-tr from-[#1a772d] via-[#1b6628] to-[#3e603c] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-black/30 transition hover:shadow-green-900/40"
                  >
                    Sign out
                  </button>
                </div>
              </div>
              {error && (
                <div className="mt-4 rounded-lg border border-red-500/60 bg-red-900/30 p-3 text-sm text-red-100">
                  {error}
                </div>
              )}
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="rounded-2xl bg-[#0b1524]/80 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-green-200/80">
                      Owned classrooms
                    </p>
                    <h3 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                      You manage
                    </h3>
                  </div>
                  {loadingSummary && (
                    <span className="text-xs text-green-200/70">Loading…</span>
                  )}
                </div>
                <div className="space-y-3">
                  {ownedClassrooms.length === 0 ? (
                    <p className="text-sm text-green-100/70">
                      No classrooms owned yet.
                    </p>
                  ) : (
                    ownedClassrooms.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-green-800/60 bg-black/30 p-4 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-lg text-white font-medium">
                            {c.name}
                          </div>
                          <div className="text-xs text-green-200/70">
                            Join code: {c.joinCode}
                          </div>
                        </div>
                        <Link
                          href={`/classrooms/${c.id}`}
                          className="text-sm rounded-full border border-green-800/60 px-3 py-1 text-green-100 hover:border-green-500 hover:bg-green-900/30 transition"
                        >
                          Open
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0b1524]/80 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-green-200/80">
                      Recent comments
                    </p>
                    <h3 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                      Your voice
                    </h3>
                  </div>
                  {loadingSummary && (
                    <span className="text-xs text-green-200/70">Loading…</span>
                  )}
                </div>
                <div className="space-y-3">
                  {comments.length === 0 ? (
                    <p className="text-sm text-green-100/70">
                      No comments yet.
                    </p>
                  ) : (
                    comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-green-800/60 bg-black/30 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-green-200/70">
                            {new Date(c.createdAt).toLocaleString()}
                          </div>
                          <Link
                            href={`/classrooms/${c.post.classroom.id}`}
                            className="text-xs text-green-100 underline-offset-4 hover:underline"
                          >
                            {c.post.classroom.name}
                          </Link>
                        </div>
                        <div className="mt-2 text-sm text-green-50 leading-relaxed">
                          {c.content}
                        </div>
                        <div className="mt-2 text-xs text-green-200/70">
                          On question: {c.post.question}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
