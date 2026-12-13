"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { api } from "@/lib/api"
import BadgePopup from "@/components/BadgePopup"
import { Loader2, RotateCw, Trash2, CheckCircle2, BookOpen, ArrowRight } from "lucide-react"

interface Flashcard {
  id: string
  quiz_id: string
  quiz_title?: string
  question_text: string
  question_type: string
  options: Record<string, string> | null
  correct_answer: string
  user_wrong_answer: string | null
  explanation: string | null
  difficulty: string
  created_at: string
  reviewed: boolean
}

type Filter = "all" | "pending" | "reviewed"

export default function FlashcardsPage() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(true)
  const [flipped, setFlipped] = useState<Record<string, boolean>>({})
  const [filter, setFilter] = useState<Filter>("all")
  const [error, setError] = useState("")
  const [badgePopup, setBadgePopup] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return router.push("/login")
      try {
        const res = await api.flashcards.list()
        setFlashcards(res.flashcards || [])
      } catch (err: any) {
        setError(err.message)
      }
      setLoading(false)
    })
  }, [router])

  const toggleFlip = (id: string) => {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleReview = async (id: string) => {
    try {
      const res = await api.flashcards.toggleReview(id)
      const becameReviewed = res.flashcard.reviewed
      setFlashcards((prev) => prev.map((c) => (c.id === id ? { ...c, reviewed: becameReviewed } : c)))
      if (becameReviewed) {
        const reviewedCount = flashcards.filter((c) => c.id !== id && c.reviewed).length + 1
        const achRes = await api.achievements.check({ event: "flashcard_reviewed", data: { total_reviewed: reviewedCount } })
        if (achRes.new_achievements?.length > 0) setBadgePopup(achRes.new_achievements[0])
      }
    } catch {}
  }

  const handleDelete = async (id: string) => {
    try {
      await api.flashcards.delete(id)
      setFlashcards((prev) => prev.filter((c) => c.id !== id))
    } catch {}
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-300" />
      </div>
    )
  }

  const reviewedCount = flashcards.filter((c) => c.reviewed).length
  const total = flashcards.length
  const progress = total > 0 ? Math.round((reviewedCount / total) * 100) : 0
  const visible = flashcards.filter((c) =>
    filter === "all" ? true : filter === "reviewed" ? c.reviewed : !c.reviewed
  )

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: total },
    { key: "pending", label: "To review", count: total - reviewedCount },
    { key: "reviewed", label: "Reviewed", count: reviewedCount },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-28 pb-24">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-purple-300">Review</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Flashcards</h1>
            <p className="mt-3 max-w-lg text-gray-400">
              Every wrong answer becomes a card. Flip one to see the answer and the explanation.
            </p>
          </div>

          {total > 0 && (
            <div className="w-full rounded-2xl border border-white/10 bg-[#0e0e24] p-5 md:w-72">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm text-gray-400">Mastery</span>
                <span className="text-2xl font-extrabold text-white">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-3 text-xs text-gray-500">{reviewedCount} of {total} cards reviewed</p>
            </div>
          )}
        </header>

        {error && (
          <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>
        )}

        {total === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/25 bg-purple-500/10">
              <BookOpen className="h-7 w-7 text-purple-300" />
            </div>
            <h2 className="text-2xl font-bold">No flashcards yet</h2>
            <p className="mt-3 text-gray-400">
              Cards are created from questions you get wrong in quizzes. Take a quiz and they will appear here.
            </p>
            <Link
              href="/quiz"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-purple-400"
            >
              Take a quiz <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="mb-8 inline-flex gap-1 rounded-xl border border-white/10 bg-[#0e0e24] p-1">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  aria-pressed={filter === f.key}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    filter === f.key ? "bg-white/[0.08] text-white" : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {f.label} <span className="ml-1.5 text-xs opacity-60">{f.count}</span>
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="py-16 text-center text-gray-500">Nothing in this view yet.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((card) => {
                  const isFlipped = !!flipped[card.id]
                  return (
                    <article key={card.id} className="flex flex-col">
                      {/* Card (click to flip) */}
                      <button
                        type="button"
                        onClick={() => toggleFlip(card.id)}
                        aria-label={isFlipped ? "Show question" : "Show answer"}
                        className="group relative min-h-[260px] w-full text-left perspective-[1000px]"
                      >
                        <div className={`relative h-full min-h-[260px] transition-transform duration-500 transform-3d ${isFlipped ? "rotate-y-180" : ""}`}>
                          {/* Front: question */}
                          <div className={`absolute inset-0 flex flex-col rounded-2xl border p-6 backface-hidden transition-colors ${
                            card.reviewed ? "border-emerald-400/25 bg-[#0c1a18]" : "border-white/10 bg-[#0e0e24] group-hover:border-purple-400/30"
                          }`}>
                            <div className="mb-4 flex items-center gap-2">
                              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                                card.difficulty === "easy" ? "bg-emerald-500/15 text-emerald-300"
                                  : card.difficulty === "hard" ? "bg-red-500/15 text-red-300"
                                  : "bg-amber-500/15 text-amber-300"
                              }`}>{card.difficulty}</span>
                              {card.reviewed && (
                                <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Reviewed
                                </span>
                              )}
                            </div>
                            {card.quiz_title && <p className="mb-3 truncate text-xs text-gray-500">{card.quiz_title}</p>}
                            <p className="flex-1 text-lg font-semibold leading-snug text-gray-100">{card.question_text}</p>
                            <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-500">
                              <RotateCw className="h-3 w-3" /> Click to see the answer
                            </p>
                          </div>

                          {/* Back: answer */}
                          <div className={`absolute inset-0 flex flex-col rounded-2xl border p-6 backface-hidden rotate-y-180 ${
                            card.reviewed ? "border-emerald-400/25 bg-[#0c1a18]" : "border-purple-400/25 bg-[#120f2a]"
                          }`}>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Correct answer</p>
                            <p className="mt-2 text-lg font-bold text-emerald-300">
                              {card.options?.[card.correct_answer] || card.correct_answer}
                            </p>
                            {card.explanation && (
                              <>
                                <p className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">Why</p>
                                <p className="mt-2 overflow-y-auto text-sm leading-relaxed text-gray-300">{card.explanation}</p>
                              </>
                            )}
                            <p className="mt-auto pt-4 flex items-center gap-1.5 text-xs text-gray-500">
                              <RotateCw className="h-3 w-3" /> Click to flip back
                            </p>
                          </div>
                        </div>
                      </button>

                      {/* Footer actions */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleReview(card.id)}
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            card.reviewed
                              ? "bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                              : "bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {card.reviewed ? "Reviewed" : "Mark as reviewed"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(card.id)}
                          aria-label="Delete flashcard"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-500/10 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
      <BadgePopup badge={badgePopup} onClose={() => setBadgePopup(null)} />
    </div>
  )
}
