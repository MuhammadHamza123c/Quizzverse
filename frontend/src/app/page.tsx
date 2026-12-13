"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import {
  Sparkles, Brain, FileText, Users, Trophy, Zap, ArrowRight, Bot, Layers,
  BookOpen, Mic, Rocket, Shield, Star,
} from "lucide-react"

const TOPICS = [
  "Science", "Math", "History", "Biology", "Physics", "Programming", "Geography",
  "Space", "Music", "Chemistry", "Mythology", "Robotics", "Cooking", "Gaming", "Movies", "Literature",
]

const FEATURES = [
  {
    icon: Brain,
    title: "AI Quiz Generator",
    desc: "Type any topic and get multiple choice, true/false and fill-in-the-blank questions in seconds. Choose difficulty, count and timer.",
    href: "/quiz",
    span: "md:col-span-2",
    accent: "from-purple-500/25 to-fuchsia-500/5",
    iconColor: "text-purple-300",
  },
  {
    icon: FileText,
    title: "Document Quizzes",
    desc: "Upload a PDF, DOCX or TXT file and the AI builds a quiz from your own material.",
    href: "/documents",
    span: "",
    accent: "from-cyan-500/25 to-sky-500/5",
    iconColor: "text-cyan-300",
  },
  {
    icon: Users,
    title: "Multiplayer Rooms",
    desc: "Create a room with a 6-character code or QR invite. Everyone plays at their own pace while a live leaderboard tracks scores and speed bonuses.",
    href: "/rooms/create",
    span: "md:col-span-2",
    accent: "from-amber-500/25 to-orange-500/5",
    iconColor: "text-amber-300",
  },
  {
    icon: Layers,
    title: "Flashcard Review",
    desc: "Every wrong answer becomes a flashcard with an AI explanation.",
    href: "/review",
    span: "",
    accent: "from-emerald-500/25 to-teal-500/5",
    iconColor: "text-emerald-300",
  },
  {
    icon: Bot,
    title: "QuizzBot Tutor",
    desc: "Ask questions, get summaries and practice concepts. Upload audio, images or documents.",
    href: "/chat",
    span: "",
    accent: "from-violet-500/25 to-indigo-500/5",
    iconColor: "text-violet-300",
  },
  {
    icon: Trophy,
    title: "14 Achievements",
    desc: "Unlock badges as you play, study and win rooms, with a celebration every time.",
    href: "/achievements",
    span: "",
    accent: "from-rose-500/25 to-pink-500/5",
    iconColor: "text-rose-300",
  },
]

const STEPS = [
  { icon: Brain, title: "Choose a method", desc: "Pick a topic, upload a document, or join a room." },
  { icon: Sparkles, title: "AI writes the quiz", desc: "Smart questions are generated in seconds." },
  { icon: Zap, title: "Play solo or together", desc: "Answer at your own pace, with voice mode if you like." },
  { icon: Rocket, title: "Learn from mistakes", desc: "Wrong answers turn into flashcards you can review." },
]

const STATS = [
  { value: "30+", label: "Topics to pick from" },
  { value: "3", label: "Question types" },
  { value: "14", label: "Achievements" },
  { value: "6", label: "Character room codes" },
]

