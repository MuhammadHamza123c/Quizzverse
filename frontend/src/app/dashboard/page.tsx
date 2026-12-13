"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import { api } from "@/lib/api"
import { Brain, FileText, Users, Sparkles, Clock, Zap, TrendingUp, ArrowRight, BarChart3, X, Target, Trophy } from "lucide-react"
import type { Quiz } from "@/types"

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return router.push("/login")
      setUser(data.session.user)
      try {
        const [profileData, quizData] = await Promise.all([
          api.users.getProfile(),
          api.quizzes.list(),
        ])
        setProfile(profileData)
        setQuizzes(quizData || [])
      } catch {}
      setLoading(false)
    })
  }, [router])

  const handleDeleteQuiz = async (quizId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await api.quizzes.delete(quizId)
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId))
    } catch {}
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner spinner-lg" />
      </div>
    )
  }

  const played = profile?.total_quizzes_played || 0
  const totalScore = profile?.total_score || 0
  const avgScore = played > 0 ? Math.round(totalScore / played) : null
  const name = profile?.full_name || user?.email?.split("@")[0] || "there"
  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  const stats = [
    { label: "Total Quizzes", value: quizzes.length, icon: Brain, accent: "from-purple-500 to-violet-600", glow: "shadow-purple-500/25" },
    { label: "Quizzes Played", value: played, icon: BarChart3, accent: "from-cyan-400 to-blue-500", glow: "shadow-cyan-500/25" },
    { label: "Total Score", value: totalScore, icon: TrendingUp, accent: "from-amber-400 to-orange-500", glow: "shadow-amber-500/25" },
    { label: "Avg Score", value: avgScore ?? "—", icon: Target, accent: "from-emerald-400 to-teal-500", glow: "shadow-emerald-500/25" },
  ]

  const quickActions = [
    { href: "/quiz", icon: Brain, label: "Generate Quiz", desc: "Pick any topic and let AI write the questions", accent: "from-purple-500/20 to-fuchsia-500/10", iconColor: "text-purple-300" },
    { href: "/documents", icon: FileText, label: "Upload Document", desc: "Turn a PDF, DOCX or TXT into a quiz", accent: "from-cyan-500/20 to-sky-500/10", iconColor: "text-cyan-300" },
    { href: "/rooms/create", icon: Users, label: "Create Room", desc: "Challenge friends in real time", accent: "from-amber-500/20 to-orange-500/10", iconColor: "text-amber-300" },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-24 pb-24">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-purple-600/15 blur-[130px]" />
        <div className="absolute top-1/2 -left-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        {/* Hero greeting */}
        <section className="glass relative mb-8 overflow-hidden rounded-3xl p-6 md:p-10 animate-fade-in-up">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/15 via-transparent to-cyan-500/10 pointer-events-none" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-300">{greeting}</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">
                Hey, <span className="bg-gradient-to-r from-purple-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">{name}</span>
              </h1>
              <p className="mt-3 max-w-lg text-gray-400">
                {quizzes.length === 0
                  ? "Your study space is ready. Create your first quiz and start learning."
                  : `You have ${quizzes.length} ${quizzes.length === 1 ? "quiz" : "quizzes"} ready. Keep the streak going.`}
              </p>
            </div>
            <Link
              href="/quiz"
              className="group inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 px-6 py-3.5 font-semibold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.8)] md:self-auto"
            >
              <Sparkles className="h-4 w-4" /> New Quiz
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="glass group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/30 animate-fade-in-up"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.accent} shadow-lg ${stat.glow}`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <div className="text-3xl font-extrabold tracking-tight">{stat.value}</div>
              <div className="mt-1 text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </section>

        {/* Quick actions */}
        <div className="mb-4 flex items-center gap-2.5">
          <Zap className="h-4 w-4 text-purple-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Quick actions</h2>
        </div>
        <section className="mb-12 grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="glass group relative overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/30"
            >
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${action.accent} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />
              <div className="relative flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <action.icon className={`h-5 w-5 ${action.iconColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-100">{action.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-500">{action.desc}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 text-gray-600 transition-all group-hover:translate-x-1 group-hover:text-purple-300" />
              </div>
            </Link>
          ))}
        </section>

        {/* Recent quizzes */}
        <div className="mb-4 flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-purple-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Recent quizzes</h2>
        </div>

        {quizzes.length === 0 ? (
          <div className="glass relative overflow-hidden rounded-3xl p-12 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-cyan-500/10 pointer-events-none" />
            <div className="relative">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/25 to-cyan-500/15 border border-white/10">
                <Trophy className="h-8 w-8 text-purple-200" />
              </div>
              <p className="mb-6 text-gray-400">No quizzes yet. Create your first one and it will show up here.</p>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4" /> Create your first quiz
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.slice(0, 6).map((quiz, i) => {
              const accent =
                quiz.difficulty === "easy" ? "from-emerald-400 to-teal-500"
                : quiz.difficulty === "hard" ? "from-red-400 to-rose-500"
                : "from-amber-400 to-orange-500"
              return (
                <Link
                  key={quiz.id}
                  href={`/quiz/${quiz.id}`}
                  className="glass group relative block overflow-hidden rounded-2xl p-5 pl-6 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/30 animate-fade-in-up"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <span className={`absolute inset-y-4 left-0 w-1 rounded-r-full bg-gradient-to-b ${accent}`} />
                  <button
                    onClick={(e) => handleDeleteQuiz(quiz.id, e)}
                    aria-label="Delete quiz"
                    className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.05] opacity-0 transition-all hover:bg-red-500/20 group-hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5 text-gray-400 hover:text-red-400" />
                  </button>
                  <div className="mb-3 flex items-center gap-2">
                    <span className={`badge ${
                      quiz.difficulty === "easy" ? "badge-easy" : quiz.difficulty === "medium" ? "badge-medium" : "badge-hard"
                    }`}>{quiz.difficulty}</span>
                    <span className="text-xs capitalize text-gray-600">{quiz.source}</span>
                  </div>
                  <h3 className="mb-4 truncate pr-8 font-semibold text-gray-100 transition-colors group-hover:text-purple-200">{quiz.title}</h3>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{quiz.question_count} questions</span>
                    <span>{new Date(quiz.created_at).toLocaleDateString()}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
