"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Nav from "@/components/Navbar";
import * as motion from "motion/react-client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const params = useSearchParams();

  // show a confirmation if NextAuth redirected after verifyRequest
  const checkEmail = params?.get("checkEmail");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    await signIn("email", { email, redirect: false });
    setLoading(false);
    setMessage(
      "If that email exists, a magic sign-in link has been sent. Check your inbox."
    );
  }

  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
      <div className="bg-[#060903] min-h-screen">
        <Nav />

        <header className="relative w-full h-[40vh] min-h-[300px] overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/hero/splash-image.png"
              alt="Sign in hero"
              className="h-full w-full object-cover brightness-50"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#0b1a2c]/70 to-[#060903]" />
        </header>

        <section className="relative z-10 px-6 sm:px-10 lg:px-20 pb-16 -mt-10 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="w-full max-w-xl rounded-2xl bg-[#0b1524]/85 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-8 backdrop-blur"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-green-200/80 mb-1">
                  Magic link
                </p>
                <h2 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                  Sign in by email
                </h2>
                <p className="text-sm text-green-100/80 mt-1">
                  No passwords. Just a link.
                </p>
              </div>
              <div className="h-10 w-10 rounded-full border border-green-800/60 bg-black/30 flex items-center justify-center text-green-100 text-sm">
                @
              </div>
            </div>

            <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
              <label className="text-sm font-medium text-green-100">
                Email address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-lg border border-green-800/60 bg-black/30 px-4 py-3 text-white placeholder:text-green-200/50 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-600"
                placeholder="you@school.edu"
              />

              <button
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-tr from-[#1a772d]/80 via-[#1b6628]/80 to-[#3e603c]/80 px-5 py-2.5 text-white font-semibold shadow-lg shadow-black/30 transition hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] disabled:opacity-60"
                type="submit"
              >
                {loading ? "Sending…" : "Send magic link"}
              </button>
            </form>

            <div className="mt-4">
              {(message || checkEmail) && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-900/30 p-3 text-sm text-amber-100">
                  {message ?? "Check your email for a sign-in link."}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between text-sm text-green-100/80">
              <Link href="/" className="underline-offset-4 hover:underline">
                ← Back home
              </Link>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
