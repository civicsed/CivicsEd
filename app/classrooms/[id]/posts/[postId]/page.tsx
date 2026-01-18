"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import * as motion from "motion/react-client";
import Nav from "@/components/Navbar";
import Link from "next/link";
import CommentForm from "@/components/CommentForm";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const classroomId = params?.id as string;
  const postId = params?.postId as string;
  const { status } = useSession();

  const [post, setPost] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated") fetchPost();
  }, [status, classroomId, postId]);

  async function fetchPost() {
    if (!classroomId || !postId) return;
    setLoading(true);
    const res = await fetch(`/api/classrooms/${classroomId}/posts`);
    const data = await res.json();
    const found = (data?.posts || []).find(
      (p: any) => String(p.id) === String(postId)
    );
    setPost(found || null);
    setLoading(false);
  }

  async function createComment(content: string) {
    if (!classroomId || !postId)
      return { success: false, error: "Missing ids" };
    try {
      const res = await fetch(
        `/api/classrooms/${classroomId}/posts/${postId}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        await fetchPost();
        return { success: true, comment: json?.comment };
      }
      if (res.status === 422) {
        return { success: false, ai: json?.ai ?? json };
      }
      return {
        success: false,
        error: json?.error ?? `Request failed (${res.status})`,
      };
    } catch (err: any) {
      return { success: false, error: err?.message ?? String(err) };
    }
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

  if (!classroomId || !postId) {
    return (
      <main className="min-h-screen max-w-screen font-[family-name:var(--font-geist-sans)]">
        <div className="bg-[#060903] min-h-screen">
          <Nav />
          <div className="flex items-center justify-center min-h-[80vh]">
            <p className="text-white text-xl opacity-65">Missing ids</p>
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
        <header className="w-full h-[60vh] min-h-fit pb-8 overflow-hidden">
          <div className="absolute w-full object-cover h-[60vh] overflow-hidden">
            <img
              className="md:brightness-30 brightness-30 w-full object-cover h-[60vh] overflow-hidden"
              src={(post?.imageUrl as string) || "/hero/splash-image.png"}
              alt={
                post?.question ? `${post.question} header image` : "Post header"
              }
            />
          </div>
          <div className="flex flex-col z-30 h-full -mt-8 items-center justify-center  pt-[max(8.75rem,10vh)]">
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
                    {post?.question ?? ""}
                  </div>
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
                  href={`/classrooms/${classroomId}`}
                  className="px-2.5 hover:bg-gradient-to-tr  py-1.5 border-2 rounded-lg w-fit  sm:float-right tracking-tight sm:text-lg text-sm text-white opacity-65 hover:opacity-100 text-left sm:text-right hover:text-white hover:from-[#1a772d]/70 hover:via-[#1b6628]/70 hover:to-[#3e603c]/70"
                >
                  ← classroom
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
              {loading ? (
                <p className="text-white opacity-65 text-lg text-center">
                  Loading…
                </p>
              ) : post ? (
                <>
                  {/* Post Content integrated into layout */}
                  <section className="mb-10">
                    <div className="space-y-6">
                      {post.description && (
                        <p
                          dangerouslySetInnerHTML={{ __html: post.description }}
                          className="text-gray-200 text-lg leading-relaxed max-w-4xl"
                        ></p>
                      )}
                      <div className="text-sm text-gray-400 pt-4 border-t border-green-700/30 max-w-4xl">
                        Posted by {post.author?.email ?? "(no email)"} ·{" "}
                        {new Date(post.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </section>

                  <div className="w-full bg-green-900/50 opacity-100 mb-8 pt-0.5"></div>

                  {/* Comments Section */}
                  <section>
                    <h2 className="font-semibold text-white text-3xl mb-6 font-[family-name:var(--font-instrument-serif)]">
                      Discussion ({(post.comments || []).length})
                    </h2>

                    {/* Comment Form */}
                    <div className="bg-[#1a2332] rounded-lg p-6 border border-green-700/30 mb-8">
                      <h3 className="font-semibold text-white text-xl mb-4 font-[family-name:var(--font-instrument-serif)]">
                        Add your comment
                      </h3>
                      <CommentForm onSubmit={createComment} />
                    </div>

                    {/* Comments List */}
                    <div className="space-y-4">
                      {(post.comments || []).map((c: any, index: number) => (
                        <motion.div
                          key={c.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: index * 0.1,
                            duration: 0.3,
                          }}
                          className="rounded-lg bg-[#1a2332] border border-green-700/30 p-6 hover:border-green-700/60 transition-all"
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="text-sm font-medium text-green-400">
                                  {c.author?.email ?? "(no email)"}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {new Date(c.createdAt).toLocaleString()}
                                </div>
                              </div>
                              <div className="text-gray-300 leading-relaxed">
                                {c.content}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {(post.comments || []).length === 0 && (
                        <div className="text-gray-400 text-lg text-center py-12">
                          No comments yet. Be the first to share your thoughts!
                        </div>
                      )}
                    </div>
                  </section>
                </>
              ) : (
                <div className="text-gray-400 text-lg text-center py-12">
                  Post not found.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
