import React, { useState, useEffect, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  generatePrelimDayFinal, submitPrelimDayFinal,
  generateWrittenDayFinal, submitWrittenDayFinal,
} from '../api/api'

export default function DayFinalExam({ courseType = 'prelim' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { day } = location.state || {}
  const isWritten = courseType === 'written'

  const [phase, setPhase] = useState('generating')
  const [questions, setQuestions] = useState([])
  const [examKey, setExamKey] = useState('')
  const [answers, setAnswers] = useState({})
  const [currentQ, setCurrentQ] = useState(0)
  const [timeLeft, setTimeLeft] = useState(1800)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const gen = isWritten ? generateWrittenDayFinal : generatePrelimDayFinal
    gen().then(data => {
      setQuestions(data.questions || [])
      setExamKey(data._examKey || '')
      setTimeLeft(data.timeLimit || 1800)
      setPhase('exam')
    }).catch(err => { alert('Final exam generate করতে সমস্যা: ' + err.message); navigate(-1) })
  }, [])

  useEffect(() => {
    if (phase !== 'exam') return
    if (timeLeft <= 0) { handleSubmit(); return }
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000)
    return () => clearInterval(t)
  }, [phase, timeLeft])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSubmitting(true); setPhase('submitting')
    const answersArray = questions.map(q => ({ questionId: q.id, answer: answers[q.id] || null }))
    try {
      const fn = isWritten ? submitWrittenDayFinal : submitPrelimDayFinal
      const data = await fn({ answers: answersArray, examKey })
      setResult(data); setPhase('result')
    } catch (err) {
      alert('Submit error: ' + err.message)
      setPhase('exam'); setSubmitting(false)
    }
  }, [submitting, questions, answers, examKey, isWritten])

  const fmt = s => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
  const answered = Object.keys(answers).length

  if (phase === 'generating') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-5" />
        <h2 className="font-display font-bold text-gray-900 text-xl mb-2">Day Final Exam তৈরি হচ্ছে...</h2>
        <p className="text-gray-500 text-sm">🤖 AI আজকের সব topics থেকে combined প্রশ্ন তৈরি করছে</p>
        <p className="text-gray-400 text-xs mt-1">Cut Mark: 70% | Pass করলে পরের দিন unlock হবে</p>
      </div>
    </div>
  )

  if (phase === 'submitting') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">উত্তর জমা হচ্ছে...</p>
      </div>
    </div>
  )

  if (phase === 'result' && result) return (
    <div className="min-h-screen bg-gray-50 font-body">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className={`rounded-2xl p-6 mb-5 text-center border-2 ${result.passed ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-200'}`}>
          <div className="text-6xl mb-3">{result.passed ? '🏆' : '🔒'}</div>
          <h1 className="font-display font-bold text-gray-900 text-xl mb-1">
            {result.passed ? `Day ${day} Complete! Day ${result.nextDay} Unlocked! 🎉` : `Day ${day} পার হওয়া হয়নি`}
          </h1>
          <p className={`text-sm mb-4 ${result.passed ? 'text-green-700' : 'text-red-600'}`}>
            {result.passed ? 'চমৎকার! Gatekeeper কে হারিয়েছেন!' : `${result.cutMark}% দরকার ছিল, আরেকবার চেষ্টা করুন।`}
          </p>
          <div className="flex items-center justify-center gap-6">
            {[
              { val: `${result.score}%`, label: 'Score', color: 'text-brand-gold' },
              { val: result.correct, label: 'Correct', color: 'text-green-600' },
              { val: result.total - result.correct, label: 'Wrong', color: 'text-red-500' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className={`font-display font-bold text-2xl ${s.color}`}>{s.val}</div>
                <div className="text-xs text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <h2 className="font-display font-bold text-gray-900 mb-3">📝 উত্তর পর্যালোচনা</h2>
        <div className="space-y-3 mb-5">
          {result.answers?.map((ans, i) => (
            <div key={ans.questionId} className={`rounded-xl border p-4 ${ans.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className="text-sm text-gray-800 font-medium mb-2"><span className="text-gray-400 mr-1">{i + 1}.</span>{ans.question}</p>
              <div className={`text-xs px-3 py-1.5 rounded-lg mb-1 ${ans.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {ans.isCorrect ? '✅' : '❌'} আপনার: <strong>{ans.userAnswer}</strong>
              </div>
              {!ans.isCorrect && <div className="text-xs px-3 py-1.5 rounded-lg bg-green-100 text-green-700 mb-1">✅ সঠিক: <strong>{ans.correctAnswer}</strong></div>}
              {ans.aiExplanation && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5 mt-2">
                  <p className="text-xs text-blue-700 font-semibold mb-0.5">🤖 AI ব্যাখ্যা:</p>
                  <p className="text-xs text-blue-600 leading-relaxed">{ans.aiExplanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {!result.passed && (
            <button onClick={() => {
              setPhase('generating'); setAnswers({}); setCurrentQ(0)
              const gen = isWritten ? generateWrittenDayFinal : generatePrelimDayFinal
              gen().then(d => { setQuestions(d.questions || []); setExamKey(d._examKey || ''); setTimeLeft(d.timeLimit || 1800); setPhase('exam') })
            }} className="flex-1 bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light">
              🔄 আবার চেষ্টা
            </button>
          )}
          <button onClick={() => navigate(`/${courseType}/roadmap`)}
            className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl text-sm hover:bg-gray-200 border border-gray-200"
          >
            {result.passed ? '→ Next Day' : '← Roadmap'}
          </button>
        </div>
      </div>
    </div>
  )

  const q = questions[currentQ]
  return (
    <div className="min-h-screen bg-gray-50 font-body">
      <div className="sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-brand-gold uppercase">🏆 Day {day} Final Exam</p>
            <p className="text-xs text-gray-400">Pass করলে Day {(day || 0) + 1} unlock</p>
          </div>
          <div className={`font-mono font-bold text-lg px-3 py-1 rounded-xl ${timeLeft < 120 ? 'bg-red-100 text-red-600 animate-pulse' : timeLeft < 300 ? 'bg-amber-100 text-amber-700' : 'bg-amber-50 text-brand-gold'}`}>
            ⏱ {fmt(timeLeft)}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">{currentQ + 1}/{questions.length}</p>
            <p className="text-xs text-gray-400">Cut: 70%</p>
          </div>
        </div>
        <div className="max-w-2xl mx-auto mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-gold rounded-full transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5">
        {q && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-brand-gold text-white text-xs px-2 py-0.5 rounded-lg font-bold">Q{currentQ + 1}</span>
            </div>
            <p className="text-gray-900 font-medium leading-relaxed mb-5">{q.question}</p>
            <div className="space-y-2.5">
              {q.options?.map((opt, oi) => {
                const isSel = answers[q.id] === opt
                return (
                  <button key={oi} onClick={() => setAnswers(p => ({ ...p, [q.id]: opt }))}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-sm ${
                      isSel ? 'bg-brand-gold text-white border-brand-gold font-semibold' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-amber-50 hover:border-amber-200'
                    }`}
                  >
                    <span className={`inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-bold mr-2.5 ${isSel ? 'bg-white text-brand-gold' : 'border border-gray-300 text-gray-400'}`}>
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3 mb-4">
          <button onClick={() => setCurrentQ(p => Math.max(0, p - 1))} disabled={currentQ === 0}
            className="flex-1 bg-white border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium disabled:opacity-40"
          >← আগের</button>
          {currentQ < questions.length - 1 ? (
            <button onClick={() => setCurrentQ(p => p + 1)}
              className="flex-1 bg-brand-gold text-white py-2.5 rounded-xl text-sm font-bold hover:opacity-90"
            >পরের →</button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-green-700 disabled:opacity-50"
            >✅ Submit</button>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-xs text-gray-400 mb-2">প্রশ্নের তালিকা</p>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, i) => (
              <button key={q.id} onClick={() => setCurrentQ(i)}
                className={`w-8 h-8 rounded-lg text-xs font-bold ${
                  i === currentQ ? 'bg-brand-gold text-white ring-2 ring-yellow-300' :
                  answers[q.id] ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >{i + 1}</button>
            ))}
          </div>
        </div>

        {answered >= Math.floor(questions.length * 0.8) && (
          <button onClick={handleSubmit} disabled={submitting}
            className="w-full mt-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-colors"
          >✅ Final Submit ({answered}/{questions.length})</button>
        )}
      </div>
    </div>
  )
}
