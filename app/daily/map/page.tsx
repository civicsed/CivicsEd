import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";
import StatesMap from "@/components/StatesMap";

export default function DailyMapPage() {
  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)] bg-[#060903] text-white">
      <div className="bg-[#060903] min-h-screen">
        <Nav />

        <header className="w-full h-[40vh] min-h-fit pb-8 overflow-hidden">
          <div className="absolute w-full object-cover h-[40vh] overflow-hidden">
            <img
              className="md:brightness-50 brightness-30 w-full object-cover h-[40vh] overflow-hidden"
              src="/hero/splash-image.png"
              alt="Responses map header"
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
                    Responses Map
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
                  Explore responses grouped by US state.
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
              <div className="rounded-2xl bg-[#0b1524]/80 border border-green-900/50 shadow-xl shadow-black/30 p-6 sm:p-7">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-green-200/80">
                      Map
                    </p>
                    <h3 className="text-2xl font-[family-name:var(--font-instrument-serif)] text-white">
                      Responses by State
                    </h3>
                  </div>
                </div>

                <StatesMap />
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
