"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";
import Link from "next/link";
import * as AlertDialog from "@radix-ui/react-alert-dialog";

type Member = {
  id: string;
  userId: string;
  email: string | null;
  role: string;
  joinedAt: string;
};

export default function ClassroomDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { status } = useSession();
  const [loading, setLoading] = useState(false);
  const [classroomName, setClassroomName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [currentRole, setCurrentRole] = useState<string | null>(null);
  const [tab, setTab] = useState<"details" | "posts">("details");

  // posts
  const [posts, setPosts] = useState<any[]>([]);
  const [postQuestion, setPostQuestion] = useState("");
  const [postDescription, setPostDescription] = useState("");
  const [postImageUrl, setPostImageUrl] = useState("");
  const [createPostDialogOpen, setCreatePostDialogOpen] = useState(false);

  useEffect(() => {
    if (status === "authenticated") fetchDetail();
  }, [status, id]);

  async function fetchDetail() {
    setLoading(true);
    const res = await fetch(`/api/classrooms/${id}`);
    const data = await res.json();
    if (data?.classroom) {
      setClassroomName(data.classroom.name);
      setJoinCode(data.classroom.joinCode);
      setMembers(data.members || []);
      setCurrentRole(data.currentUserRole || null);
    }
    setLoading(false);
  }

  async function changeRole(userId: string, role: string) {
    await fetch(`/api/classrooms/${id}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    fetchDetail();
  }

  async function fetchPosts() {
    if (!id) return;
    const res = await fetch(`/api/classrooms/${id}/posts`);
    const data = await res.json();
    setPosts(data?.posts || []);
  }

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    await fetch(`/api/classrooms/${id}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: postQuestion,
        description: postDescription,
        imageUrl: postImageUrl,
      }),
    });
    setPostQuestion("");
    setPostDescription("");
    setPostImageUrl("");
    setCreatePostDialogOpen(false);
    fetchPosts();
  }

  // comments are handled on the post detail subpage — this page only lists posts

  function copyCode() {
    navigator.clipboard.writeText(joinCode);
    alert("Join code copied");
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

  if (!id) {
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
        <div className="bg-[#060903] min-h-screen">
          <Nav />
          <div className="flex items-center justify-center min-h-[80vh]">
            <p className="text-white text-xl opacity-65">
              Missing classroom id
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
              className="md:brightness-50 brightness-30 w-full object-cover h-[40vh] overflow-hidden"
              src="/hero/splash-image.png"
              alt="Classroom header"
            />
          </div>
          <div className="flex flex-col z-30 items-center justify-center pb-[4rem] pt-[max(8.75rem,10vh)]">
            <div className="lg:w-3/4 px-8 text-left flex justify-between sm:flex-row flex-col w-full">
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
                    {classroomName || "Classroom"}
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
                    {currentRole === "OWNER"
                      ? "You own this classroom"
                      : `Your role: ${currentRole || "Member"}`}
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
                className="z-30 sm:float-right w-1/2 sm:mt-0 mt-6 justify-end"
              >
                <Link
                  href={`/classrooms/`}
                  className="px-2.5 hover:bg-gradient-to-tr  py-1.5 border-2 rounded-lg w-fit  sm:float-right tracking-tight sm:text-lg text-sm text-white opacity-65 hover:opacity-100 text-left sm:text-right hover:text-white hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70"
                >
                  ← all classrooms
                </Link>
              </motion.div>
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
              {/* Tabs */}
              <div className="mb-8 flex gap-4 justify-center">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    tab === "details"
                      ? "bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 text-white"
                      : "border-2 border-green-700/50 text-white hover:border-green-700"
                  }`}
                  onClick={() => setTab("details")}
                >
                  Details
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    tab === "posts"
                      ? "bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 text-white"
                      : "border-2 border-green-700/50 text-white hover:border-green-700"
                  }`}
                  onClick={() => {
                    setTab("posts");
                    fetchPosts();
                  }}
                >
                  Posts
                </motion.button>
              </div>

              {tab === "details" ? (
                <>
                  {/* Join Code Section */}
                  <section className="mb-8">
                    <div className="bg-[#1a2332] rounded-lg p-6 border border-green-700/30">
                      <h2 className="font-semibold text-white text-2xl mb-4 font-[family-name:var(--font-instrument-serif)]">
                        Join code
                      </h2>
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#060903] border border-green-700/50 px-6 py-3 font-mono text-white text-lg flex-1">
                          {joinCode || "—"}
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          whileHover={{ scale: 1.02 }}
                          className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-6 py-3 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all disabled:opacity-50"
                          onClick={copyCode}
                          disabled={!joinCode}
                        >
                          Copy
                        </motion.button>
                      </div>
                    </div>
                  </section>

                  <div className="w-full bg-green-900/50 opacity-100 mb-8 pt-0.5"></div>

                  {/* Members Section */}
                  <section>
                    <h2 className="font-semibold text-white text-3xl mb-6 font-[family-name:var(--font-instrument-serif)]">
                      Members
                    </h2>
                    <div className="grid gap-4">
                      {members.map((m, index) => (
                        <motion.div
                          key={m.id}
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
                                  {m.email ?? "(no email)"}
                                </div>
                                <div className="text-sm text-gray-400">
                                  Joined:{" "}
                                  {new Date(m.joinedAt).toLocaleString()}
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-sm text-green-400 font-medium">
                                  {m.role}
                                </div>
                                {currentRole === "OWNER" &&
                                  m.role !== "OWNER" && (
                                    <select
                                      className="rounded-lg bg-[#060903] border border-green-700/50 px-3 py-2 text-white focus:outline-none focus:border-green-500"
                                      value={m.role}
                                      onChange={(e) =>
                                        changeRole(m.userId, e.target.value)
                                      }
                                    >
                                      <option value="MEMBER">Member</option>
                                      <option value="EDITOR">Editor</option>
                                    </select>
                                  )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {members.length === 0 && (
                        <div className="text-gray-400 text-lg text-center py-12">
                          No members yet.
                        </div>
                      )}
                    </div>
                  </section>
                </>
              ) : (
                <section>
                  <h2 className="font-semibold text-white text-3xl mb-6 font-[family-name:var(--font-instrument-serif)]">
                    Posts
                  </h2>

                  {/* Create Post Button */}
                  {currentRole && ["OWNER", "EDITOR"].includes(currentRole) && (
                    <div className="mb-8 flex justify-center">
                      <AlertDialog.Root
                        open={createPostDialogOpen}
                        onOpenChange={setCreatePostDialogOpen}
                      >
                        <AlertDialog.Trigger asChild>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            whileHover={{ scale: 1.02 }}
                            className="rounded-lg bg-gradient-to-tr from-[#1a772d]/70 via-[#1b6628]/70 to-[#3e603c]/70 px-6 py-3 text-white font-medium hover:from-[#1a772d] hover:via-[#1b6628] hover:to-[#3e603c] transition-all"
                          >
                            Create New Post
                          </motion.button>
                        </AlertDialog.Trigger>
                        <AlertDialog.Portal>
                          <AlertDialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                          <AlertDialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[600px] translate-x-[-50%] translate-y-[-50%] rounded-lg bg-[#1a2332] p-6 border border-green-700/50 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] overflow-y-auto">
                            <AlertDialog.Title className="text-2xl font-semibold text-white mb-4 font-[family-name:var(--font-instrument-serif)]">
                              Create a new post
                            </AlertDialog.Title>
                            <AlertDialog.Description className="text-gray-400 mb-6">
                              Start a discussion with your classmates. Share a
                              question, observation, or topic you'd like to
                              explore together.
                            </AlertDialog.Description>
                            <form
                              onSubmit={createPost}
                              className="flex flex-col gap-4"
                            >
                              <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                  Question
                                </label>
                                <input
                                  required
                                  value={postQuestion}
                                  onChange={(e) =>
                                    setPostQuestion(e.target.value)
                                  }
                                  className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                                  placeholder="What would you like to discuss?"
                                />
                              </div>
                              <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                  Description (optional)
                                </label>
                                <textarea
                                  value={postDescription}
                                  onChange={(e) =>
                                    setPostDescription(e.target.value)
                                  }
                                  className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500 min-h-[100px]"
                                  placeholder="Add more details..."
                                />
                              </div>
                              <div>
                                <label className="block text-sm text-gray-300 mb-2">
                                  Image URL (optional)
                                </label>
                                <input
                                  value={postImageUrl}
                                  onChange={(e) =>
                                    setPostImageUrl(e.target.value)
                                  }
                                  className="w-full rounded-lg bg-[#060903] border border-green-700/50 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-green-500"
                                  placeholder="https://example.com/image.jpg"
                                />
                              </div>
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
                                  Create post
                                </button>
                              </div>
                            </form>
                          </AlertDialog.Content>
                        </AlertDialog.Portal>
                      </AlertDialog.Root>
                    </div>
                  )}

                  <div className="w-full bg-green-900/50 opacity-100 mb-8 pt-0.5"></div>

                  {/* Posts List */}
                  <div className="grid gap-6">
                    {posts.map((p, index) => (
                      <motion.article
                        key={p.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: index * 0.1,
                          duration: 0.3,
                        }}
                        className="rounded-lg bg-[#1a2332] border border-green-700/30 overflow-hidden hover:border-green-700/60 transition-all"
                      >
                        {p.imageUrl && (
                          <div className="w-full h-64 bg-[#060903]">
                            <img
                              src={p.imageUrl}
                              alt="post image"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="p-6">
                          <div className="font-medium text-white text-2xl mb-3 font-[family-name:var(--font-instrument-serif)]">
                            {p.question}
                          </div>
                          {p.description && (
                            <div
                              dangerouslySetInnerHTML={{
                                __html: p.description,
                              }}
                              className="text-gray-300 mb-4 leading-relaxed"
                            ></div>
                          )}

                          <div className="text-sm text-gray-400 mb-4">
                            By {p.author?.email ?? "(no email)"} ·{" "}
                            {new Date(p.createdAt).toLocaleString()}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t border-green-700/30">
                            <div className="text-sm text-gray-400">
                              {(p.comments || []).length} comments
                            </div>
                            <Link
                              href={`/classrooms/${id}/posts/${p.id}`}
                              className="px-4 py-2 rounded-lg border-2 border-green-700/50 text-white hover:bg-gradient-to-tr hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70 transition-all"
                            >
                              View discussion →
                            </Link>
                          </div>
                        </div>
                      </motion.article>
                    ))}
                    {posts.length === 0 && (
                      <div className="text-gray-400 text-lg text-center py-12">
                        No posts yet. Be the first to start a discussion!
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
