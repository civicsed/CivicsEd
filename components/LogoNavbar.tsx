"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import * as motion from "motion/react-client";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Navbar(props: any) {
  const pathname = usePathname();
  const [showBackground, setShowBackground] = useState(false);
  const changeBackground = () => {
    setShowBackground(window.scrollY >= 50);
  };

  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    window.addEventListener("scroll", changeBackground);
    return () => {
      window.removeEventListener("scroll", changeBackground);
    };
  }, []);

  return (
    <nav
      className={
        (props.fixed ? "fixed " : "relative  ") +
        "flex  items-center justify-between bg-transparent top-0 w-full lg:px-16 sm:px-8 px-1 pt-5 pb-5  h-fit    z-50 " +
        (showBackground
          ? "backdrop-blur-lg backdrop-saturate-50 backdrop-filter backdrop-brightness-50 transition-all duration-300 ease-in-out"
          : "")
      }
    >
      <div className="flex space-x-4 justify-start flex-row">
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
            <p className="text-3xl text-gray-50 group-hover:text-red-50/80 font-[family-name:var(--font-instrument-serif)] inline-block transition duration-100 opacity-100 ">
              CivicsEd
            </p>
          </Link>
        </motion.button>
      </div>
      <div className="hidden md:flex text-right sm:text-base text-sm text-[#E6E6E6] flex-row space-x-4  items-end justify-end pr-4">
        <motion.button
          className="group justify-right items-right "
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
        >
          <Link
            href={"/submit"}
            className={
              "hover:bg-gradient-to-tr" +
              "  hover:text-white flex items-center   border-2 border-[#E6E6E6] px-3 py-1.5 hover:from-[#24AB41]/70 hover:via-[#1E8E36]/70 hover:to-[#5E835B]/70   rounded-lg "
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
                    d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
                  />
                </svg>
              </span>
            </span>
            submit
          </Link>
        </motion.button>
        <motion.button
          className="group  "
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.1 }}
        >
          <Link
            href={"/about"}
            className={
              "hover:bg-gradient-to-tr" +
              " hover:text-white flex items-center   border-2 border-[#E6E6E6] px-3 py-1.5 text-right hover:from-[#24AB41]/70 hover:via-[#1E8E36]/70 hover:to-[#5E835B]/70   rounded-lg "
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
                    d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z"
                  />
                </svg>
              </span>
            </span>
            explore local
          </Link>
        </motion.button>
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
            classrooms
          </Link>
        </motion.button>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-3">
          {status === "loading" ? (
            <div className="text-sm text-[#d5b2ae]">Loading…</div>
          ) : session?.user ? (
            <div className="flex items-center gap-3">
              <Link href="/account" className="text-sm hover:underline">
                {session.user.name ?? session.user.email}
              </Link>
              <button
                onClick={() => signOut()}
                className="text-sm rounded border border-[#c98989]/60 px-3 py-1 text-[#f6e8e6] transition hover:border-[#eaccc8] hover:text-white"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div>
              <button
                onClick={() => signIn()}
                className="text-sm rounded-full bg-[#c98989] px-4 py-2 font-semibold text-[#2e0c0c] shadow-md shadow-[#00000033] transition hover:-translate-y-0.5 hover:bg-[#b77070]"
              >
                Sign in
              </button>
            </div>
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

      {/* Mobile menu */}
      {open && (
        <div className="w-full md:hidden border-t border-[#4a1a1a] bg-[#320b0b] text-[#f6e8e6]">
          <div className="space-y-3 px-6 py-4">
            <Link href="/get-involved" className="block py-1">
              Get Involved
            </Link>
            <Link href="/classrooms" className="block py-1">
              Classrooms
            </Link>
            <Link href="/help" className="block py-1">
              Help
            </Link>

            <div className="border-t border-[#4a1a1a] pt-2">
              {status === "loading" ? (
                <div className="text-sm text-[#d5b2ae]">Loading…</div>
              ) : session?.user ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">
                      {session.user.name ?? session.user.email}
                    </div>
                    <div className="text-xs text-[#d5b2ae]">
                      {session.user.email}
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => signOut()}
                      className="text-sm rounded border border-[#c98989]/60 px-2 py-1 text-[#f6e8e6]"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => signIn()}
                  className="w-full rounded-full bg-[#c98989] px-3 py-2 text-left font-semibold text-[#2e0c0c]"
                >
                  Sign in
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
