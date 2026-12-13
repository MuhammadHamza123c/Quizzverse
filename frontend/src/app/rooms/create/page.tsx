"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"
import { supabase } from "@/lib/supabase"
import { Brain, Sparkles, Loader2, Clock, Atom, Calculator, FlaskConical, Landmark, Microscope, Globe, ScrollText, Lightbulb, Dna, Telescope, Palette, Music, Dumbbell, Leaf, Cpu, HeartPulse, Users, Copy, Check, ArrowLeft, Wrench, Stethoscope, PawPrint, Languages, BookOpen, Bot, Briefcase, Video, Share2, ChefHat, Rocket, Shirt, Gamepad2, TreePine, Clapperboard, Volume2, FileText, Pencil, Minus, Plus } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

const TOPICS = [
  { label: "Science", icon: Atom, gradient: "from-cyan-500/10 to-blue-600/5", border: "hover:border-cyan-500/25", text: "text-cyan-400", bg: "bg-cyan-500/10" },
  { label: "Math", icon: Calculator, gradient: "from-purple-500/10 to-purple-600/5", border: "hover:border-purple-500/25", text: "text-purple-400", bg: "bg-purple-500/10" },
  { label: "Physics", icon: FlaskConical, gradient: "from-amber-500/10 to-orange-600/5", border: "hover:border-amber-500/25", text: "text-amber-400", bg: "bg-amber-500/10" },
  { label: "History", icon: Landmark, gradient: "from-orange-500/10 to-red-600/5", border: "hover:border-orange-500/25", text: "text-orange-400", bg: "bg-orange-500/10" },
  { label: "Biology", icon: Microscope, gradient: "from-emerald-500/10 to-green-600/5", border: "hover:border-emerald-500/25", text: "text-emerald-400", bg: "bg-emerald-500/10" },
  { label: "Geography", icon: Globe, gradient: "from-blue-500/10 to-indigo-600/5", border: "hover:border-blue-500/25", text: "text-blue-400", bg: "bg-blue-500/10" },
  { label: "Literature", icon: ScrollText, gradient: "from-pink-500/10 to-rose-600/5", border: "hover:border-pink-500/25", text: "text-pink-400", bg: "bg-pink-500/10" },
  { label: "Technology", icon: Lightbulb, gradient: "from-violet-500/10 to-purple-600/5", border: "hover:border-violet-500/25", text: "text-violet-400", bg: "bg-violet-500/10" },
  { label: "Chemistry", icon: Dna, gradient: "from-teal-500/10 to-emerald-600/5", border: "hover:border-teal-500/25", text: "text-teal-400", bg: "bg-teal-500/10" },
  { label: "Astronomy", icon: Telescope, gradient: "from-indigo-500/10 to-blue-600/5", border: "hover:border-indigo-500/25", text: "text-indigo-400", bg: "bg-indigo-500/10" },
  { label: "Art", icon: Palette, gradient: "from-rose-500/10 to-pink-600/5", border: "hover:border-rose-500/25", text: "text-rose-400", bg: "bg-rose-500/10" },
  { label: "Music", icon: Music, gradient: "from-fuchsia-500/10 to-purple-600/5", border: "hover:border-fuchsia-500/25", text: "text-fuchsia-400", bg: "bg-fuchsia-500/10" },
  { label: "Sports", icon: Dumbbell, gradient: "from-red-500/10 to-orange-600/5", border: "hover:border-red-500/25", text: "text-red-400", bg: "bg-red-500/10" },
  { label: "Nature", icon: Leaf, gradient: "from-green-500/10 to-emerald-600/5", border: "hover:border-green-500/25", text: "text-green-400", bg: "bg-green-500/10" },
  { label: "Programming", icon: Cpu, gradient: "from-sky-500/10 to-cyan-600/5", border: "hover:border-sky-500/25", text: "text-sky-400", bg: "bg-sky-500/10" },
  { label: "Psychology", icon: HeartPulse, gradient: "from-pink-500/10 to-rose-600/5", border: "hover:border-pink-500/25", text: "text-pink-400", bg: "bg-pink-500/10" },
  { label: "Philosophy", icon: Brain, gradient: "from-stone-500/10 to-yellow-600/5", border: "hover:border-stone-500/25", text: "text-stone-400", bg: "bg-stone-500/10" },
  { label: "Engineering", icon: Wrench, gradient: "from-slate-500/10 to-gray-600/5", border: "hover:border-slate-500/25", text: "text-slate-400", bg: "bg-slate-500/10" },
  { label: "Economics", icon: Briefcase, gradient: "from-yellow-500/10 to-amber-600/5", border: "hover:border-yellow-500/25", text: "text-yellow-400", bg: "bg-yellow-500/10" },
  { label: "Medicine", icon: Stethoscope, gradient: "from-lime-500/10 to-green-600/5", border: "hover:border-lime-500/25", text: "text-lime-400", bg: "bg-lime-500/10" },
  { label: "Animals", icon: PawPrint, gradient: "from-amber-500/10 to-yellow-600/5", border: "hover:border-amber-500/25", text: "text-amber-400", bg: "bg-amber-500/10" },
  { label: "Languages", icon: Languages, gradient: "from-teal-500/10 to-blue-600/5", border: "hover:border-teal-500/25", text: "text-teal-400", bg: "bg-teal-500/10" },
  { label: "Mythology", icon: BookOpen, gradient: "from-violet-500/10 to-pink-600/5", border: "hover:border-violet-500/25", text: "text-violet-400", bg: "bg-violet-500/10" },
  { label: "Robotics", icon: Bot, gradient: "from-sky-500/10 to-indigo-600/5", border: "hover:border-sky-500/25", text: "text-sky-400", bg: "bg-sky-500/10" },
  { label: "Cooking", icon: ChefHat, gradient: "from-orange-500/10 to-red-600/5", border: "hover:border-orange-500/25", text: "text-orange-400", bg: "bg-orange-500/10" },
  { label: "Space", icon: Rocket, gradient: "from-indigo-500/10 to-purple-600/5", border: "hover:border-indigo-500/25", text: "text-indigo-400", bg: "bg-indigo-500/10" },
  { label: "Fashion", icon: Shirt, gradient: "from-pink-500/10 to-fuchsia-600/5", border: "hover:border-pink-500/25", text: "text-pink-400", bg: "bg-pink-500/10" },
  { label: "Gaming", icon: Gamepad2, gradient: "from-violet-500/10 to-blue-600/5", border: "hover:border-violet-500/25", text: "text-violet-400", bg: "bg-violet-500/10" },
  { label: "Environment", icon: TreePine, gradient: "from-green-500/10 to-teal-600/5", border: "hover:border-green-500/25", text: "text-green-400", bg: "bg-green-500/10" },
  { label: "Movies", icon: Clapperboard, gradient: "from-yellow-500/10 to-orange-600/5", border: "hover:border-yellow-500/25", text: "text-yellow-400", bg: "bg-yellow-500/10" },
]