export default function Home() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
  }, [])

  return (
    <div className="relative overflow-hidden">
      {/* ──────────── Hero ──────────── */}
      <section className="relative px-4 pt-28 pb-20 md:pt-36">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-purple-600/20 blur-[140px] animate-float-slow" />
          <div className="absolute top-20 right-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[140px] animate-float-delayed" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-200 shadow-[0_0_30px_-8px_rgba(139,92,246,0.7)] animate-fade-in-up">
            <Sparkles className="h-3.5 w-3.5" /> Powered by AI
            <span className="mx-1 h-3 w-px bg-white/15" />
            <span className="text-purple-300/80">Learn, compete, master</span>
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl lg:text-8xl animate-fade-in-up">
            Learn smarter
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient-x">
              with AI quizzes
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-gray-400 md:text-xl animate-fade-in-up-delay">
            Create quizzes on any topic, turn your documents into practice, and compete with friends in real-time rooms.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-fade-in-up-delay-2">
            {user ? (
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.8)]"
              >
                Go to dashboard
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.8)]"
              >
                Get started free
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
            <Link
              href="/quiz"
              className="group inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-8 py-4 text-lg font-semibold text-gray-200 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
            >
              Try a quiz
              <Zap className="h-4 w-4 text-purple-300 transition-colors group-hover:text-purple-200" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-gray-500 animate-fade-in-up-delay-2">
            <span className="flex items-center gap-2"><Shield className="h-4 w-4 text-emerald-400/70" /> No credit card</span>
            <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-400/70" /> AI-powered</span>
            <span className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-400/70" /> Free to start</span>
          </div>

          {/* Product preview */}
          <div className="relative mx-auto mt-16 max-w-2xl animate-fade-in-up-delay-2" aria-hidden="true">
            <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-purple-500/25 via-transparent to-cyan-500/20 blur-3xl" />
            <div className="glass-strong relative overflow-hidden rounded-3xl shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-5 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/60" />
                </div>
                <span className="text-xs text-gray-500">Question 4 of 10 · Biology</span>
                <span className="text-xs font-semibold text-cyan-300">Score 30</span>
              </div>
              <div className="p-6 text-left sm:p-8">
                <div className="progress-bar mb-7">
                  <div className="progress-bar-fill" style={{ width: "40%" }} />
                </div>
                <p className="mb-6 text-lg font-semibold text-gray-100 sm:text-xl">
                  Which organelle is primarily responsible for producing ATP?
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {["Nucleus", "Mitochondrion", "Ribosome", "Golgi body"].map((opt, i) => (
                    <div
                      key={opt}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                        i === 1
                          ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200 shadow-[0_0_25px_-8px_rgba(16,185,129,0.6)]"
                          : "border-white/[0.06] bg-white/[0.02] text-gray-400"
                      }`}
                    >
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                        i === 1 ? "bg-emerald-400/20 text-emerald-200" : "bg-white/[0.05] text-gray-500"
                      }`}>
                        {"ABCD"[i]}
                      </span>
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating accents */}
            <div className="absolute -left-6 top-10 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#0d0d24]/90 px-4 py-3 shadow-xl backdrop-blur-xl md:flex animate-float">
              <Trophy className="h-4 w-4 text-amber-300" />
              <div className="text-left">
                <p className="text-xs font-semibold text-gray-100">Streak x3</p>
                <p className="text-[10px] text-gray-500">Keep it going</p>
              </div>
            </div>
            <div className="absolute -right-6 bottom-12 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#0d0d24]/90 px-4 py-3 shadow-xl backdrop-blur-xl md:flex animate-float-delayed">
              <Sparkles className="h-4 w-4 text-purple-300" />
              <div className="text-left">
                <p className="text-xs font-semibold text-gray-100">Generated by AI</p>
                <p className="text-[10px] text-gray-500">in under 5 seconds</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────── Topic strip ──────────── */}
      <section className="relative py-8 border-y border-white/[0.05] bg-white/[0.015]">
        <div className="flex w-max animate-marquee gap-3">
          {[...TOPICS, ...TOPICS].map((topic, i) => (
            <span
              key={`${topic}-${i}`}
              className="whitespace-nowrap rounded-full border border-white/[0.07] bg-white/[0.03] px-5 py-2 text-sm font-medium text-gray-400"
            >
              {topic}
            </span>
          ))}
        </div>
      </section>

      {/* ──────────── Stats ──────────── */}
      <section className="px-4 py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="glass rounded-2xl p-6 text-center transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-r from-purple-300 to-cyan-300 bg-clip-text text-4xl font-extrabold text-transparent md:text-5xl">
                {s.value}
              </div>
              <div className="mt-2 text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ──────────── Features (bento) ──────────── */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-purple-300">Features</p>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-5xl">Everything you need to study well</h2>
            <p className="mt-4 text-lg text-gray-400">From a quick practice quiz to a full study room with friends.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map((f) => (
              <Link
                key={f.title}
                href={f.href}
                className={`glass group relative overflow-hidden rounded-3xl p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-purple-400/30 ${f.span}`}
              >
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${f.accent} opacity-60 transition-opacity duration-500 group-hover:opacity-100`} />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-transform duration-500 group-hover:scale-110">
                    <f.icon className={`h-6 w-6 ${f.iconColor}`} />
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-gray-100">{f.title}</h3>
                  <p className="flex-1 leading-relaxed text-gray-400">{f.desc}</p>
                  <span className={`mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${f.iconColor} opacity-0 transition-all duration-300 group-hover:opacity-100`}>
                    Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── How it works ──────────── */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">How it works</p>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-5xl">From idea to quiz in four steps</h2>
          </div>

          <div className="relative grid gap-8 md:grid-cols-4">
            <div className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent md:block" />
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative text-center">
                <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/20 to-cyan-500/10 shadow-[0_10px_30px_-10px_rgba(139,92,246,0.6)]">
                  <step.icon className="h-7 w-7 text-purple-100" />
                  <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-[#0b0b1f] text-[11px] font-bold text-gray-300">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mb-2 font-bold text-gray-100">{step.title}</h3>
                <p className="text-sm leading-relaxed text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── Final CTA ──────────── */}
      <section className="px-4 py-20">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] p-[1px]">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/60 via-fuchsia-500/30 to-cyan-400/60" />
          <div className="relative overflow-hidden rounded-[calc(2rem-1px)] bg-[#0a0a1f]/95 px-6 py-16 text-center md:px-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-purple-500/25 blur-[100px]" />
            </div>
            <div className="relative">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-400/20 to-orange-500/10">
                <Trophy className="h-8 w-8 text-amber-300" />
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight md:text-5xl">Ready to start your quiz journey?</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-gray-400">
                Make your first quiz in under a minute, then challenge a friend to beat your score.
              </p>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                {user ? (
                  <Link href="/dashboard" className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all hover:-translate-y-0.5">
                    Go to dashboard <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                ) : (
                  <Link href="/signup" className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 px-8 py-4 text-lg font-semibold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all hover:-translate-y-0.5">
                    Create free account <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
                <Link href="/quiz" className="inline-flex items-center gap-2 rounded-2xl border border-white/10 px-8 py-4 text-lg font-semibold text-gray-200 transition-all hover:-translate-y-0.5 hover:bg-white/[0.04]">
                  <Mic className="h-4 w-4 text-cyan-300" /> Try voice mode
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────── Footer ──────────── */}
      <footer className="border-t border-white/[0.06] px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-gray-500 md:flex-row">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400/70" />
            <span className="font-semibold text-gray-300">QuizzVerse</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/quiz" className="transition-colors hover:text-gray-300">Generate</Link>
            <Link href="/rooms/join" className="transition-colors hover:text-gray-300">Join room</Link>
            <Link href="/chat" className="transition-colors hover:text-gray-300">QuizzBot</Link>
            <span>&copy; 2026 QuizzVerse</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
