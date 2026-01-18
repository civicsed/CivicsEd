"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";
import Link from "next/link";
import * as AlertDialog from "@radix-ui/react-alert-dialog";

type ClassroomRow = {
  classroom: { id: string; name: string; createdAt: string };
  role: string;
  joinedAt: string;
};

export default function ClassroomsPage() {
  const { data: session, status } = useSession();
  const [list, setList] = useState<ClassroomRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);

  useEffect(() => {
    if (status === "authenticated") fetchList();
  }, [status]);

  async function fetchList() {
    setLoading(true);
    const res = await fetch("/api/classrooms");
    const data = await res.json();
    setList(data || []);
    setLoading(false);
  }

  async function createClassroom(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/classrooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setName("");
    setCreateDialogOpen(false);
    fetchList();
  }

  async function joinClassroom(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/classrooms/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    setCode("");
    setJoinDialogOpen(false);
    fetchList();
  }

  async function changeRole(classroomId: string, userId: string, role: string) {
    await fetch(`/api/classrooms/${classroomId}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    fetchList();
  }

  if (status === "loading") {
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
        <div className="bg-[#060903] min-h-screen">
          <Nav />
          <div className="flex items-center justify-center min-h-[80vh]">
            <p className="text-white text-xl opacity-65">Loading…</p>
          </div>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
        <div className="bg-[#060903] min-h-screen">
          <Nav />
          <div className="flex items-center justify-center min-h-[80vh]">
            <p className="text-white text-xl opacity-65">
              Sign in to see classrooms.
            </p>
          </div>
        </div>
      </main>
    );
  }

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
              alt="Classroom header"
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
                    Classrooms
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
                    Create, join, and manage your learning spaces.
                  </span>
                </motion.div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="bg-[#060903] px-8 border-t-2 z-50 min-h-screen pb-16 w-full flex justify-start flex-col">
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
              {/* Action Buttons */}
              <div className="flex gap-4 mb-12 justify-center">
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
                      Create Classroom
                    </motion.button>
                  </AlertDialog.Trigger>
                  <AlertDialog.Portal>
                    <AlertDialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                    <AlertDialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[500px] translate-x-[-50%] translate-y-[-50%] rounded-lg bg-[#1a2332] p-6 border border-green-700/50 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
                      <AlertDialog.Title className="text-2xl font-semibold text-white mb-4 font-[family-name:var(--font-instrument-serif)]">
                        Create classroom
                      </AlertDialog.Title>
                      <AlertDialog.Description className="text-gray-400 mb-6">
                        Enter a name for your new classroom. You'll be able to
                        invite students and share materials.
                      </AlertDialog.Description>
                      <form
                        onSubmit={createClassroom}
                        className="flex flex-col gap-4"
                      >
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Classroom name"
                          className="rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                          required
                        />
                        <div className="flex gap-3 justify-end">
                          <AlertDialog.Cancel asChild>
                            <button
                              type="button"
                              className="rounded-lg border border-gray-600 px-4 py-2 text-gray-300 hover:bg-gray-800 transition-all"
                            >
                              Cancel
                            </button>
                          </AlertDialog.Cancel>
                          <button
                            type="submit"
                            className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-4 py-2 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all"
                          >
                            Create
                          </button>
                        </div>
                      </form>
                    </AlertDialog.Content>
                  </AlertDialog.Portal>
                </AlertDialog.Root>

                <AlertDialog.Root
                  open={joinDialogOpen}
                  onOpenChange={setJoinDialogOpen}
                >
                  <AlertDialog.Trigger asChild>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      whileHover={{ scale: 1.02 }}
                      className="rounded-lg border-2 border-green-700/50 px-6 py-3 text-white font-medium hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                    >
                      Join Classroom
                    </motion.button>
                  </AlertDialog.Trigger>
                  <AlertDialog.Portal>
                    <AlertDialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                    <AlertDialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[500px] translate-x-[-50%] translate-y-[-50%] rounded-lg bg-[#1a2332] p-6 border border-green-700/50 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
                      <AlertDialog.Title className="text-2xl font-semibold text-white mb-4 font-[family-name:var(--font-instrument-serif)]">
                        Join classroom
                      </AlertDialog.Title>
                      <AlertDialog.Description className="text-gray-400 mb-6">
                        Enter the join code provided by your teacher to access
                        the classroom.
                      </AlertDialog.Description>
                      <form
                        onSubmit={joinClassroom}
                        className="flex flex-col gap-4"
                      >
                        <input
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          placeholder="Enter join code"
                          className="rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                          required
                        />
                        <div className="flex gap-3 justify-end">
                          <AlertDialog.Cancel asChild>
                            <button
                              type="button"
                              className="rounded-lg border border-gray-600 px-4 py-2 text-gray-300 hover:bg-gray-800 transition-all"
                            >
                              Cancel
                            </button>
                          </AlertDialog.Cancel>
                          <button
                            type="submit"
                            className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-4 py-2 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all"
                          >
                            Join
                          </button>
                        </div>
                      </form>
                    </AlertDialog.Content>
                  </AlertDialog.Portal>
                </AlertDialog.Root>
              </div>

              <div className="w-full bg-green-900/50 opacity-100 mb-12 pt-0.5"></div>

              {/* Classrooms List */}
              <section>
                <h2 className="font-semibold text-white text-3xl mb-6 font-[family-name:var(--font-instrument-serif)]">
                  Your classrooms
                </h2>
                {loading ? (
                  <p className="text-white opacity-65 text-lg">Loading…</p>
                ) : (
                  <div className="grid gap-4">
                    {list.map((row, index) => (
                      <motion.div
                        key={row.classroom.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: index * 0.1,
                          duration: 0.3,
                        }}
                      >
                        <div className="rounded-lg bg-[#1a2332] border border-green-700/30 p-6 hover:border-green-700/60 transition-all">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-white text-xl mb-2">
                                {row.classroom.name}
                              </div>
                              <div className="text-sm text-gray-400">
                                Role:{" "}
                                <span className="text-green-400">
                                  {row.role}
                                </span>
                              </div>
                            </div>
                            <div>
                              <Link
                                href={`/classrooms/${row.classroom.id}`}
                                className="px-4 py-2 rounded-lg border-2 border-green-700/50 text-white hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                              >
                                View →
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    {list.length === 0 && (
                      <div className="text-gray-400 text-lg text-center py-12">
                        No classrooms yet. Create or join one to get started!
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