export default function CreateRoomPage() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [mode, setMode] = useState<"topic" | "custom" | "document" | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/login")
    })
  }, [router])
  const [selectedTopic, setSelectedTopic] = useState("")
  const [customTopic, setCustomTopic] = useState("")
  const [roomName, setRoomName] = useState("")
  const [numQuestions, setNumQuestions] = useState(10)
  const [difficulty, setDifficulty] = useState("medium")
  const [timePerQuestion, setTimePerQuestion] = useState(30)
  const [videoEnabled, setVideoEnabled] = useState(false)
  const [voiceMode, setVoiceMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [createdCode, setCreatedCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [uploadedDoc, setUploadedDoc] = useState<any | null>(null)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [stepError, setStepError] = useState("")

  const getChosenTopic = () => {
    if (mode === "custom") return customTopic.trim()
    return selectedTopic
  }

  const canAdvanceStep1 = () => {
    if (!mode) return false
    if (mode === "topic") return Boolean(selectedTopic)
    if (mode === "custom") return customTopic.trim().length > 0
    return true
  }

  const canAdvanceStep2 = () => {
    if (!roomName.trim()) return false
    if (mode === "document") return Boolean(uploadedDoc)
    return Boolean(getChosenTopic())
  }

  const handleNext = async () => {
    setStepError("")
    if (step === 1) {
      if (!canAdvanceStep1()) {
        setStepError("Choose a topic path before continuing.")
        return
      }
      setStep(2)
      return
    }

    if (step === 2) {
      if (!canAdvanceStep2()) {
        setStepError(mode === "document" ? "Upload a document and enter a room name." : "Enter room details before continuing.")
        return
      }
      setStep(3)
    }
  }

  const handleBack = () => {
    setStepError("")
    setStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3)
  }

  const uploadDocument = async (file: File) => {
    setUploadingDoc(true)
    setStepError("")
    try {
      const result = await api.documents.upload(file)
      setUploadedDoc(result)
    } catch (err: any) {
      setStepError(err.message || "Failed to upload document")
      setUploadedDoc(null)
    }
    setUploadingDoc(false)
  }

  const handleDocumentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setDocumentFile(file)
    await uploadDocument(file)
  }

  const handleSubmitRoom = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step !== 3) {
      setStepError("Finish all steps before creating the room.")
      return
    }

    const topic = getChosenTopic()
    if (mode === "document" && !uploadedDoc) {
      setStepError("Upload a document before creating the room.")
      return
    }
    if (!roomName.trim()) {
      setStepError("Give your room a name.")
      return
    }

    setLoading(true)
    setError("")
    setStepError("")

    try {
      if (mode === "document") {
        const result = await api.rooms.createFromDocument({
          document_id: uploadedDoc.id || uploadedDoc.document_id,
          room_name: roomName.trim(),
          num_questions: numQuestions,
          difficulty,
          time_per_question: timePerQuestion,
          video_enabled: videoEnabled,
          voice_mode: voiceMode,
        })
        setCreatedCode(result.room_code)
      } else {
        const result = await api.rooms.create({
          topic: topic,
          num_questions: numQuestions,
          difficulty,
          time_per_question: timePerQuestion,
          video_enabled: videoEnabled,
          voice_mode: voiceMode,
        })
        setCreatedCode(result.room_code)
      }
    } catch (err: any) {
      setError(err.message || "Failed to create room")
    }

    setLoading(false)
  }

  const handleCopy = () => {
    if (createdCode) {
      navigator.clipboard.writeText(createdCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleModeSelect = (selectedMode: "topic" | "custom" | "document") => {
    setMode(selectedMode)
    setStepError("")
    if (selectedMode !== "topic") setSelectedTopic("")
    if (selectedMode !== "custom") setCustomTopic("")
    if (selectedMode !== "document") {
      setDocumentFile(null)
      setUploadedDoc(null)
    }
  }

  const stepTitles = [
    { label: "Pick a path", description: "Topic, custom topic, or document" },
    { label: "Room details", description: "Name, settings, and difficulty" },
    { label: "Create room", description: "Review and launch" },
  ]

  if (createdCode) {
    const inviteUrl = typeof window !== "undefined" ? `${window.location.origin}/rooms/join?code=${createdCode}` : ""
    return (
      <div className="min-h-screen px-4 pt-28 pb-24">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10">
            <Check className="h-8 w-8 text-emerald-300" />
          </div>
          <p className="text-sm font-medium text-purple-300">Room ready</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Your room is live</h1>
          <p className="mt-3 text-gray-400">Share the code. Players can join from any device.</p>

          <div className="mt-10 rounded-3xl border border-white/10 bg-[#0e0e24] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">Room code</p>
            <div className="mt-3 font-mono text-6xl font-extrabold tracking-[0.2em] text-white">{createdCode}</div>

            {inviteUrl && (
              <div className="mt-8 flex flex-col items-center gap-6 border-t border-white/[0.08] pt-8 sm:flex-row sm:text-left">
                <div className="shrink-0 rounded-2xl bg-white p-3">
                  <QRCodeSVG value={inviteUrl} size={132} />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="text-sm font-semibold text-white">Invite link</p>
                  <p className="text-xs text-gray-500">Friends can scan the QR code or open the link.</p>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
                    <span className="flex-1 truncate text-xs text-gray-400">{inviteUrl}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(inviteUrl)
                        setCopied(true)
                        setTimeout(() => setCopied(false), 2000)
                      }}
                      className="shrink-0 text-xs font-semibold text-purple-300 hover:text-purple-200"
                    >
                      {copied ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                const url = inviteUrl
                if (navigator.share) {
                  navigator.share({ title: "Join my quiz room!", url }).catch(() => {})
                } else {
                  navigator.clipboard.writeText(url)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2000)
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-purple-400"
            >
              <Share2 className="h-4 w-4" /> Share invite
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 font-semibold text-gray-200 transition-colors hover:bg-white/[0.04]"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy code"}
            </button>
            <button
              type="button"
              onClick={() => router.push(`/rooms/${createdCode}`)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3 font-semibold text-gray-200 transition-colors hover:bg-white/[0.04]"
            >
              <Users className="h-4 w-4" /> Enter room
            </button>
          </div>
        </div>
      </div>
    )
  }

  const pathOptions = [
    { key: "topic" as const, title: "From a topic", desc: "Pick a ready-made category and start fast.", icon: Sparkles, color: "text-purple-300" },
    { key: "document" as const, title: "From a document", desc: "Build questions from your own PDF, DOCX or TXT.", icon: FileText, color: "text-cyan-300" },
    { key: "custom" as const, title: "Custom topic", desc: "Type your own theme for full control.", icon: Pencil, color: "text-amber-300" },
  ]

  const difficultyOptions = [
    { value: "easy", label: "Easy", active: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40" },
    { value: "medium", label: "Medium", active: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/40" },
    { value: "hard", label: "Hard", active: "bg-red-500/15 text-red-300 ring-1 ring-red-400/40" },
  ]

  const summaryRows = [
    { label: "Topic", value: mode === "topic" ? selectedTopic : mode === "custom" ? customTopic : uploadedDoc?.file_name || "No document" },
    { label: "Questions", value: String(numQuestions) },
    { label: "Timer", value: `${timePerQuestion} seconds per question` },
    { label: "Difficulty", value: difficulty.charAt(0).toUpperCase() + difficulty.slice(1) },
    { label: "Voice mode", value: voiceMode ? "On" : "Off" },
    { label: "Video chat", value: videoEnabled ? "On" : "Off" },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-28 pb-24">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-purple-300">Multiplayer</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-5xl">Create a room</h1>
            <p className="mt-3 max-w-xl text-gray-400">Build a live quiz in three steps, then invite your friends.</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 transition-colors hover:border-white/20 hover:text-white sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </header>

        {/* Stepper */}
        <ol className="mb-12 grid grid-cols-3 gap-3">
          {stepTitles.map((item, index) => {
            const n = index + 1
            const done = step > n
            const active = step === n
            return (
              <li
                key={item.label}
                className={`rounded-2xl border p-4 transition-colors ${
                  active ? "border-purple-400/40 bg-purple-500/10" : done ? "border-emerald-400/20 bg-emerald-400/[0.04]" : "border-white/10 bg-[#0e0e24]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    active ? "bg-purple-500 text-white" : done ? "bg-emerald-400/20 text-emerald-300" : "bg-white/[0.06] text-gray-400"
                  }`}>
                    {done ? <Check className="h-4 w-4" /> : n}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${active || done ? "text-white" : "text-gray-400"}`}>{item.label}</p>
                    <p className="hidden truncate text-xs text-gray-500 sm:block">{item.description}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="space-y-6">
          {/* Step 1: choose a path */}
          {step === 1 && (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                {pathOptions.map((opt) => {
                  const selected = mode === opt.key
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleModeSelect(opt.key)}
                      aria-pressed={selected}
                      className={`rounded-2xl border p-6 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                        selected ? "border-purple-400/50 bg-purple-500/10" : "border-white/10 bg-[#0e0e24] hover:border-white/20"
                      }`}
                    >
                      <opt.icon className={`mb-5 h-6 w-6 ${opt.color}`} />
                      <div className="mb-2 font-bold text-white">{opt.title}</div>
                      <p className="text-sm leading-relaxed text-gray-400">{opt.desc}</p>
                    </button>
                  )
                })}
              </div>

              {mode === "topic" && (
                <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6">
                  <p className="mb-5 text-sm text-gray-400">Choose a topic for your room.</p>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                    {TOPICS.map((item) => {
                      const selected = selectedTopic === item.label
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setSelectedTopic(item.label)}
                          aria-pressed={selected}
                          className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition-all duration-200 hover:-translate-y-0.5 ${
                            selected ? "border-purple-400/50 bg-purple-500/10" : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"
                          }`}
                        >
                          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${selected ? item.bg : "bg-white/[0.05]"}`}>
                            <item.icon className={`h-5 w-5 ${selected ? item.text : "text-gray-400"}`} />
                          </div>
                          <span className={`text-xs font-medium ${selected ? "text-white" : "text-gray-400"}`}>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {mode === "custom" && (
                <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6">
                  <label htmlFor="room-custom-topic" className="mb-3 block text-sm font-medium text-gray-300">Your topic</label>
                  <input
                    id="room-custom-topic"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="e.g. World History, Startup Marketing, Climate Science"
                    className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-white placeholder:text-gray-500 transition-colors focus:border-purple-400/50 focus:outline-none"
                  />
                </div>
              )}

              {mode === "document" && (
                <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6">
                  <p className="text-sm text-gray-400">You will upload a PDF, DOCX or TXT file in the next step. The quiz will be built from it.</p>
                </div>
              )}
            </>
          )}

          {/* Step 2: details */}
          {step === 2 && (
            <>
              <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6">
                <label htmlFor="room-name" className="mb-3 block text-sm font-medium text-gray-300">Room name</label>
                <input
                  id="room-name"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="e.g. Friday Bio Showdown"
                  className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-white placeholder:text-gray-500 transition-colors focus:border-purple-400/50 focus:outline-none"
                />
                <p className="mt-3 text-xs text-gray-500">
                  {mode === "topic" && `Topic: ${selectedTopic || "none selected"}`}
                  {mode === "custom" && `Custom topic: ${customTopic}`}
                  {mode === "document" && (uploadedDoc ? `Document: ${uploadedDoc.file_name}` : "Upload a document below.")}
                </p>
              </div>

              {mode === "document" && (
                <label className="block cursor-pointer rounded-2xl border border-dashed border-white/15 bg-[#0e0e24] p-8 text-center transition-colors hover:border-purple-400/40">
                  <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleDocumentChange} />
                  {uploadingDoc ? (
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-purple-300" />
                  ) : uploadedDoc ? (
                    <>
                      <FileText className="mx-auto mb-3 h-7 w-7 text-cyan-300" />
                      <div className="font-semibold text-white">{uploadedDoc.file_name}</div>
                      <p className="mt-1 text-xs text-gray-500">Uploaded. Click to replace.</p>
                    </>
                  ) : (
                    <>
                      <FileText className="mx-auto mb-3 h-7 w-7 text-gray-500" />
                      <div className="font-semibold text-white">Click to upload a document</div>
                      <p className="mt-1 text-xs text-gray-500">PDF, DOCX or TXT</p>
                    </>
                  )}
                </label>
              )}

              <div className="space-y-7 rounded-2xl border border-white/10 bg-[#0e0e24] p-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Questions */}
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">Questions</p>
                    <div className="flex items-center justify-between">
                      <button type="button" aria-label="Fewer questions" onClick={() => setNumQuestions(Math.max(10, numQuestions - 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 transition-colors hover:border-purple-400/40 hover:text-white">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-3xl font-extrabold text-purple-200">{numQuestions}</span>
                      <button type="button" aria-label="More questions" onClick={() => setNumQuestions(Math.min(30, numQuestions + 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 transition-colors hover:border-purple-400/40 hover:text-white">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Timer */}
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                    <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      <Clock className="h-3.5 w-3.5 text-cyan-400" /> Seconds per question
                    </p>
                    <div className="flex items-center justify-between">
                      <button type="button" aria-label="Less time" onClick={() => setTimePerQuestion(Math.max(5, timePerQuestion - 5))}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 transition-colors hover:border-cyan-400/40 hover:text-white">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="text-3xl font-extrabold text-cyan-200">{timePerQuestion}</span>
                      <button type="button" aria-label="More time" onClick={() => setTimePerQuestion(Math.min(120, timePerQuestion + 5))}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-300 transition-colors hover:border-cyan-400/40 hover:text-white">
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Difficulty */}
                <div>
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">Difficulty</p>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/30 p-1">
                    {difficultyOptions.map((opt) => (
                      <button key={opt.value} type="button" onClick={() => setDifficulty(opt.value)} aria-pressed={difficulty === opt.value}
                        className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${difficulty === opt.value ? opt.active : "text-gray-500 hover:text-gray-300"}`}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="space-y-3 border-t border-white/[0.06] pt-6">
                  {[
                    { label: "Voice quiz mode", hint: "Read questions aloud and answer by speaking", icon: Volume2, on: voiceMode, toggle: () => setVoiceMode(!voiceMode) },
                    { label: "Video chat", hint: "The host can turn live video on during the game", icon: Video, on: videoEnabled, toggle: () => setVideoEnabled(!videoEnabled) },
                  ].map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      role="switch"
                      aria-checked={t.on}
                      onClick={t.toggle}
                      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors ${t.on ? "border-purple-400/30 bg-purple-500/10" : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"}`}
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${t.on ? "bg-purple-500/20" : "bg-white/[0.05]"}`}>
                        <t.icon className={`h-5 w-5 ${t.on ? "text-purple-300" : "text-gray-500"}`} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-white">{t.label}</p>
                        <p className="text-xs text-gray-500">{t.hint}</p>
                      </div>
                      <div className={`relative h-6 w-11 rounded-full transition-colors ${t.on ? "bg-purple-500" : "bg-white/10"}`}>
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${t.on ? "left-[22px]" : "left-0.5"}`} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 3: review */}
          {step === 3 && (
            <div className="rounded-2xl border border-white/10 bg-[#0e0e24] p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">Review</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{roomName || "Untitled room"}</h2>
              <dl className="mt-6 divide-y divide-white/[0.06]">
                {summaryRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-sm text-gray-500">{row.label}</dt>
                    <dd className="truncate text-right text-sm font-semibold text-gray-100">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-xs text-gray-500">When you create the room you will get a code to share with your friends.</p>
            </div>
          )}
        </div>

        {(stepError || error) && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {stepError || error}
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-gray-300 transition-colors hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Back
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-500 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-400"
            >
              Continue <ArrowLeft className="h-4 w-4 rotate-180" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitRoom}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Creating room..." : "Create room"}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
