"use client";
import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";
// import { RainbowButton } from "@/components/magicui/rainbow-button";
// import { GoArrowUpRight } from "react-icons/go";
// import { ShootingStars } from "@/components/shooting-stars";
// import { StarsBackground } from "@/components/stars-background";
// import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
// import RebootCover from "@/../public/reboot/cover.png";
// import OAC_Logo from "@/../public/icons/smc_oac.png";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();
  const ctaHref = session ? "/account" : "/signin";

  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
      <div className="bg-[#060903] h-fit -z-30   font-[family-name:var(--font-geist-sans)]">
        <Nav />
        <header className="w-full  h-[70vh] min-h-fit pb-8 overflow-hidden">
          <div className="absolute w-full object-cover h-[70vh] overflow-hidden">
            <img
              className="md:brightness-50 brightness-30 w-full object-cover h-[70vh] overflow-hidden"
              src="/hero/splash-image.png"
              title="Your browser does not support the <video> tag"
            />
          </div>
          <div className="pointer-events-none brightness-75 z-0 -mt-20 absolute w-full h-[max(22.75rem,70vh)] object-cover max-w-none"></div>
          <div className="flex flex-col z-30 items-center justify-center pb-[6rem] pt-[max(8.75rem,15vh)]">
            <div className="lg:w-3/4 mt-24 px-8 text-left flex justify-between sm:flex-row flex-col">
              <div className="z-30 w-full sm:px-5 font-light text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white text-left justify-start leading-tight break-words">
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
                    CivicsEd
                    <svg
                      width="30"
                      height="30"
                      viewBox="0 0 30 30"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M13.444 5.48345V26.264C13.4435 26.9088 13.2155 27.5327 12.8002 28.0259C12.3849 28.519 11.8088 28.8498 11.1735 28.9598C10.5382 29.0699 9.88448 28.9522 9.32745 28.6275C8.77042 28.3029 8.34584 27.792 8.12851 27.185L4.78863 17.6176M4.78863 17.6176C3.46827 17.0562 2.38241 16.0574 1.71481 14.7874C1.04722 13.5173 0.838894 12.0556 1.12509 10.6497C1.41129 9.24367 2.17444 7.97975 3.28538 7.07179C4.39632 6.16382 5.78683 5.66757 7.22159 5.66702H10.0715C16.4494 5.66702 21.9329 3.74733 24.3332 1.00003V22.7793C21.9329 20.032 16.451 18.1123 10.0715 18.1123H7.22159C6.38566 18.1135 5.55811 17.9443 4.78863 17.6176ZM24.3332 16.5567C25.5709 16.5567 26.7579 16.065 27.6331 15.1897C28.5083 14.3145 29 13.1274 29 11.8897C29 10.6519 28.5083 9.46485 27.6331 8.58962C26.7579 7.71438 25.5709 7.22268 24.3332 7.22268"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="square"
                        strokeLinejoin="round"
                      />
                    </svg>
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
                  className="mt-1 text-lg sm:text-xl lg:text-2xl"
                >
                  <span className=" text-white opacity-65">Reimagining</span>{" "}
                  civics education{" "}
                  <span className="opacity-65">
                    for students across the US.
                  </span>
                </motion.div>
              </div>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  y: {
                    type: "spring",
                    stiffness: 100,
                    damping: 20,
                    delay: 0.3,
                  },
                  opacity: { duration: 0.5, delay: 0.3 },
                }}
                // whileTap={{ scale: 0.9 }}
                // whileHover={{ scale: 1.1 }}
                className="z-30 sm:float-right sm:mt-0 mt-6 justify-end"
              >
                <Link
                  href={ctaHref}
                  className=" px-2.5  hover:bg-gradient-to-tr  lg:px-3 py-1.5 border-2 rounded-lg w-fit sm:float-right tracking-tight sm:text-lg text-sm text-white opacity-65 hover:opacity-100 text-left sm:text-right hover:text-white  hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70  "
                >
                  {session ? "account " : "sign in →"}
                </Link>
              </motion.div>
            </div>
          </div>
          {/* <StarsBackground className="mt-12" /> */}
          {/* <ShootingStars className="mt-12" /> */}
        </header>
      </div>
      <section className="bg-[#060903] text-white px-6 sm:px-12 lg:px-16 border-t-2 z-50 w-full flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            y: { type: "spring", stiffness: 100, damping: 20, delay: 0.2 },
            opacity: { duration: 0.5, delay: 0.2 },
          }}
          className="max-w-6xl w-full py-16 flex flex-col gap-10"
        >
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.2em] text-green-200/80">
              Our mission
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold font-[family-name:var(--font-instrument-serif)]">
              Opportunities for Hands-on Civics
            </h2>
            <p className="text-lg text-green-50/80 max-w-3xl break-words">
              CivicsEd gives both students and educators the tools they need to
              learn and invest in their democratic participation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-[minmax(0,1fr)] md:auto-rows-[minmax(240px,1fr)] gap-4">
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="md:col-span-2 row-span-2 rounded-2xl bg-gradient-to-br from-[#0f3b2a] via-[#0c2f25] to-[#164732] border border-green-700/40 shadow-xl shadow-black/30 p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-green-900/70 px-3 py-1 text-sm text-green-100">
                  <span className="h-2 w-2 rounded-full bg-green-400"></span>
                  Now available for teachers and youth groups
                </div>
                <h3 className="text-2xl font-semibold">
                  Discussion Classrooms
                </h3>
                <p className="text-base text-green-50/80 break-words hyphens-auto">
                  Host or join classrooms that enable students to practice civic
                  dialogue. Use AI to get assistance about areas to expand your
                  argument.
                </p>
              </div>
              <Link
                href="/classrooms"
                className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg border border-green-400/60 bg-green-500/20 px-4 py-2 text-sm font-semibold text-green-50 hover:bg-green-500/30 hover:border-green-300/80 transition"
              >
                Classrooms
                <span aria-hidden>→</span>
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-2xl bg-white/5 border border-green-800/60 shadow-lg shadow-black/20 p-5 flex flex-col gap-3"
            >
              <div className="text-sm text-green-200/80"></div>
              <h3 className="text-xl font-semibold">Start an initiative.</h3>
              <p className="text-sm text-green-50/80 break-words hyphens-auto">
                Connect with local youth by posting listings through the connect
                page.
              </p>
              <Link
                href="/get-involved"
                className="mt-auto text-sm font-semibold text-green-200 hover:text-green-100 underline underline-offset-4"
              >
                See how it works
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-2xl bg-white/5 border border-green-800/60 shadow-lg shadow-black/20 p-5 flex flex-col gap-3"
            >
              <div className="text-sm text-green-200/80">Learn with play</div>
              <h3 className="text-xl font-semibold">Gamified</h3>
              <p className="text-sm text-green-50/80 break-words hyphens-auto">
                Use the daily feature to keep on track of your civics goals, and
                learn about communities from around the US.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-2xl bg-white/5 border border-green-800/60 shadow-lg shadow-black/20 p-5 flex flex-col gap-3 md:col-span-2"
            >
              <h3 className="text-xl font-semibold">Claim-check with AI.</h3>
              <p className="text-sm text-green-50/80 break-words hyphens-auto">
                Upload screenshots and text excerpts to get advice on verifying
                information. Use it to develop a complex understanding of the
                media you consume everyday, and start investing in your
                independent media literacy.
              </p>
              <div className="mt-auto inline-flex items-center gap-2 text-sm text-green-100/80">
                Pairs with classroom moderation tools.
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-2xl bg-gradient-to-br from-[#123056] via-[#0f2744] to-[#0c1c30] border border-blue-700/50 shadow-lg shadow-black/30 p-5 flex flex-col gap-3"
            >
              <h3 className="text-xl font-semibold">Local stories.</h3>
              <p className="text-sm text-blue-50/80 break-words hyphens-auto">
                Customize your own questions, while learning more about local
                youth initiatives. Spotlight others and get involved in your own
                hyper-localized community.
              </p>
              <Link
                href="/get-involved"
                className="mt-auto text-sm font-semibold text-blue-100 hover:text-blue-50 underline underline-offset-4"
              >
                Browse initiatives
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
