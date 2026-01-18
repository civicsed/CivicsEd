"use client";

import { useEffect, useMemo, useState } from "react";
import * as motion from "motion/react-client";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import Nav from "@/components/Navbar";
import InitiativesMap from "@/components/InitiativesMap";
import CreateInitiativeForm from "@/components/CreateInitiativeForm";

export default function GetInvolvedPage() {
  const [initiatives, setInitiatives] = useState<any[]>([]);
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [radiusKm, setRadiusKm] = useState<number>(50);
  const [loading, setLoading] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const res = await fetch(`/api/get-involved`);
      const json = await res.json();
      setInitiatives(json?.initiatives || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function findNearMe() {
    if (!navigator.geolocation) return alert("Geolocation not available");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCenter({ lat, lng });
        try {
          const res = await fetch(
            `/api/get-involved?lat=${lat}&lng=${lng}&radius=${radiusKm}`
          );
          const json = await res.json();
          setInitiatives(json?.initiatives || []);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);
        alert(err?.message || "Unable to get location");
      }
    );
  }

  const filteredInitiatives = useMemo(() => {
    if (!searchQuery.trim()) return initiatives;
    const q = searchQuery.toLowerCase();
    return initiatives.filter((it) => {
      const hay = `${it.name ?? ""} ${it.description ?? ""} ${
        it.location ?? ""
      }`.toLowerCase();
      return hay.includes(q);
    });
  }, [initiatives, searchQuery]);

  return (
    <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
      <div className="bg-[#060903] min-h-screen font-[family-name:var(--font-geist-sans)]">
        <Nav />

        {/* Hero Section */}
        <header className="w-full h-[40vh] min-h-fit pb-8 overflow-hidden">
          <div className="absolute w-full object-cover h-[40vh] overflow-hidden">
            <img
              className="brightness-50 w-full object-cover h-[40vh] overflow-hidden"
              src="/hero/splash-image.png"
              alt="Get involved header"
            />
          </div>
          <div className="flex flex-col z-30 items-center justify-center pb-[4rem] pt-[max(8.75rem,10vh)]">
            <div className="lg:w-3/4 px-8 text-left flex justify-between sm:flex-row flex-col">
              <div className="z-30 w-full sm:px-5 font-light text-4xl text-white sm:text-5xl lg:text-6xl text-left justify-start">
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
                    Get Involved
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
                  <span className="text-white opacity-65">
                    Discover initiatives and share yours with the community.
                  </span>
                </motion.div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="bg-[#060903] px-8 border-t-2 z-50 min-h-fit pb-16 w-full flex justify-center flex-col">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              y: { type: "spring", stiffness: 100, damping: 20, delay: 0.3 },
              opacity: { duration: 0.5, delay: 0.3 },
            }}
            className="flex justify-center w-full lg:px-52 sm:px-24"
          >
            <div className="pt-16 w-full max-w-6xl">
              {/* Action Row */}
              <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-10">
                <div className="flex gap-3 flex-wrap">
                  <AlertDialog.Root
                    open={createDialogOpen}
                    onOpenChange={setCreateDialogOpen}
                  >
                    <AlertDialog.Trigger asChild>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.02 }}
                        className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-6 py-3 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all"
                      >
                        Create Listing
                      </motion.button>
                    </AlertDialog.Trigger>
                    <AlertDialog.Portal>
                      <AlertDialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                      <AlertDialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[650px] translate-x-[-50%] translate-y-[-50%] rounded-lg bg-[#1a2332] p-6 border border-green-700/50 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] overflow-y-auto">
                        <div className="flex justify-between items-start gap-4 mb-4">
                          <AlertDialog.Title className="text-3xl font-semibold text-white font-[family-name:var(--font-instrument-serif)]">
                            Create initiative
                          </AlertDialog.Title>
                          <AlertDialog.Cancel asChild>
                            <button
                              type="button"
                              aria-label="Close"
                              className="rounded-lg border border-gray-600 px-3 py-2 text-gray-300 hover:bg-gray-800 transition-all"
                            >
                              ✕
                            </button>
                          </AlertDialog.Cancel>
                        </div>
                        <AlertDialog.Description className="text-gray-400 mb-6">
                          Share a local initiative so others can join or learn
                          more.
                        </AlertDialog.Description>
                        <CreateInitiativeForm
                          onCreated={(it) => {
                            setInitiatives((s) => [it, ...s]);
                            if (it.latitude && it.longitude)
                              setCenter({
                                lat: it.latitude,
                                lng: it.longitude,
                              });
                            setCreateDialogOpen(false);
                          }}
                        />
                      </AlertDialog.Content>
                    </AlertDialog.Portal>
                  </AlertDialog.Root>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={findNearMe}
                    className="rounded-lg border-2 border-green-700/50 px-6 py-3 text-white font-medium hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                  >
                    Find near me
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => {
                      setCenter(null);
                      fetchAll();
                    }}
                    className="rounded-lg border-2 border-green-700/50 px-6 py-3 text-white font-medium hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                  >
                    Show all
                  </motion.button>
                </div>

                <div className="flex-1 min-w-[240px]">
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search listings (name, description, location)"
                    className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>

              <div className="w-full bg-green-900/50 opacity-100 mb-10 pt-0.5"></div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Listings */}
                <section className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-white text-3xl font-[family-name:var(--font-instrument-serif)]">
                      Listings
                    </h2>
                    <span className="text-sm text-gray-400">
                      {loading
                        ? "Loading…"
                        : `${filteredInitiatives.length} result${
                            filteredInitiatives.length === 1 ? "" : "s"
                          }`}
                    </span>
                  </div>

                  {loading ? (
                    <div className="text-white opacity-65 text-lg">
                      Loading…
                    </div>
                  ) : filteredInitiatives.length === 0 ? (
                    <div className="text-gray-400 text-lg text-center py-12 rounded-lg bg-[#1a2332] border border-green-700/30">
                      No listings found. Try adjusting your search or radius.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredInitiatives.map((it: any, index: number) => (
                        <motion.div
                          key={it.publicId || it.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: index * 0.05,
                            duration: 0.25,
                          }}
                          className="rounded-lg bg-[#1a2332] border border-green-700/30 p-6 hover:border-green-700/60 transition-all"
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="font-semibold text-white text-xl">
                                <a
                                  href={`/get-involved/${it.publicId || it.id}`}
                                  className="hover:underline"
                                >
                                  {it.name}
                                </a>
                              </div>
                              <div className="text-sm text-gray-400">
                                {it.location || "Unknown location"} ·{" "}
                                {it.date
                                  ? new Date(it.date).toLocaleDateString()
                                  : "No date"}
                              </div>
                              <div className="text-gray-200 leading-relaxed">
                                {it.description}
                              </div>
                              <div className="text-xs text-gray-400">
                                Contact:{" "}
                                {it.author?.email ? (
                                  <a
                                    href={`mailto:${it.author.email}`}
                                    className="underline"
                                  >
                                    {it.author.email}
                                  </a>
                                ) : (
                                  "(no contact)"
                                )}
                              </div>
                            </div>
                            {it.latitude && it.longitude ? (
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                whileHover={{ scale: 1.03 }}
                                onClick={() =>
                                  setCenter({
                                    lat: it.latitude,
                                    lng: it.longitude,
                                  })
                                }
                                className="rounded-lg border-2 border-green-700/50 px-4 py-2 text-white hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                              >
                                Show on map
                              </motion.button>
                            ) : null}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Map */}
                <section className="space-y-3 z-0">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-white text-3xl font-[family-name:var(--font-instrument-serif)]">
                      Map
                    </h2>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <input
                        type="number"
                        value={radiusKm}
                        onChange={(e) => setRadiusKm(Number(e.target.value))}
                        className="w-24 rounded-lg bg-[#060903] border border-green-700/50 px-3 py-2 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                        aria-label="Search radius (km)"
                      />
                      <span>km radius</span>
                    </div>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-green-700/30 bg-[#1a2332] p-2">
                    <InitiativesMap
                      initiatives={filteredInitiatives}
                      center={center ?? undefined}
                    />
                  </div>
                </section>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
