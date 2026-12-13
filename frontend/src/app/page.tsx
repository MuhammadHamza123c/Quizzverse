"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { ArrowRight, Brain, FileText, Users, Layers, Bot, Trophy } from "lucide-react"

const TOPICS = [
  "Science", "Math", "History", "Biology", "Physics", "Programming", "Geography",
  "Space", "Music", "Chemistry", "Mythology", "Robotics", "Cooking", "Gaming", "Movies", "Literature",
]

const FEATURES = [
  { n: "01", icon: Brain, title: "AI quiz generator", desc: "Any topic becomes multiple choice, true/false and fill-in-the-blank questions in seconds.", href: "/quiz" },
  { n: "02", icon: FileText, title: "Quizzes from documents", desc: "Upload a PDF, DOCX or TXT and practice on your own material.", href: "/documents" },
  { n: "03", icon: Users, title: "Multiplayer rooms", desc: "Share a 6-character code or QR invite. Everyone plays at their own pace on a live leaderboard.", href: "/rooms/create" },
  { n: "04", icon: Layers, title: "Flashcard review", desc: "Every wrong answer becomes a flashcard with an AI explanation.", href: "/review" },
  { n: "05", icon: Bot, title: "QuizzBot tutor", desc: "Ask anything, get summaries, or upload audio and files to study from.", href: "/chat" },
  { n: "06", icon: Trophy, title: "14 achievements", desc: "Badges for playing, studying and winning rooms, with a celebration each time.", href: "/achievements" },
]

const STEPS = [
  "Pick a topic, upload a document, or join a room.",
  "AI writes the questions in seconds.",
  "Play solo or with friends, with voice mode if you like.",
  "Review the questions you missed as flashcards.",
]

export default function Home() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
  }, [])

  const primaryHref = user ? "/dashboard" : "/signup"
  const primaryLabel = user ? "Go to dashboard" : "Get started free"

  return (
    <div className="bg-[#07070f] text-[#f1f1ff]">
      {/* ──────────── Hero ──────────── */}
      <section className="px-6 pt-32 pb-24 md:pt-40">
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="mb-6 text-sm font-medium text-purple-300">AI-powered quizzes, rooms and flashcards</p>
            <h1 className="text-[3.25rem] font-extrabold leading-[1.02] tracking-[-0.03em] md:text-7xl">
              Study like it's a <span className="text-purple-400">game</span> you want to win.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#9494b8]">
              Generate a quiz on any topic, turn your notes into practice, and race friends in real-time rooms.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={primaryHref}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-500 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-purple-400"
              >
                {primaryLabel} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-[#f1f1ff] transition-colors hover:border-white/30 hover:bg-white/[0.04]"
              >
                Try a quiz
              </Link>
            </div>
          </div>

          {/* Quiz preview */}
          <div aria-hidden="true" className="relative">
            <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
              <div className="mb-6 flex items-center justify-between text-xs text-[#6b6b8f]">
                <span>Question 4 of 10 · Biology</span>
                <span className="font-semibold text-purple-300">Score 30</span>
              </div>
              <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div className="h-full w-[40%] rounded-full bg-purple-500" />
              </div>
              <p className="mb-6 text-xl font-semibold leading-snug">
                Which organelle is mainly responsible for producing ATP?
              </p>
              <div className="space-y-2.5">
                {["Nucleus", "Mitochondrion", "Ribosome", "Golgi body"].map((opt, i) => (
                  <div
                    key={opt}
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                      i === 1
                        ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                        : "border-white/[0.08] bg-white/[0.02] text-[#9494b8]"
                    }`}
                  >
                    <span className="w-5 text-xs font-bold opacity-60">{"ABCD"[i]}</span>
                    {opt}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-xl border border-white/10 bg-[#14142e] px-4 py-3 text-sm shadow-xl">
              <span className="font-semibold text-amber-300">Streak ×3</span>
              <span className="ml-2 text-[#6b6b8f]">keep going</span>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────── Topic strip ──────────── */}
      <section className="overflow-hidden border-y border-white/[0.06] py-6">
        <div className="flex w-max animate-marquee gap-10">
          {[...TOPICS, ...TOPICS].map((t, i) => (
            <span key={`${t}-${i}`} className="whitespace-nowrap text-sm font-medium uppercase tracking-[0.18em] text-[#5a5a7a]">
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* ──────────── Features ──────────── */}
      <section className="px-6 py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 max-w-2xl">
            <p className="mb-4 text-sm font-medium text-purple-300">What's inside</p>
            <h2 className="text-4xl font-extrabold tracking-[-0.02em] md:text-5xl">Everything for practice, in one place.</h2>
          </div>

          <div className="grid border-t border-l border-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <Link
                key={f.title}
                href={f.href}
                className="group border-r border-b border-white/[0.08] p-8 transition-colors hover:bg-white/[0.025]"
              >
                <div className="mb-10 flex items-center justify-between">
                  <f.icon className="h-6 w-6 text-purple-300" />
                  <span className="text-xs font-semibold text-[#4a4a6a]">{f.n}</span>
                </div>
                <h3 className="mb-3 text-xl font-bold">{f.title}</h3>
                <p className="leading-relaxed text-[#8a8aaa]">{f.desc}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-300 opacity-0 transition-opacity group-hover:opacity-100">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────── How it works ──────────── */}
      <section className="px-6 py-28">
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="mb-4 text-sm font-medium text-purple-300">How it works</p>
            <h2 className="text-4xl font-extrabold tracking-[-0.02em] md:text-5xl">From idea to quiz in four steps.</h2>
          </div>
          <ol className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-6 py-6">
                <span className="text-2xl font-extrabold text-purple-400/70">0{i + 1}</span>
                <p className="pt-1 text-lg text-[#c8c8e0]">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ──────────── Final CTA ──────────── */}
      <section className="px-6 py-28">
        <div className="mx-auto max-w-5xl rounded-3xl border border-purple-500/25 bg-[#0e0e24] px-8 py-20 text-center">
          <h2 className="text-4xl font-extrabold tracking-[-0.02em] md:text-6xl">Make your first quiz in a minute.</h2>
          <p className="mx-auto mt-5 max-w-lg text-lg text-[#9494b8]">Then challenge a friend to beat your score.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href={primaryHref}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-500 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-purple-400"
            >
              {user ? "Go to dashboard" : "Create free account"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/rooms/join" className="inline-flex items-center rounded-xl border border-white/15 px-7 py-3.5 font-semibold transition-colors hover:bg-white/[0.04]">
              Join a room
            </Link>
          </div>
        </div>
      </section>

      {/* ──────────── Footer ──────────── */}
      <footer className="border-t border-white/[0.06] px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-[#5a5a7a] md:flex-row">
          <span className="font-semibold text-[#c8c8e0]">QuizzVerse</span>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/quiz" className="hover:text-[#c8c8e0]">Generate</Link>
            <Link href="/rooms/join" className="hover:text-[#c8c8e0]">Join room</Link>
            <Link href="/chat" className="hover:text-[#c8c8e0]">QuizzBot</Link>
            <span>&copy; 2026 QuizzVerse</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
