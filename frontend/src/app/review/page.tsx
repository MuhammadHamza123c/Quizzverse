"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { api } from "@/lib/api"
import BadgePopup from "@/components/BadgePopup"
import { Loader2, CheckCircle2, Circle, ChevronDown, AlertCircle, ArrowRight, BookOpen, Check } from "lucide-react"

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

type StatusFilter = "all" | "unreviewed" | "reviewed"
type DifficultyFilter = "all" | "easy" | "medium" | "hard"

export default function ReviewPage() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all")
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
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

  const filteredCards = useMemo(() => {
    let cards = flashcards
    if (filter === "unreviewed") cards = cards.filter((c) => !c.reviewed)
    if (filter === "reviewed") cards = cards.filter((c) => c.reviewed)
    if (difficultyFilter !== "all") cards = cards.filter((c) => c.difficulty === difficultyFilter)
    return cards
  }, [flashcards, filter, difficultyFilter])

  const grouped = useMemo(() => {
    const map: Record<string, Flashcard[]> = {}
    for (const card of filteredCards) {
      const key = card.quiz_title || "Untitled quiz"
      if (!map[key]) map[key] = []
      map[key].push(card)
    }
    return map
  }, [filteredCards])

  const stats = useMemo(() => ({
    total: flashcards.length,
    reviewed: flashcards.filter((c) => c.reviewed).length,
    unreviewed: flashcards.filter((c) => !c.reviewed).length,
  }), [flashcards])

  const percent = stats.total > 0 ? Math.round((stats.reviewed / stats.total) * 100) : 0

  const handleToggleReview = async (id: string) => {
    try {
      const res = await api.flashcards.toggleReview(id)
      const becameReviewed = res.flashcard.reviewed
      setFlashcards((prev) =>
        prev.map((c) => (c.id === id ? { ...c, reviewed: becameReviewed } : c))
      )
      if (becameReviewed) {
        const reviewedCount = flashcards.filter((c) => c.id !== id && c.reviewed).length + 1
        const achRes = await api.achievements.check({
          event: "flashcard_reviewed",
          data: { total_reviewed: reviewedCount },
        })
        if (achRes.new_achievements?.length > 0) setBadgePopup(achRes.new_achievements[0])
      }
    } catch {}
  }

  const handleMarkAllReviewed = async (cards: Flashcard[]) => {
    const unreviewed = cards.filter((c) => !c.reviewed)
    for (const card of unreviewed) {
      await api.flashcards.toggleReview(card.id).catch(() => {})
      setFlashcards((prev) =>
        prev.map((c) => (c.id === card.id ? { ...c, reviewed: true } : c))
      )
    }
    if (unreviewed.length > 0) {
      const reviewedCount = flashcards.filter((c) => c.reviewed).length + unreviewed.length
      api.achievements.check({ event: "flashcard_reviewed", data: { total_reviewed: reviewedCount } })
        .then((res) => { if (res.new_achievements?.length > 0) setBadgePopup(res.new_achievements[0]) })
        .catch(() => {})
    }
  }

  const toggleGroup = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-300" />
      </div>
    )
  }

  const statusOptions: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: stats.total },
    { key: "unreviewed", label: "To review", count: stats.unreviewed },
    { key: "reviewed", label: "Reviewed", count: stats.reviewed },
  ]

  const difficultyOptions: { key: DifficultyFilter; label: string }[] = [
    { key: "all", label: "Any level" },
    { key: "easy", label: "Easy" },
    { key: "medium", label: "Medium" },
    { key: "hard", label: "Hard" },
  ]

  const difficultyTone = (d: string) =>
    d === "easy" ? "bg-emerald-500/15 text-emerald-300"
    : d === "hard" ? "bg-red-500/15 text-red-300"
    : "bg-amber-500/15 text-amber-300"

  const noCards = flashcards.length === 0
  const noMatches = !noCards && Object.keys(grouped).length === 0

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-28 pb-24">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-rose-300">Review</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Wrong answer bank</h1>
            <p className="mt-3 max-w-lg text-gray-400">
              Every question you missed, grouped by quiz. Review them until they stick.
            </p>
          </div>

          {stats.total > 0 && (
            <div className="grid w-full grid-cols-3 gap-3 md:w-auto">
              {[
                { label: "Total", value: stats.total, tone: "text-white" },
                { label: "To review", value: stats.unreviewed, tone: "text-rose-300" },
                { label: "Reviewed", value: stats.reviewed, tone: "text-emerald-300" },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/10 bg-[#0e0e24] px-5 py-4 md:min-w-[110px]">
                  <div className={`text-2xl font-extrabold ${s.tone}`}>{s.value}</div>
                  <div className="mt-0.5 text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </header>

        {stats.total > 0 && (
          <div className="mb-10">
            <div className="mb-2 flex justify-between text-xs text-gray-500">
              <span>Mastery</span>
              <span className="font-semibold text-gray-300">{percent}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
          </div>
        )}

        {error && (
          <div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>
        )}

        {/* Filters */}
        {!noCards && (
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex gap-1 rounded-xl border border-white/10 bg-[#0e0e24] p-1">
              {statusOptions.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  aria-pressed={filter === f.key}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    filter === f.key ? "bg-white/[0.08] text-white" : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {f.label} <span className="ml-1 text-xs opacity-60">{f.count}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {difficultyOptions.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDifficultyFilter(d.key)}
                  aria-pressed={difficultyFilter === d.key}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    difficultyFilter === d.key
                      ? "border-purple-400/40 bg-purple-500/10 text-purple-200"
                      : "border-white/10 text-gray-500 hover:border-white/20 hover:text-gray-300"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty states */}
        {noCards && (
          <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-400/10">
              <CheckCircle2 className="h-7 w-7 text-emerald-300" />
            </div>
            <h2 className="text-2xl font-bold">No wrong answers</h2>
            <p className="mt-3 text-gray-400">
              You have not missed any questions yet. Take a quiz and any mistakes will show up here.
            </p>
            <Link href="/quiz" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-purple-400">
              Take a quiz <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {noMatches && (
          <p className="py-16 text-center text-gray-500">Nothing matches these filters.</p>
        )}

        {/* Groups */}
        {!noCards && !noMatches && (
          <div className="space-y-6">
            {Object.entries(grouped).map(([quizTitle, cards]) => {
              const isOpen = !collapsed[quizTitle]
              const left = cards.filter((c) => !c.reviewed).length
              return (
                <section key={quizTitle} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e24]">
                  {/* Group header */}
                  <div className="flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => toggleGroup(quizTitle)}
                      aria-expanded={isOpen}
                      className="flex min-w-0 items-center gap-3 text-left"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-500/10">
                        <BookOpen className="h-4 w-4 text-purple-300" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate font-semibold text-gray-100">{quizTitle}</h2>
                        <p className="text-xs text-gray-500">
                          {left > 0 ? `${left} to review` : "All reviewed"} · {cards.length - left}/{cards.length} done
                        </p>
                      </div>
                      <ChevronDown className={`ml-1 h-4 w-4 shrink-0 text-gray-500 transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                    </button>

                    {left > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMarkAllReviewed(cards)}
                        className="inline-flex items-center gap-2 self-start rounded-lg bg-emerald-400/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-400/15 sm:self-auto"
                      >
                        <Check className="h-3.5 w-3.5" /> Mark all reviewed
                      </button>
                    )}
                  </div>

                  {/* Cards */}
                  {isOpen && (
                    <ul className="divide-y divide-white/[0.05]">
                      {cards.map((card, ci) => {
                        const hasOptions = card.options && Object.keys(card.options).length > 0
                        return (
                          <li key={card.id} className="group p-5 transition-colors hover:bg-white/[0.015]">
                            <div className="flex items-start gap-4">
                              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                card.reviewed ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
                              }`}>
                                {card.reviewed ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                              </span>

                              <div className="min-w-0 flex-1">
                                <p className="font-semibold leading-relaxed text-gray-100">{card.question_text}</p>

                                {/* Answers */}
                                {hasOptions ? (
                                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                                    {Object.entries(card.options!).map(([key, val]) => {
                                      const isCorrect = key === card.correct_answer
                                      const isUserWrong = key === card.user_wrong_answer
                                      const tone = isCorrect
                                        ? "border-emerald-400/35 bg-emerald-400/[0.07] text-emerald-100"
                                        : isUserWrong
                                          ? "border-red-400/35 bg-red-400/[0.07] text-red-100"
                                          : "border-white/[0.06] bg-white/[0.015] text-gray-500"
                                      const tag = isCorrect && isUserWrong
                                        ? "Your answer, correct"
                                        : isCorrect
                                          ? "Correct"
                                          : isUserWrong
                                            ? "Your answer"
                                            : ""
                                      const tagTone = isCorrect ? "text-emerald-300" : "text-red-300"
                                      return (
                                        <div key={key} className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm ${tone}`}>
                                          <span className="min-w-0 truncate">
                                            <span className="mr-2 font-bold opacity-70">{key}</span>
                                            {val}
                                          </span>
                                          {tag && <span className={`shrink-0 text-[11px] font-semibold ${tagTone}`}>{tag}</span>}
                                        </div>
                                      )
                                    })}
                                  </div>
                                ) : (
                                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                                    <span className="rounded-lg border border-red-400/35 bg-red-400/[0.07] px-3 py-2 text-red-100">
                                      <span className="mr-1.5 text-xs font-semibold text-red-300">You</span>
                                      {card.user_wrong_answer || "(empty)"}
                                    </span>
                                    <span className="rounded-lg border border-emerald-400/35 bg-emerald-400/[0.07] px-3 py-2 text-emerald-100">
                                      <span className="mr-1.5 text-xs font-semibold text-emerald-300">Correct</span>
                                      {card.correct_answer}
                                    </span>
                                  </div>
                                )}

                                {card.explanation && (
                                  <p className="mt-4 border-l-2 border-purple-400/30 pl-3 text-sm leading-relaxed text-gray-400">
                                    {card.explanation}
                                  </p>
                                )}

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-center gap-2.5 text-xs text-gray-500">
                                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${difficultyTone(card.difficulty)}`}>
                                      {card.difficulty}
                                    </span>
                                    {card.created_at && <span>{new Date(card.created_at).toLocaleDateString()}</span>}
                                    <span className="text-gray-600">#{ci + 1}</span>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleToggleReview(card.id)}
                                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                                      card.reviewed
                                        ? "bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15"
                                        : "bg-white/[0.05] text-gray-300 hover:bg-white/[0.09]"
                                    }`}
                                  >
                                    {card.reviewed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                                    {card.reviewed ? "Reviewed" : "Mark as reviewed"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </div>
      <BadgePopup badge={badgePopup} onClose={() => setBadgePopup(null)} />
    </div>
  )
}
