"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { api } from "@/lib/api"
import { LogIn, Loader2, ArrowLeft, Users } from "lucide-react"

function JoinRoomContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [roomCode, setRoomCode] = useState("")
  const [guestName, setGuestName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const codeFromUrl = searchParams.get("code")
    if (codeFromUrl) {
      setRoomCode(codeFromUrl.toUpperCase())
    }
  }, [searchParams])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!roomCode.trim()) { setError("Enter a room code"); return }
    setLoading(true)
    setError("")
    try {
      const result = await api.rooms.join(roomCode.trim().toUpperCase(), guestName.trim() || undefined)
      router.push(`/rooms/${result.room_code}?participant_id=${result.participant_id}&guest_name=${encodeURIComponent(guestName.trim() || "Player")}`)
    } catch (err: any) {
      setError(err.message || "Failed to join room")
    }
    setLoading(false)
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-28 pb-24">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mb-10 inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </button>

        <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/25 bg-purple-500/10">
          <Users className="h-7 w-7 text-purple-300" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Join a room</h1>
        <p className="mt-3 text-gray-400">Enter the 6-character code your friend shared.</p>

        <form onSubmit={handleJoin} className="mt-10 space-y-6 rounded-3xl border border-white/10 bg-[#0e0e24] p-7">
          <div>
            <label htmlFor="room-code" className="mb-3 block text-sm font-medium text-gray-300">Room code</label>
            <input
              id="room-code"
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="code-input"
              placeholder="XXXXXX"
              maxLength={6}
              required
              autoComplete="off"
            />
          </div>

          <div>
            <label htmlFor="guest-name" className="mb-3 block text-sm font-medium text-gray-300">
              Your name <span className="text-gray-600">(optional)</span>
            </label>
            <input
              id="guest-name"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-white placeholder:text-gray-500 transition-colors focus:border-purple-400/50 focus:outline-none"
              placeholder="How should others see you?"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !roomCode.trim()}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-purple-500 py-3.5 font-semibold text-white transition-colors hover:bg-purple-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {loading ? "Joining..." : "Join room"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function JoinRoomPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="spinner" /></div>}>
      <JoinRoomContent />
    </Suspense>
  )
}
