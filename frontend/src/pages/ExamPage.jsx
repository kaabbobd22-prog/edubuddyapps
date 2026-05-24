import React, { useState, useEffect, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  generatePrelimExam, submitPrelimSubjectExam,
  generateWrittenExam, submitWrittenModuleExam,
} from '../api/api'

export default function ExamPage({ courseType = 'prelim' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { subjectKey, topicTitle, day } = location.state || {}
  const isWritten = courseType === 'written'

  const [phase, setPhase] = useState('generating')
  const [questions, setQuestions] = useState([])
  const [examKey, setExamKey] = useState('')
  const [answers, setAnswers] = useState({})
  const [currentQ, setCurrentQ] = useState(0)
  const [timeLeft, setTimeLeft] = useState(600)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [tabWarnings, setTabWarnings] = useState(0)

  useEffect(() => {
    if (!subjectKey || !topicTitle) { navigate(-1); return }
    const gen = isWritten ? generateWrittenExam : generatePrelimExam
    gen({ subjectKey, topicTitle, day })
      .then(data => {
        setQuestions(data.questions || [])
        setExamKey(data._examKey || '')
        setTimeLeft(data.timeLimit || 600)
        setPhase('exam')
      })
      .catch(err => { alert('Exam generate করতে সমস্যা: ' + err.message); navigate(-1) })
  }, [])

  useEffect(() => {
    if (phase !== 'exam') return
    if (timeLeft <= 0) { handleSubmit(); return }
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000)
    return () => clearInterval(t)
  }, [phase, timeLeft])

  useEffect(() => {
    const handler = () => { if (document.hidden && phase === 'exam') setTabWarnings(p => p + 1) }
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [phase])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSubmitting(true); setPhase('submitting')
    const answersArray = questions.map(q => ({ questionId: q.id, answer: answers[q.id] || null }))
    try {
      const fn = isWritten ? submitWrittenModuleExam : submitPrelimSubjectExam
      const data = await fn({ subjectKey, answers: answersArray, examKey, topicTitle })
      setResult(data); setPhase('result')
    } catch (err) {
      alert('Submit error: ' + err.message)
      setPhase('exam'); setSubmitting(false)
    }
  }, [submitting, questions, answers, subjectKey, examKey, topicTitle, isWritten])

  const fmt = s => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
  const answered = Object.keys(answers).length

  if (phase === 'generating') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 border-4 border-brand-green border-t-transparent rounded-full animate-spin mx-auto mb-5" />
        <h2 className="font-display font-bold text-gray-900 text-xl mb-2">Exam তৈরি হচ্ছে...</h2>
        <p className="text-gray-500 text-sm">🤖 AI previous year questions analyze করছে</p>
        <p className="text-gray-400 text-xs mt-1">"{topicTitle}" এর উপর ২০টি প্রশ্ন তৈরি হচ্ছে</p>
      </div>
    </div>
  )

  if (phase === 'submitting') return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">উত্তর জমা হচ্ছে ও AI ব্যাখ্যা তৈরি হচ্ছে...</p>
      </div>
    </div>
  )

  if (phase === 'result' && result) {
    const passed = result.passed
    return (
      <div className="min-h-screen bg-gray-50 font-body">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className={`rounded-2xl p-6 mb-5 text-center border-2 ${passed ? 'bg-green-50 border-green-300' : 'bg-red-50 border-red-200'}`}>
            <div className="text-5xl mb-3">{passed ? '🎉' : '😔'}</div>
            <h1 className="font-display font-bold text-gray-900 text-xl mb-1">{passed ? 'Excellent! Subject Cleared!' : 'আরেকবার চেষ্টা করুন'}</h1>
            <p className={`text-sm mb-4 ${passed ? 'text-green-700' : 'text-red-600'}`}>
              {passed ? '✅ পরের Subject unlock হয়েছে' : `❌ ${result.cutMark}% দরকার ছিল`}
            </p>
            <div className="flex items-center justify-center gap-6">
              {[
                { val: `${result.score}%`, label: 'Score', color: 'text-brand-green' },
                { val: result.correct, label: 'Correct', color: 'text-green-600' },
                { val: result.total - result.correct, label: 'Wrong', color: 'text-red-500' },
                { val: `${result.cutMark}%`, label: 'Cut Mark', color: 'text-gray-400' },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className={`font-display font-bold text-2xl ${s.color}`}>{s.val}</div>
                  <div className="text-xs text-gray-400">{s.label}</div>
                </div>
              ))}
            </div>
            {/* Score bar */}
            <div className="mt-4 h-2.5 bg-gray-200 rounded-full overflow-hidden relative">
              <div className={`h-full rounded-full transition-all duration-1000 ${passed ? 'bg-brand-green' : 'bg-red-400'}`} style={{ width: `${result.score}%` }} />
              <div className="absolute top-0 h-full w-0.5 bg-brand-gold" style={{ left: `${result.cutMark}%` }} />
            </div>
          </div>

          <h2 className="font-display font-bold text-gray-900 mb-3">📝 উত্তর পর্যালোচনা</h2>
          <div className="space-y-3 mb-5">
            {result.answers?.map((ans, i) => (
              <div key={ans.questionId} className={`rounded-xl border p-4 ${ans.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <p className="text-sm text-gray-800 font-medium mb-2.5">
                  <span className="text-gray-400 mr-1">{i + 1}.</span>{ans.question}
                </p>
                <div className={`text-xs px-3 py-1.5 rounded-lg mb-1 ${ans.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {ans.isCorrect ? '✅' : '❌'} আপনার: <strong>{ans.userAnswer}</strong>
                </div>
                {!ans.isCorrect && (
                  <div className="text-xs px-3 py-1.5 rounded-lg bg-green-100 text-green-700 mb-1">
                    ✅ সঠিক: <strong>{ans.correctAnswer}</strong>
                  </div>
                )}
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
            {!passed && (
              <button onClick={() => {
                setPhase('generating'); setAnswers({}); setCurrentQ(0)
                const gen = isWritten ? generateWrittenExam : generatePrelimExam
                gen({ subjectKey, topicTitle, day }).then(data => {
                  setQuestions(data.questions || []); setExamKey(data._examKey || '')
                  setTimeLeft(data.timeLimit || 600); setPhase('exam')
                })
              }} className="flex-1 bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light transition-colors">
                🔄 আবার চেষ্টা
              </button>
            )}
            <button onClick={() => navigate(`/${courseType}/today-lesson`)}
              className="flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-xl text-sm hover:bg-gray-200 transition-colors border border-gray-200"
            >
              {passed ? '→ পরের Subject' : '📚 Lesson দেখুন'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const q = questions[currentQ]
  return (
    <div className="min-h-screen bg-gray-50 font-body">
      {tabWarnings > 0 && (
        <div className="fixed top-0 left-0 right-0 bg-red-500 text-white text-center text-xs py-2 z-50">
          ⚠️ Tab switch detected! ({tabWarnings}x) Exam-এর সময় অন্য tab খুলবেন না।
        </div>
      )}
      <div className={`sticky top-0 z-30 bg-white border-b border-gray-100 shadow-sm px-4 py-3 ${tabWarnings > 0 ? 'mt-8' : ''}`}>
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400">Subject Exam</p>
            <h1 className="text-sm font-display font-bold text-gray-900 truncate max-w-[200px]">{topicTitle}</h1>
          </div>
          <div className={`font-mono font-bold text-lg px-3 py-1 rounded-xl ${timeLeft < 60 ? 'bg-red-100 text-red-600 animate-pulse' : timeLeft < 180 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-brand-green'}`}>
            ⏱ {fmt(timeLeft)}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">{currentQ + 1}/{questions.length}</p>
            <p className="text-xs text-gray-400">Cut: 50%</p>
          </div>
        </div>
        <div className="max-w-2xl mx-auto mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-green transition-all rounded-full" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5">
        {q && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-brand-green text-white text-xs px-2 py-0.5 rounded-lg font-bold">Q{currentQ + 1}</span>
              <span className="text-xs text-gray-400">{answered}/{questions.length} answered</span>
            </div>
            <p className="text-gray-900 font-medium leading-relaxed mb-5">{q.question}</p>
            <div className="space-y-2.5">
              {q.options?.map((opt, oi) => {
                const isSel = answers[q.id] === opt
                return (
                  <button key={oi} onClick={() => setAnswers(p => ({ ...p, [q.id]: opt }))}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-sm ${
                      isSel ? 'bg-brand-green text-white border-brand-green font-semibold' : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-green-50 hover:border-green-200'
                    }`}
                  >
                    <span className={`inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-bold mr-2.5 ${
                      isSel ? 'bg-white text-brand-green' : 'border border-gray-300 text-gray-400'
                    }`}>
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
            className="flex-1 bg-white border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 disabled:opacity-40 transition-colors"
          >← আগের</button>
          {currentQ < questions.length - 1 ? (
            <button onClick={() => setCurrentQ(p => p + 1)}
              className="flex-1 bg-brand-green text-white py-2.5 rounded-xl text-sm font-bold hover:bg-brand-light transition-colors"
            >পরের →</button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-green-700 disabled:opacity-50 transition-colors"
            >✅ Submit</button>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <p className="text-xs text-gray-400 mb-2">সরাসরি যান</p>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, i) => (
              <button key={q.id} onClick={() => setCurrentQ(i)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  i === currentQ ? 'bg-brand-green text-white ring-2 ring-green-300' :
                  answers[q.id] ? 'bg-green-100 text-green-700 border border-green-200' :
                  'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >{i + 1}</button>
            ))}
          </div>
        </div>

        {answered >= Math.floor(questions.length * 0.8) && (
          <button onClick={handleSubmit} disabled={submitting}
            className="w-full mt-4 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-colors"
          >
            ✅ Final Submit ({answered}/{questions.length})
          </button>
        )}
      </div>
    </div>
  )
}
