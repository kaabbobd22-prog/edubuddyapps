import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const COURSE_CARDS = [
  {
    id: 'prelim',
    icon: '🎯',
    title: 'BB AD Preliminary',
    subtitle: '60-Day Captive Mission',
    desc: 'বাংলা, English, Mathematics, GK, ICT — সব কিছু একসাথে। AI-powered daily lessons with Groq MCQ exams.',
    days: 60,
    freeDays: 3,
    color: 'from-green-600 to-emerald-500',
    bgLight: 'bg-green-50',
    border: 'border-green-200',
    tag: '🏅 Most Popular',
  },
  {
    id: 'written',
    icon: '✍️',
    title: 'BB AD Written',
    subtitle: '60-Day Writing Mission',
    desc: 'Focus Writing, Translation, Comprehension, Math — Gemini AI evaluation সহ সম্পূর্ণ written preparation.',
    days: 60,
    freeDays: 1,
    color: 'from-teal-600 to-cyan-500',
    bgLight: 'bg-teal-50',
    border: 'border-teal-200',
    tag: '✍️ Written Expert',
  },
  {
    id: 'combo',
    icon: '🏆',
    title: 'BB AD Combo Pack',
    subtitle: '90-Day Complete Mission',
    desc: 'Prelim + Written একসাথে প্রতিদিন। সবচেয়ে সম্পূর্ণ প্রস্তুতি package এক জায়গায়।',
    days: 90,
    freeDays: 3,
    color: 'from-brand-green to-green-400',
    bgLight: 'bg-gradient-to-br from-green-50 to-emerald-50',
    border: 'border-brand-green',
    tag: '🏆 Best Value',
    highlight: true,
  },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, logoutUser } = useAuth()

  const getCourseStatus = (courseId) => {
    if (!user) return null
    if (courseId === user.courseType || (courseId === 'prelim' && user.courseType === 'combo') || (courseId === 'written' && user.courseType === 'combo')) {
      return 'active'
    }
    return null
  }

  const handleCourseClick = (courseId) => {
    const userCourse = user?.courseType
    const isFree = (courseId === 'prelim' && ['prelim', 'combo'].includes(userCourse)) ||
                   (courseId === 'written' && ['written', 'combo'].includes(userCourse)) ||
                   (courseId === 'combo' && userCourse === 'combo')

    if (isFree || userCourse === courseId) {
      if (courseId === 'combo') {
        navigate('/combo/roadmap')
      } else if (courseId === 'prelim') {
        navigate('/prelim/roadmap')
      } else {
        navigate('/written/roadmap')
      }
    } else {
      navigate('/payment', { state: { courseId } })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-body">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">E</span>
            </div>
            <span className="font-display font-bold text-brand-green">EduBuddy</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">👋 {user?.name?.split(' ')[0]}</span>
            <button onClick={logoutUser} className="text-xs text-gray-400 hover:text-red-500 transition-colors px-2 py-1 rounded">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl text-gray-900">
            নমস্কার, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">আপনার course select করুন এবং mission শুরু করুন</p>
        </div>

        {/* Active course badge */}
        {user?.courseType && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 mb-6 flex items-center gap-3">
            <div className="w-2 h-2 bg-brand-green rounded-full animate-pulse-slow" />
            <span className="text-sm text-brand-green font-medium">
              Active Course: <strong>{user.courseType === 'prelim' ? 'BB AD Preliminary' : user.courseType === 'written' ? 'BB AD Written' : 'BB AD Combo Pack'}</strong>
            </span>
            <button
              onClick={() => handleCourseClick(user.courseType)}
              className="ml-auto text-xs bg-brand-green text-white px-3 py-1 rounded-lg font-semibold hover:bg-brand-light transition-colors"
            >
              Continue →
            </button>
          </div>
        )}

        {/* Course Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {COURSE_CARDS.map((course) => {
            const isUserCourse = user?.courseType === course.id ||
              (course.id === 'prelim' && user?.courseType === 'combo') ||
              (course.id === 'written' && user?.courseType === 'combo')

            return (
              <div
                key={course.id}
                className={`rounded-2xl border-2 overflow-hidden transition-all hover:shadow-lg cursor-pointer ${
                  course.highlight ? 'border-brand-green shadow-md' : 'border-gray-100 hover:border-green-200'
                }`}
                onClick={() => handleCourseClick(course.id)}
              >
                {/* Card header gradient */}
                <div className={`bg-gradient-to-r ${course.color} p-5 text-white relative`}>
                  <div className="text-3xl mb-2">{course.icon}</div>
                  <h3 className="font-display font-bold text-lg leading-tight">{course.title}</h3>
                  <p className="text-white/80 text-xs mt-0.5">{course.subtitle}</p>
                  <div className="absolute top-3 right-3">
                    <span className="text-xs bg-white/20 backdrop-blur px-2 py-0.5 rounded-full font-medium">{course.tag}</span>
                  </div>
                </div>

                {/* Card body */}
                <div className={`p-5 ${course.bgLight}`}>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{course.desc}</p>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-center">
                      <div className="font-display font-bold text-brand-green text-xl">{course.days}</div>
                      <div className="text-xs text-gray-400">Days</div>
                    </div>
                    <div className="w-px h-8 bg-gray-200" />
                    <div className="text-center">
                      <div className="font-display font-bold text-brand-gold text-xl">{course.freeDays}</div>
                      <div className="text-xs text-gray-400">Free Days</div>
                    </div>
                    {isUserCourse && (
                      <>
                        <div className="w-px h-8 bg-gray-200" />
                        <div className="flex items-center gap-1 text-xs text-brand-green font-semibold bg-green-100 px-2 py-1 rounded-full">
                          <span className="w-1.5 h-1.5 bg-brand-green rounded-full animate-pulse" />
                          Active
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    className={`w-full py-2.5 rounded-xl text-sm font-bold transition-colors ${
                      isUserCourse
                        ? 'bg-brand-green text-white hover:bg-brand-light'
                        : 'bg-white text-brand-green border-2 border-brand-green hover:bg-green-50'
                    }`}
                  >
                    {isUserCourse ? 'Mission শুরু করুন →' : 'Enroll করুন →'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Payment note */}
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
          <p className="font-semibold mb-1">💳 Payment Process</p>
          <p>bKash নম্বর <strong>01602453285</strong>-এ payment করে Transaction ID এবং আপনার number আমাদের পাঠান। আমরা manually approve করব।</p>
        </div>
      </div>
    </div>
  )
}
