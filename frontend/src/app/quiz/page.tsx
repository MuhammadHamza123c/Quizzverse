"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { api } from "@/lib/api"
import BadgePopup from "@/components/BadgePopup"
import { supabase } from "@/lib/supabase"
import { Brain, Sparkles, Loader2, AlertCircle, ArrowLeft, CheckCircle2, Zap, Clock, Target, Lightbulb, Atom, Globe, Microscope, ScrollText, Calculator, FlaskConical, Landmark, SkipForward, Dna, Telescope, Palette, Music, Dumbbell, Leaf, Cpu, Briefcase, BookOpen, HeartPulse, X, Wrench, Stethoscope, PawPrint, Languages, Bot, Download, ChefHat, Rocket, Shirt, Gamepad2, TreePine, Clapperboard, Mic, Volume2, VolumeX } from "lucide-react"

export default function QuizPage() {
  const [topic, setTopic] = useState("")
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState("medium")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [quiz, setQuiz] = useState<any>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [results, setResults] = useState<any[]>([])
  const [hintText, setHintText] = useState<string | null>(null)
  const [hintLoading, setHintLoading] = useState(false)
  const [hintUsed, setHintUsed] = useState(false)
  const [answerResult, setAnswerResult] = useState<any>(null)
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState<number | null>(null)
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([])
  const [timePerQuestion, setTimePerQuestion] = useState(30)
  const [timeLeft, setTimeLeft] = useState(30)
  const [fillBlankValue, setFillBlankValue] = useState("")
  const [badgePopup, setBadgePopup] = useState<any>(null)
  const [voiceMode, setVoiceMode] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [spokenText, setSpokenText] = useState("")
  const [voiceSupported, setVoiceSupported] = useState(true)
  const timerRef = useRef<any>(null)
  const recognitionRef = useRef<any>(null)
  const router = useRouter()

  useEffect(() => {
    api.quizzes.list().then(setRecentQuizzes).catch(() => {})
  }, [])

  const handleDeleteQuiz = async (quizId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await api.quizzes.delete(quizId)
      setRecentQuizzes((prev) => prev.filter((q) => q.id !== quizId))
    } catch {}
  }

  const handleExport = async (quizId: string) => {
    try {
      const data = await api.quizzes.export(quizId)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${data.title.replace(/[^a-z0-9]/gi, "_")}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch {}
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      router.push("/login")
      return
    }

    try {
      const result = await api.quizzes.generate({ topic, num_questions: numQuestions, difficulty })
      setQuiz(result)
      setCurrentQ(0)
      setAnswers({})
      setShowResult(false)
      setResults([])
    } catch (err: any) {
      setError(err.message)
    }
    setLoading(false)
  }

  const handleAnswer = async (answer: string) => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    const newAnswers = { ...answers, [currentQ]: answer }
    setAnswers(newAnswers)
    const q = quiz.questions[currentQ]
    const a = (answer || "").trim().toLowerCase()
    const c = (q.correct_answer || "").trim().toLowerCase()
    const v = (q.options?.[answer]?.toString() || "").trim().toLowerCase()
    let isCorrect = a === c || v === c
    if (!isCorrect && q.question_type === "fill_blank" && answer.trim()) {
      try {
        const res = await api.quizzes.judgeAnswer({
          question_text: q.question_text, correct_answer: q.correct_answer, user_answer: answer,
        })
        isCorrect = res.correct
      } catch {}
    }
    setAnswerResult({ correct: isCorrect, correct_answer: q.correct_answer, explanation: q.explanation })
    setAutoAdvanceTimer(4)
  }

  const handleUndo = () => {
    const newAnswers = { ...answers }
    delete newAnswers[currentQ]
    setAnswers(newAnswers)
    setAnswerResult(null)
    setAutoAdvanceTimer(null)
  }

  const handleHint = async () => {
    if (hintUsed || hintLoading || !quiz) return
    setHintLoading(true)
    try {
      const res = await api.quizzes.hint(quiz.questions[currentQ].id)
      setHintText(res.hint)
      setHintUsed(true)
    } catch {}
    setHintLoading(false)
  }

  const handleSkip = () => {
    const newAnswers = { ...answers, [currentQ]: "__skipped__" }
    setAnswers(newAnswers)
    if (currentQ < quiz.questions.length - 1) {
      setHintText(null)
      setHintUsed(false)
      setCurrentQ(currentQ + 1)
    } else {
      finishQuiz(newAnswers)
    }
  }

  const handleNext = () => {
    setAnswerResult(null)
    setAutoAdvanceTimer(null)
    if (currentQ < quiz.questions.length - 1) {
      setHintText(null)
      setHintUsed(false)
      setCurrentQ(currentQ + 1)
    } else {
      finishQuiz()
    }
  }

  useEffect(() => {
    if (autoAdvanceTimer === null) return
    if (autoAdvanceTimer > 0) {
      const id = setTimeout(() => setAutoAdvanceTimer(autoAdvanceTimer - 1), 1000)
      return () => clearTimeout(id)
    }
    handleNext()
  }, [autoAdvanceTimer])

  useEffect(() => {
    if (!quiz) return
    setTimeLeft(timePerQuestion)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current)
          timerRef.current = null
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [quiz, currentQ])

  useEffect(() => {
    setFillBlankValue("")
    setSpokenText("")
  }, [currentQ])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SpeechRecognition) setVoiceSupported(false)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop() } catch {}
      }
    }
  }, [])

  useEffect(() => {
    if (!voiceMode || !quiz || showResult || answerResult) return
    const q = quiz.questions[currentQ]
    if (!q) return
    const timer = setTimeout(() => speakQuestion(q), 300)
    return () => clearTimeout(timer)
  }, [voiceMode, currentQ, quiz, showResult, answerResult])

  const speakQuestion = (q: any) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    let text = q.question_text.replace(/[_#*`~]/g, " ").replace(/\s+/g, " ").trim()
    if (q.options && Object.keys(q.options).length > 0 && q.question_type !== "true_false") {
      text += ". Options: " + Object.entries(q.options).map(([k, v]) => `${k}, ${v}`).join(". ")
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => {
      setIsSpeaking(false)
    }
    window.speechSynthesis.speak(utterance)
  }

  const startListening = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) return
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
    }
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = "en-US"
    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript
      setSpokenText(transcript)
      if (event.results[event.results.length - 1].isFinal) {
        matchAndSubmitAnswer(transcript)
      }
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    setIsListening(true)
    setSpokenText("")
    try { recognition.start() } catch {}
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
    }
    setIsListening(false)
  }

  const matchAndSubmitAnswer = (transcript: string) => {
    if (!quiz || answers[currentQ] !== undefined) return
    const q = quiz.questions[currentQ]
    const normalized = transcript.toLowerCase().trim()
    stopListening()
    if (q.question_type === "mcq" && q.options) {
      const letterMatch = normalized.match(/\b([a-d])\b/)
      if (letterMatch) {
        handleAnswer(letterMatch[1].toUpperCase())
        return
      }
      const bestMatch = Object.entries(q.options).find(([_, val]) =>
        normalized.includes((val as string).toLowerCase().slice(0, 8))
      )
      if (bestMatch) {
        handleAnswer(bestMatch[0])
        return
      }
    }
    if (q.question_type === "true_false") {
      if (normalized.includes("true")) { handleAnswer("true"); return }
      if (normalized.includes("false")) { handleAnswer("false"); return }
    }
    if (q.question_type === "fill_blank") {
      handleAnswer(transcript.trim())
    }
  }

  useEffect(() => {
    if (timeLeft !== 0 || !quiz || answers[currentQ] !== undefined) return
    handleNext()
  }, [timeLeft])

  const finishQuiz = async (finalAnswers?: Record<number, string>) => {
    const ans = finalAnswers || answers
    let s = 0
    const r: any[] = quiz.questions.map((q: any, i: number) => {
      const userAnswer = ans[i]
      const a = (userAnswer || "").trim().toLowerCase()
      const c = (q.correct_answer || "").trim().toLowerCase()
      const v = (q.options?.[userAnswer]?.toString() || "").trim().toLowerCase()
      const correct = a !== "" && (a === c || v === c)
      if (correct) s++
      return { ...q, userAnswer: ans[i], correct }
    })

    // AI-judge fill-blank answers
    let finalScore = s
    const finalResults = await Promise.all(
      r.map(async (q: any) => {
        if (q.question_type === "fill_blank" && q.userAnswer) {
          try {
            const res = await api.quizzes.judgeAnswer({
              question_text: q.question_text,
              correct_answer: q.correct_answer,
              user_answer: q.userAnswer,
            })
            if (res.correct && !q.correct) finalScore++
            if (!res.correct && q.correct) finalScore--
            return { ...q, correct: res.correct }
          } catch { return q }
        }
        return q
      })
    )
    setScore(finalScore)
    setResults(finalResults)
    setShowResult(true)
    api.quizzes.complete({ score: finalScore, total_questions: quiz.questions.length, quiz_id: quiz.quiz_id }).catch(() => {})
    const wrong = finalResults.filter((q: any) => !q.correct)
    if (wrong.length > 0) {
      api.flashcards.generate({
        wrong_answers: wrong.map((q: any) => ({
          question_text: q.question_text,
          question_type: q.question_type || "mcq",
          options: q.options || null,
          correct_answer: q.correct_answer,
          user_wrong_answer: q.userAnswer || null,
          explanation: q.explanation || null,
          difficulty: q.difficulty || "medium",
        })),
        quiz_id: quiz.quiz_id,
      }).catch(() => {})
    }
    api.achievements.check({ event: "quiz_complete", data: { score: finalScore, total_questions: quiz.questions.length } })
      .then((res) => { if (res.new_achievements?.length > 0) setBadgePopup(res.new_achievements[0]) })
      .catch(() => {})
  }

  if (showResult && quiz) {
    const accuracy = Math.round((score / quiz.questions.length) * 100)
    const grade = accuracy >= 80 ? "Excellent!" : accuracy >= 60 ? "Good Job!" : accuracy >= 40 ? "Keep Trying!" : "Needs Practice"
    const gradeColor = accuracy >= 80 ? "text-emerald-400" : accuracy >= 60 ? "text-cyan-400" : accuracy >= 40 ? "text-amber-400" : "text-red-400"

    return (
      <div className="min-h-screen py-24 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="card p-8 text-center mb-8 animate-scale-in">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center mx-auto mb-6 border border-purple-500/15">
              <Brain className="w-10 h-10 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold mb-1">Quiz Complete!</h1>
            <p className="text-gray-400 text-sm mb-8">{quiz.title}</p>

            <div className="text-6xl font-bold gradient-text mb-2">{score}/{quiz.questions.length}</div>
            <p className={`text-lg font-semibold ${gradeColor} mb-6`}>{grade}</p>

            <div className="flex justify-center gap-8 mb-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-200">{accuracy}%</div>
                <div className="text-xs text-gray-500">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-200">{quiz.questions.length}</div>
                <div className="text-xs text-gray-500">Questions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-200">{score}</div>
                <div className="text-xs text-gray-500">Correct</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            {results.map((q, i) => (
              <div key={i} className={`card p-4 animate-fade-in-up ${q.correct ? "border-emerald-500/20" : "border-red-500/20"}`} style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${q.correct ? "bg-emerald-500/15" : "bg-red-500/15"}`}>
                    {q.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertCircle className="w-4 h-4 text-red-400" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium mb-1">{q.question_text}</p>
                    <p className="text-xs text-gray-500">
                      Your answer: <span className={q.correct ? "text-emerald-400" : "text-red-400"}>{q.userAnswer}</span>
                      {!q.correct && <> &middot; Correct: <span className="text-emerald-400">{q.correct_answer}</span></>}
                    </p>
                    {q.explanation && <p className="text-xs text-gray-600 mt-1">{q.explanation}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => handleExport(quiz.quiz_id)} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Export JSON
            </button>
            <button onClick={() => { setQuiz(null); setShowResult(false) }} className="btn-primary flex-1 text-center">
              New Quiz
            </button>
            <Link href="/dashboard" className="btn-primary flex-1 text-center">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (quiz) {
    const q = quiz.questions[currentQ]
    return (
      <div className="min-h-screen py-24 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-lg font-semibold truncate">{quiz.title}</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 font-mono">{currentQ + 1}/{quiz.questions.length}</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className={`font-mono font-bold text-lg min-w-[2.5ch] text-center ${
                  timeLeft <= 5 ? "text-red-400 animate-breathe" : "text-cyan-400"
                }`}>
                  {timeLeft}
                </span>
              </div>
              {voiceSupported && (
                <div className="flex items-center gap-1 ml-1">
                  <button
                    onClick={() => { setVoiceMode(!voiceMode); if (voiceMode) { window.speechSynthesis?.cancel(); stopListening(); setIsSpeaking(false); setIsListening(false); setSpokenText("") } }}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${voiceMode ? "bg-purple-500/15 text-purple-400" : "bg-white/[0.04] text-gray-500 hover:text-gray-300"}`}
                    title={voiceMode ? "Voice mode ON" : "Voice mode OFF"}
                  >
                    {voiceMode ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>
                  {voiceMode && !showResult && (
                    <button
                      onClick={isListening ? stopListening : startListening}
                      disabled={answers[currentQ] !== undefined}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isListening ? "bg-red-500/15 text-red-400 animate-pulse" : answers[currentQ] !== undefined ? "bg-white/[0.04] text-gray-600 cursor-default" : "bg-white/[0.04] text-gray-400 hover:text-cyan-400 hover:bg-cyan-500/10"}`}
                      title={isListening ? "Stop listening" : "Start listening"}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="progress-bar mb-4">
            <div className="progress-bar-fill" style={{ width: `${((currentQ + 1) / quiz.questions.length) * 100}%` }} />
          </div>

          <div className="flex items-center justify-end gap-2 mb-6">
            <button
              onClick={handleHint}
              disabled={hintUsed || hintLoading || answers[currentQ] !== undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                hintUsed
                  ? "bg-amber-500/10 text-amber-400/50 cursor-default"
                  : hintLoading
                    ? "bg-amber-500/10 text-amber-400"
                    : answers[currentQ] !== undefined
                      ? "bg-gray-500/10 text-gray-500 cursor-default"
                      : "bg-amber-500/12 text-amber-300 hover:bg-amber-500/20 hover:-translate-y-0.5 cursor-pointer"
              }`}
            >
              {hintLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Lightbulb className="w-3.5 h-3.5" />
              )}
              {hintLoading ? "Thinking..." : hintUsed ? "Hint Used" : "Hint"}
            </button>
            <button
              onClick={handleSkip}
              disabled={answers[currentQ] !== undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                answers[currentQ] !== undefined
                  ? "bg-gray-500/10 text-gray-500 cursor-default"
                  : "bg-gray-500/12 text-gray-400 hover:bg-gray-500/20 hover:-translate-y-0.5 cursor-pointer"
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip
            </button>
          </div>

          {hintText && (
            <div className="mb-6 p-4 rounded-xl bg-amber-500/8 border border-amber-500/15 animate-slide-down">
              <div className="flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <p className="text-sm text-amber-200/90 leading-relaxed">{hintText}</p>
              </div>
            </div>
          )}

          <div className="card p-8 mb-6 animate-scale-in">
            <div className="flex items-center gap-2 mb-6">
              <span className={`badge ${
                q.question_type === "mcq" ? "badge-purple" :
                q.question_type === "true_false" ? "badge-medium" : "badge-easy"
              }`}>{q.question_type.replace("_", " ")}</span>
              <span className="text-xs text-gray-500">Question {currentQ + 1}</span>
            </div>

            <h2 className="text-xl font-medium mb-6 leading-relaxed">{q.question_text}</h2>

            {voiceMode && isSpeaking && (
              <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-purple-500/8 border border-purple-500/15">
                <div className="flex gap-0.5">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-1 bg-purple-400 rounded-full animate-pulse" style={{ height: `${8 + i * 4}px`, animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <span className="text-xs text-purple-300">Speaking...</span>
              </div>
            )}

            {voiceMode && isListening && (
              <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-cyan-500/8 border border-cyan-500/15">
                <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="text-xs text-cyan-300">{spokenText || "Listening..."}</span>
              </div>
            )}

            {voiceMode && spokenText && !isListening && answers[currentQ] === undefined && (
              <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
                <span className="text-xs text-gray-500">Heard: </span>
                <span className="text-xs text-gray-300">{spokenText}</span>
              </div>
            )}

            <div className="space-y-3">
              {q.question_type === "true_false" && q.options ? (
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(q.options).map(([key, val]) => (
                    <button key={key} onClick={() => handleAnswer(key)}
                      className={`py-4 px-6 rounded-xl border text-lg font-semibold transition-all ${
                        answers[currentQ] === key
                          ? "border-purple-500 bg-purple-500/10 shadow-sm"
                          : "border-purple-500/10 hover:border-purple-500/30 bg-purple-500/[0.02] hover:bg-purple-500/5"
                      }`}
                    >{val as string}</button>
                  ))}
                </div>
              ) : q.options && Object.entries(q.options).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => handleAnswer(key)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                    answers[currentQ] === key
                      ? "border-purple-500 bg-purple-500/10 shadow-sm shadow-purple-500/10"
                      : "border-purple-500/10 hover:border-purple-500/30 bg-purple-500/[0.02] hover:bg-purple-500/5"
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 text-sm font-medium mr-3">
                    {key}
                  </span>
                  <span className="text-gray-300">{val as string}</span>
                </button>
              ))}

              {q.question_type === "fill_blank" && (
                <input
                  type="text"
                  value={fillBlankValue}
                  onChange={(e) => setFillBlankValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && fillBlankValue.trim()) {
                      if (timerRef.current) {
                        clearInterval(timerRef.current)
                        timerRef.current = null
                      }
                      handleAnswer(fillBlankValue)
                    }
                  }}
                  className="input-field"
                  placeholder="Type your answer..."
                />
              )}
            </div>

            {answerResult && (
              <div className={`mt-6 p-5 rounded-xl ${
                answerResult.correct
                  ? "bg-emerald-500/8 border border-emerald-500/15"
                  : "bg-red-500/8 border border-red-500/15"
              } animate-slide-down`}>
                <div className="flex items-center gap-3 mb-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    answerResult.correct ? "bg-emerald-500/15" : "bg-red-500/15"
                  }`}>
                    <span className={`font-bold text-lg ${answerResult.correct ? "text-emerald-400" : "text-red-400"}`}>
                      {answerResult.correct ? "✓" : "✗"}
                    </span>
                  </div>
                  <div>
                    <p className={`font-semibold ${answerResult.correct ? "text-emerald-400" : "text-red-400"}`}>
                      {answerResult.correct ? "Correct!" : "Wrong!"}
                    </p>
                  </div>
                </div>
                {!answerResult.correct && (
                  <p className="text-sm text-gray-400 mt-2 ml-11">
                    <span className="text-gray-500">Correct answer: </span>
                    <span className="text-emerald-400 font-medium">{answerResult.correct_answer}</span>
                  </p>
                )}
                {answerResult.explanation && (
                  <p className="text-xs text-gray-500 mt-2 ml-11 leading-relaxed">{answerResult.explanation}</p>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
              disabled={currentQ === 0 || autoAdvanceTimer !== null}
              className="btn-ghost disabled:opacity-30"
            >
              <ArrowLeft className="w-4 h-4 mr-1 inline" /> Previous
            </button>
            {answerResult ? (
              <div className="flex items-center gap-3">
                {autoAdvanceTimer !== null && autoAdvanceTimer > 0 && (
                  <button onClick={handleUndo} className="btn-secondary text-sm px-4 py-2">
                    Undo
                  </button>
                )}
                <span className="text-sm text-gray-500 font-mono">
                  Next in <span className="text-purple-400 font-semibold">{autoAdvanceTimer}</span>
                </span>
              </div>
            ) : (
              <button
                onClick={handleNext}
                disabled={answers[currentQ] === undefined}
                className="btn-primary"
              >
                {currentQ < quiz.questions.length - 1 ? "Next Question" : "Finish Quiz"}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pt-24 pb-24">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px] animate-float-slow" />
        <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px] animate-float-delayed" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-amber-500/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl">
        {/* Hero */}
        <div className="mb-10 text-center animate-fade-in-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-purple-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-purple-200 shadow-[0_0_24px_-6px_rgba(139,92,246,0.6)]">
            <Sparkles className="h-3.5 w-3.5" /> AI Quiz Studio
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            Build a quiz in{" "}
            <span className="bg-gradient-to-r from-purple-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
              seconds
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-gray-400">
            Pick a subject or type your own. AI writes the questions, you bring the brain.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">
          {error && (
            <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300 animate-scale-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Subject */}
          <section className="glass rounded-3xl p-5 md:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 text-xs font-bold text-white shadow-lg shadow-purple-500/30">1</span>
              <h2 className="text-base font-semibold text-gray-100">Pick a subject</h2>
              {topic && (
                <span className="ml-auto truncate rounded-full bg-white/[0.05] px-3 py-1 text-xs text-gray-300">
                  {topic}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
              {[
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
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setTopic(item.label)}
                  aria-pressed={topic === item.label}
                  className={`group relative flex flex-col items-center gap-2.5 overflow-hidden rounded-2xl border p-3.5 transition-all duration-300 hover:-translate-y-1 ${
                    topic === item.label
                      ? `bg-gradient-to-br ${item.gradient} border-white/20 shadow-[0_10px_30px_-10px_rgba(139,92,246,0.5)] ring-1 ring-white/10`
                      : "border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${
                    topic === item.label ? item.bg : "bg-white/[0.05]"
                  }`}>
                    <item.icon className={`h-5 w-5 ${topic === item.label ? item.text : "text-gray-400 group-hover:text-gray-200"}`} />
                  </div>
                  <span className={`text-xs font-semibold transition-colors ${
                    topic === item.label ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                  }`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Custom topic */}
            <div className="mt-6">
              <label htmlFor="custom-topic" className="mb-2.5 block text-sm font-medium text-gray-400">
                Or type your own
              </label>
              <div className="relative">
                <Sparkles className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-purple-400" />
                <input
                  id="custom-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="input-field h-14 pl-12 text-base"
                  placeholder="e.g. Pakistan History, Python, World War II..."
                  required
                />
              </div>
            </div>
          </section>

          {/* Step 2: Settings */}
          <section className="glass rounded-3xl p-5 md:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-xs font-bold text-white shadow-lg shadow-amber-500/30">2</span>
              <h2 className="text-base font-semibold text-gray-100">Tune the challenge</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {/* Questions */}
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">Questions</p>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Fewer questions"
                    onClick={() => setNumQuestions(Math.max(1, numQuestions - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-gray-300 transition-all hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white"
                  >
                    −
                  </button>
                  <div className="text-center">
                    <span className="block text-3xl font-extrabold bg-gradient-to-r from-purple-300 to-fuchsia-300 bg-clip-text text-transparent">{numQuestions}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="More questions"
                    onClick={() => setNumQuestions(Math.min(20, numQuestions + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-gray-300 transition-all hover:border-purple-400/40 hover:bg-purple-500/10 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Timer */}
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" /> Seconds per question
                </p>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Less time"
                    onClick={() => setTimePerQuestion(Math.max(5, timePerQuestion - 5))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-gray-300 transition-all hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-white"
                  >
                    −
                  </button>
                  <div className="text-center">
                    <span className="block text-3xl font-extrabold bg-gradient-to-r from-cyan-300 to-sky-300 bg-clip-text text-transparent">{timePerQuestion}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="More time"
                    onClick={() => setTimePerQuestion(Math.min(120, timePerQuestion + 5))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-gray-300 transition-all hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Difficulty */}
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500">Difficulty</p>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/30 p-1">
                  {[
                    { value: "easy", label: "Easy", active: "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40" },
                    { value: "medium", label: "Medium", active: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40" },
                    { value: "hard", label: "Hard", active: "bg-red-500/20 text-red-300 ring-1 ring-red-400/40" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDifficulty(opt.value)}
                      aria-pressed={difficulty === opt.value}
                      className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                        difficulty === opt.value ? opt.active : "text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Voice mode */}
            <button
              type="button"
              onClick={() => setVoiceMode(!voiceMode)}
              aria-pressed={voiceMode}
              className={`mt-4 flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                voiceMode
                  ? "border-purple-400/35 bg-purple-500/10"
                  : "border-white/[0.06] bg-white/[0.02] hover:border-white/12"
              }`}
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${voiceMode ? "bg-purple-500/20" : "bg-white/[0.05]"}`}>
                <Volume2 className={`h-5 w-5 ${voiceMode ? "text-purple-300" : "text-gray-500"}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-100">Voice mode</p>
                <p className="text-xs text-gray-500">Read questions aloud and answer by speaking</p>
              </div>
              <div className={`relative h-6 w-11 rounded-full transition-colors ${voiceMode ? "bg-gradient-to-r from-purple-500 to-cyan-500" : "bg-white/10"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${voiceMode ? "left-[22px]" : "left-0.5"}`} />
              </div>
            </button>
          </section>

          {/* Step 3: Generate */}
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="group relative flex h-16 w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-500 text-lg font-bold text-white shadow-[0_15px_40px_-10px_rgba(168,85,247,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-10px_rgba(168,85,247,0.8)] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating with AI...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Generate Quiz
              </>
            )}
          </button>
        </form>

        {/* Recent quizzes */}
        {recentQuizzes.length > 0 && (
          <div className="mt-14">
            <div className="mb-5 flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-purple-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Recent quizzes</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recentQuizzes.slice(0, 6).map((q: any) => {
                const accent =
                  q.difficulty === "easy" ? "from-emerald-400 to-teal-500"
                  : q.difficulty === "hard" ? "from-red-400 to-rose-500"
                  : "from-amber-400 to-orange-500"
                return (
                  <div key={q.id} className="group/card relative">
                    <Link
                      href={`/quiz/${q.id}`}
                      className="glass relative block overflow-hidden rounded-2xl p-4 pl-5 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/30"
                    >
                      <span className={`absolute inset-y-3 left-0 w-1 rounded-r-full bg-gradient-to-b ${accent}`} />
                      <p className="truncate pr-14 text-sm font-semibold text-gray-100 transition-colors group-hover/card:text-purple-200">{q.title}</p>
                      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                        <span className={`badge ${
                          q.difficulty === "easy" ? "badge-easy" : q.difficulty === "hard" ? "badge-hard" : "badge-medium"
                        }`}>{q.difficulty}</span>
                        <span>{q.question_count} questions</span>
                      </div>
                    </Link>
                    <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 transition-all group-hover/card:opacity-100">
                      <button
                        type="button"
                        aria-label="Export quiz"
                        onClick={(e) => { e.preventDefault(); handleExport(q.id) }}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] transition-colors hover:bg-purple-500/20"
                      >
                        <Download className="h-3.5 w-3.5 text-gray-400 hover:text-purple-300" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete quiz"
                        onClick={(e) => handleDeleteQuiz(q.id, e)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] transition-colors hover:bg-red-500/20"
                      >
                        <X className="h-3.5 w-3.5 text-gray-400 hover:text-red-400" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
      <BadgePopup badge={badgePopup} onClose={() => setBadgePopup(null)} />
    </div>
  )
}
