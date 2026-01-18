"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import * as motion from "motion/react-client";
export default function Navbar() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="fixed z-50 w-full backdrop-blur-lg backdrop-saturate-50 backdrop-filter backdrop-brightness-50 transition-all duration-300 ease-in-out text-[#f6e8e6]">
      <div className="mx-auto max-w-6xl px-6 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              className="group ml-4 "
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
            >
              <Link
                href={pathname == "/" ? "" : "/"}
                className={
                  (pathname == "/" ? "bg-gradient-to-tr" : "") +
                  " flex items-center  rounded-lg "
                }
              >
                <div className="flex flex-col leading-tight">
                  <p className="text-3xl text-gray-50 group-hover:text-red-50/80 font-[family-name:var(--font-instrument-serif)] inline-block transition duration-100 opacity-100 ">
                    CivicsEd
                  </p>
                </div>
              </Link>
            </motion.button>

            <nav className="hidden ml-8 md:flex items-center gap-4 text-sm text-[#c4d2e6]">
              <div className="hidden md:flex text-right sm:text-base text-sm text-[#E6E6E6] flex-row space-x-4  items-end justify-end pr-4">
                <motion.button
                  className="group justify-right items-right"
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <Link
                    href={"/classrooms"}
                    className={
                      "hover:bg-gradient-to-tr" +
                      "  hover:text-white  border-2 border-[#E6E6E6] px-3 py-1.5 hover:from-[#24AB41]/70 hover:via-[#1E8E36]/70 hover:to-[#5E835B]/70 flex items-center   rounded-lg "
                    }
                  >
                    <span className="w-0 overflow-hidden group-hover:w-5 transition-all duration-200 group-hover:mr-1 inline-flex items-center justify-center">
                      <span className=" flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                          className="size-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                          />
                        </svg>
                      </span>
                    </span>
                    Classrooms
                  </Link>
                </motion.button>
                <motion.button
                  className="group justify-right items-right"
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <Link
                    href={"/daily"}
                    className={
                      "hover:bg-gradient-to-tr" +
                      "  hover:text-white  border-2 border-[#E6E6E6] px-3 py-1.5 hover:from-[#24AB41]/70 hover:via-[#1E8E36]/70 hover:to-[#5E835B]/70 flex items-center   rounded-lg "
                    }
                  >
                    <span className="w-0 overflow-hidden group-hover:w-5 transition-all duration-200 group-hover:mr-1 inline-flex items-center justify-center">
                      <span className=" flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                          className="size-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"
                          />
                        </svg>
                      </span>
                    </span>
                    Daily
                  </Link>
                </motion.button>
                <div className="relative group">
                  <motion.button
                    className="group justify-right items-right "
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.1 }}
                  >
                    <div
                      className={
                        "hover:bg-gradient-to-tr" +
                        " hover:text-white flex items-center gap-2 tracking-wide  border-2 border-[#E6E6E6] px-3 py-1.5 hover:from-[#24AB41]/70 hover:via-[#1E8E36]/70 hover:to-[#5E835B]/70   rounded-lg "
                      }
                    >
                      <span className="w-0 overflow-hidden group-hover:w-5 transition-all duration-200 group-hover:mr-1 inline-flex items-center justify-center">
                        <span className=" flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="size-5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.757.426 1.757 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.757-2.924 1.757-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.757-.426-1.757-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.607 2.296.07 2.572-1.065Z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                            />
                          </svg>
                        </span>
                      </span>
                      Tools
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="size-4 opacity-80"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m6 9 6 6 6-6"
                        />
                      </svg>
                    </div>
                  </motion.button>
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-150 absolute right-0 mt-2 w-48 rounded-lg border border-[#E6E6E6]/40 bg-[#0b120e] shadow-xl shadow-black/30">
                    <div className="py-2 text-sm text-[#e6e9f6]">
                      <Link
                        href="/get-involved"
                        className="block px-4 py-2 hover:bg-[#1a2a20] hover:text-white"
                      >
                        Initiatives
                      </Link>
                      <Link
                        href="/help"
                        className="block px-4 py-2 hover:bg-[#1a2a20] hover:text-white"
                      >
                        Review
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-3">
              {status === "loading" ? (
                <div className="text-sm text-[#c8e9d2]">Loading…</div>
              ) : session?.user ? (
                <div className="flex items-center gap-3">
                  <Link
                    href="/account"
                    className="text-sm text-[#e9f7ef] underline-offset-4 hover:underline"
                  >
                    {session.user.name ?? session.user.email}
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="text-sm rounded-lg border border-[#1b5a2e]/60 bg-gradient-to-tr from-[#1a772d]/80 via-[#1b6628]/80 to-[#3e603c]/80 px-3 py-1 text-white shadow-md shadow-black/30 transition hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] hover:border-[#25a14a]/70"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => signIn()}
                  className="text-sm rounded-lg bg-gradient-to-tr from-[#1a772d] via-[#1b6628] to-[#3e603c] px-4 py-2 font-semibold text-white shadow-md shadow-black/30 transition hover:shadow-green-900/40"
                >
                  Sign in
                </motion.button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setOpen((s) => !s)}
                aria-label="Toggle menu"
                className="rounded p-2 transition hover:bg-[#431616]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {open ? (
                    <path
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-b-4 border-[#e9f3ff]/30 bg-[#060903] text-[#e6e9f6]">
          <div className="space-y-3 px-6 py-4">
            <Link href="/classrooms" className="block py-1">
              Classrooms
            </Link>
            <Link href="/daily" className="block py-1">
              Daily
            </Link>
            <div className="pt-1">
              <div className="text-xs uppercase tracking-wide text-[#bcd8c6] mb-1">
                Tools
              </div>
              <Link href="/get-involved" className="block py-1 pl-2 text-sm">
                Initiatives
              </Link>
              <Link href="/help" className="block py-1 pl-2 text-sm">
                Review
              </Link>
            </div>

            <div className="border-t border-[#4a1a1a] pt-2">
              {status === "loading" ? (
                <div className="text-sm text-[#c8e9d2]">Loading…</div>
              ) : session?.user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-white">
                      {session.user.name ?? session.user.email}
                    </div>
                    <div className="text-xs text-[#d5f1e0]">
                      {session.user.email}
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => signOut()}
                      className="text-sm rounded-full border border-[#1b5a2e]/60 bg-gradient-to-tr from-[#1a772d]/80 via-[#1b6628]/80 to-[#3e603c]/80 px-3 py-1 text-white shadow-md shadow-black/30 transition hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] hover:border-[#25a14a]/70"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => signIn()}
                  className="w-full rounded-lg bg-gradient-to-tr from-[#1a772d] via-[#1b6628] to-[#3e603c] px-3 py-2 text-left font-semibold text-white shadow-md shadow-black/30 transition hover:shadow-green-900/40"
                >
                  Sign in
                </motion.button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
