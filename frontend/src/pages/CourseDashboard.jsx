import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPrelimDashboard, getWrittenDashboard } from '../api/api'

const COURSE_LABELS = {
  prelim: { title: 'BB AD Preliminary', sub: '60-Day Captive Mission', color: 'green' },
  written: { title: 'BB AD Written', sub: '60-Day Writing Mission', color: 'teal' },
  combo: { title: 'BB AD Combo Pack', sub: '90-Day Mission', color: 'green' },
}

export default function CourseDashboard({ courseType = 'prelim' }) {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const label = COURSE_LABELS[courseType] || COURSE_LABELS.prelim

  useEffect(() => {
    const fn = courseType === 'written' ? getWrittenDashboard : getPrelimDashboard
    fn()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [courseType])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-brand-green border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const days = data?.days || []
  const currentDay = data?.currentDay || 1
  const completedCount = data?.completedDays?.length || 0
  const totalDays = days.length || 60

  const completedDay = days.find(d => d.status === 'completed' && d.day === currentDay - 1)
  const activeDay = days.find(d => d.status === 'active')

  return (
    <div className="min-h-screen bg-gray-50 font-body">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-500 hover:text-brand-green transition-colors text-sm">
            ← Dashboard
          </button>
          <div className="text-center">
            <h1 className="font-display font-bold text-brand-green text-sm">{label.title}</h1>
            <p className="text-gray-400 text-xs">{label.sub}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-brand-green">{completedCount}/{totalDays}</p>
            <p className="text-xs text-gray-400">Complete</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Progress bar */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display font-bold text-gray-900">Mission Progress</h2>
              <p className="text-gray-500 text-xs mt-0.5">Day {currentDay} of {totalDays}</p>
            </div>
            <div className="text-right">
              <div className="font-display font-bold text-2xl text-brand-green">{Math.round((completedCount / totalDays) * 100)}%</div>
              <p className="text-xs text-gray-400">Completed</p>
            </div>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-green to-brand-accent rounded-full transition-all duration-500"
              style={{ width: `${(completedCount / totalDays) * 100}%` }}
            />
          </div>
          {data?.user?.streak > 0 && (
            <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
              🔥 {data.user.streak} day streak!
            </p>
          )}
          {data?.badge && (
            <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-xl px-3 py-2 text-xs text-yellow-700 font-semibold">
              🏅 {data.badge}
            </div>
          )}
        </div>

        {/* Active Day - the main action card */}
        {activeDay && (
          <div className="bg-gradient-to-r from-brand-green to-brand-light rounded-2xl p-5 mb-5 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium">🎯 Today's Mission</span>
                  <h2 className="font-display font-bold text-xl mt-2">Day {activeDay.day}</h2>
                  {activeDay.isReviewDay && <p className="text-green-100 text-xs">📝 Review & Mock Test Day</p>}
                </div>
                <div className="text-4xl opacity-40">
                  {activeDay.isReviewDay ? '📝' : '📚'}
                </div>
              </div>
              <button
                onClick={() => navigate(`/${courseType}/today-lesson`)}
                className="w-full bg-white text-brand-green font-bold py-3 rounded-xl text-sm hover:bg-green-50 transition-colors shadow-md"
              >
                Mission শুরু করুন →
              </button>
            </div>
          </div>
        )}

        {/* Completed days list */}
        {completedCount > 0 && (
          <div className="mb-5">
            <h3 className="font-display font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
              <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center text-xs">✅</span>
              Completed Days ({completedCount})
            </h3>
            <div className="flex flex-wrap gap-2">
              {days.filter(d => d.status === 'completed').map(d => (
                <div
                  key={d.day}
                  className="w-10 h-10 bg-green-100 text-brand-green rounded-xl flex items-center justify-center text-xs font-bold border border-green-200"
                >
                  {d.day}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming - locked days hint */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-display font-semibold text-gray-700 text-sm mb-3 flex items-center gap-2">
            <span>🔒</span> Coming Up ({totalDays - completedCount - 1} days remaining)
          </h3>
          <div className="flex flex-wrap gap-2">
            {days.filter(d => d.status === 'locked').slice(0, 20).map(d => (
              <div key={d.day} className="w-10 h-10 bg-gray-100 text-gray-400 rounded-xl flex items-center justify-center text-xs font-bold border border-gray-200">
                {d.day}
              </div>
            ))}
            {days.filter(d => d.status === 'locked').length > 20 && (
              <div className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center text-xs border border-gray-200">
                +{days.filter(d => d.status === 'locked').length - 20}
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
            🔒 প্রতিটি day শেষ করলে পরের দিন unlock হবে
          </p>
        </div>
      </div>
    </div>
  )
}
