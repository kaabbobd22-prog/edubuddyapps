import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import {
  getPrelimTodayLesson, getTopicResource, askPrelimAI,
  getWrittenTodayLesson, getWrittenTopicResource, askWrittenAI,
} from '../api/api'

export default function TodayLesson({ courseType = 'prelim' }) {
  const navigate = useNavigate()
  const [lessonData, setLessonData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeSubject, setActiveSubject] = useState(null)
  const [resourceContent, setResourceContent] = useState('')
  const [resourceLoading, setResourceLoading] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatBottomRef = useRef(null)
  const isWritten = courseType === 'written'

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = isWritten ? await getWrittenTodayLesson() : await getPrelimTodayLesson()
        setLessonData(data)
        const items = isWritten ? data.modules : data.subjects
        const first = items?.find(s => !s.completed)
        if (first) handleTopicClick(first, data.day)
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    fetch()
  }, [courseType])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const handleTopicClick = async (subject, day) => {
    setActiveSubject(subject)
    setResourceContent('')
    setChatMessages([])
    setResourceLoading(true)
    try {
      const key = isWritten ? subject.moduleKey : subject.subjectKey
      const fn = isWritten ? getWrittenTopicResource : getTopicResource
      const data = await fn({ topicTitle: subject.topicTitle, subjectKey: key, day: day || lessonData?.day })
      setResourceContent(data.resource)
      setChatMessages([{ role: 'assistant', content: `আমি EduBuddy AI। "${subject.topicTitle}" সম্পর্কে যেকোনো প্রশ্ন করুন! 🤖` }])
    } catch (err) {
      setResourceContent('❌ Content load করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।')
    } finally {
      setResourceLoading(false)
    }
  }

  const handleAskAI = async () => {
    if (!chatInput.trim() || chatLoading) return
    const userMsg = chatInput.trim()
    setChatInput('')
    const newMessages = [...chatMessages, { role: 'user', content: userMsg }]
    setChatMessages(newMessages)
    setChatLoading(true)
    try {
      const key = isWritten ? activeSubject?.moduleKey : activeSubject?.subjectKey
      const fn = isWritten ? askWrittenAI : askPrelimAI
      const data = await fn({
        question: userMsg,
        topicTitle: activeSubject?.topicTitle,
        subjectKey: key,
        day: lessonData?.day,
        conversationHistory: newMessages.slice(-6, -1),
      })
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.answer }])
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: '⚠️ উত্তর দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।' }])
    } finally {
      setChatLoading(false)
    }
  }

  const handleTakeExam = () => {
    const key = isWritten ? activeSubject?.moduleKey : activeSubject?.subjectKey
    navigate(`/${courseType}/exam`, { state: { subjectKey: key, topicTitle: activeSubject?.topicTitle, day: lessonData?.day } })
  }

  const handleDayFinal = () => navigate(`/${courseType}/day-final`, { state: { day: lessonData?.day } })

  const items = isWritten ? lessonData?.modules : lessonData?.subjects
  const completedItems = isWritten ? lessonData?.modulesCompletedToday : lessonData?.subjectsCompletedToday
  const allCompleted = items && completedItems && items.every(s => completedItems.includes(isWritten ? s.moduleKey : s.subjectKey))

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-brand-green border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Loading your mission...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 font-body flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate(`/${courseType}/roadmap`)} className="text-gray-500 hover:text-brand-green text-sm flex items-center gap-1 transition-colors">
            ← Back
          </button>
          <div className="text-center">
            <span className="font-display font-bold text-brand-green text-sm">📅 Day {lessonData?.day}</span>
            <p className="text-gray-400 text-xs">{isWritten ? 'Written' : 'Prelim'} Mission</p>
          </div>
          <button
            onClick={() => setChatOpen(p => !p)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${chatOpen ? 'bg-brand-green text-white' : 'bg-green-100 text-brand-green hover:bg-green-200'}`}
          >
            🤖 AI {chatOpen ? '✕' : ''}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-5xl w-full mx-auto">
        {/* Sidebar - desktop */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 overflow-y-auto">
          <div className="p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-3">Today's Topics</p>
            <div className="space-y-2">
              {items?.map((s, i) => {
                const key = isWritten ? s.moduleKey : s.subjectKey
                const label = isWritten ? s.moduleLabel : s.subjectLabel
                const isComp = completedItems?.includes(key)
                const isAct = activeSubject && (isWritten ? activeSubject.moduleKey === key : activeSubject.subjectKey === key)
                return (
                  <button key={key} onClick={() => handleTopicClick(s, lessonData?.day)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isAct ? 'bg-brand-green text-white border-brand-green' :
                      isComp ? 'bg-green-50 border-green-200 text-green-700' :
                      'bg-gray-50 border-gray-200 text-gray-600 hover:bg-green-50 hover:border-green-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs">{isComp ? '✅' : isAct ? '📖' : `${i + 1}.`}</span>
                      <span className="text-xs font-bold">{label}</span>
                    </div>
                    <p className={`text-xs line-clamp-2 ${isAct ? 'text-green-100' : 'text-gray-500'}`}>{s.topicTitle}</p>
                  </button>
                )
              })}
            </div>
            {allCompleted && (
              <button onClick={handleDayFinal}
                className="w-full mt-4 bg-gradient-to-r from-brand-gold to-yellow-400 text-white font-bold py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity shadow-md"
              >
                🏆 Day Final Exam
              </button>
            )}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto pb-24 md:pb-6">
          {!activeSubject ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8">
              <div className="text-6xl mb-4">📚</div>
              <p className="text-gray-600 font-semibold mb-1">একটি Topic বেছে নিন</p>
              <p className="text-sm text-center text-gray-400">Subject tab বা নিচ থেকে select করুন। AI automatically lesson তৈরি করবে।</p>
            </div>
          ) : (
            <div className="p-4 md:p-6">
              {/* Topic header */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs text-brand-green font-semibold uppercase tracking-wider">
                      {isWritten ? activeSubject.moduleLabel : activeSubject.subjectLabel}
                    </span>
                    <h2 className="font-display font-bold text-gray-900 mt-1 text-base leading-snug">{activeSubject.topicTitle}</h2>
                  </div>
                  {completedItems?.includes(isWritten ? activeSubject.moduleKey : activeSubject.subjectKey) && (
                    <span className="flex-shrink-0 bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-semibold border border-green-200">✅ Done</span>
                  )}
                </div>
              </div>

              {/* Resource */}
              {resourceLoading ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-sm">
                  <div className="w-12 h-12 border-4 border-brand-green border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-gray-600 text-sm font-medium">🤖 AI আপনার জন্য lesson তৈরি করছে...</p>
                  <p className="text-gray-400 text-xs mt-1">১০-১৫ সেকেন্ড সময় লাগবে</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-5 prose-lesson">
                    <ReactMarkdown>{resourceContent}</ReactMarkdown>
                  </div>
                  <div className="px-5 py-4 bg-green-50 border-t border-green-100 flex items-center justify-between gap-3">
                    <p className="text-xs text-gray-500">পড়া শেষ হলে exam দিন (Cut mark: 50%)</p>
                    <button onClick={handleTakeExam}
                      className="bg-brand-green text-white font-bold px-5 py-2 rounded-xl text-sm hover:bg-brand-light transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      ⚔️ Exam নিন
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* AI Chat panel */}
        {chatOpen && (
          <div className="fixed right-0 top-14 bottom-0 w-80 bg-white border-l border-gray-100 flex flex-col z-30 shadow-xl md:static md:shadow-none">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-sm text-gray-900">🤖 EduBuddy AI</h3>
                <p className="text-xs text-gray-400">Topic নিয়ে যেকোনো প্রশ্ন করুন</p>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-gray-400 hover:text-gray-700 text-lg w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-400 text-xs py-8">
                  <div className="text-3xl mb-2">💬</div>
                  Topic select করুন তারপর প্রশ্ন করুন
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    msg.role === 'user' ? 'bg-brand-green text-white rounded-br-none' : 'bg-gray-100 text-gray-700 rounded-bl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 px-3 py-2 rounded-xl rounded-bl-none flex gap-1">
                    {[0, 150, 300].map(d => (
                      <div key={d} className="w-1.5 h-1.5 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>
            <div className="p-3 border-t border-gray-100">
              <div className="flex gap-2">
                <input
                  type="text" value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAskAI()}
                  placeholder="প্রশ্ন লিখুন..."
                  className="flex-1 bg-gray-50 border border-gray-200 text-gray-700 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-brand-green transition-colors"
                  disabled={chatLoading || !activeSubject}
                />
                <button onClick={handleAskAI} disabled={chatLoading || !chatInput.trim() || !activeSubject}
                  className="bg-brand-green text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-brand-light disabled:opacity-50 transition-colors"
                >
                  ➤
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile bottom bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-20 px-3 py-2 shadow-lg">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {items?.map(s => {
            const key = isWritten ? s.moduleKey : s.subjectKey
            const label = isWritten ? s.moduleLabel : s.subjectLabel
            const isComp = completedItems?.includes(key)
            const isAct = activeSubject && (isWritten ? activeSubject.moduleKey === key : activeSubject.subjectKey === key)
            return (
              <button key={key} onClick={() => handleTopicClick(s, lessonData?.day)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isAct ? 'bg-brand-green text-white' :
                  isComp ? 'bg-green-100 text-green-700 border border-green-200' :
                  'bg-gray-100 text-gray-600'
                }`}
              >
                {isComp ? '✅ ' : ''}{label}
              </button>
            )
          })}
          {allCompleted && (
            <button onClick={handleDayFinal}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-brand-gold text-white"
            >
              🏆 Final
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
