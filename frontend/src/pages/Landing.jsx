import React from 'react'
import { useNavigate } from 'react-router-dom'

const COURSES = [
  {
    id: 'prelim',
    badge: '🎯 Most Popular',
    title: 'BB AD Preliminary',
    subtitle: '60-Day Captive Mission',
    desc: 'Complete structured preparation for Bangladesh Bank AD Preliminary exam with daily AI-generated lessons, MCQ exams, and Groq-powered explanations.',
    features: ['60 দিনের পূর্ণাঙ্গ রুটিন', 'AI-generated lessons', 'Previous year MCQ patterns', '3 Days Free Trial'],
    price: 'Free Trial',
    priceNote: '3 days free • Then subscribe',
    color: 'green',
    days: 60,
  },
  {
    id: 'written',
    badge: '✍️ Written Prep',
    title: 'BB AD Written',
    subtitle: '60-Day Writing Mission',
    desc: 'Master Focus Writing, Translation, Comprehension, and Banking Math for BB AD Written exam with AI evaluation and Gemini-powered feedback.',
    features: ['Focus Writing গাইড', 'Translation practice', 'Gemini AI evaluation', '1 Day Free Trial'],
    price: 'Free Trial',
    priceNote: '1 day free • Then subscribe',
    color: 'emerald',
    days: 60,
  },
  {
    id: 'combo',
    badge: '🏆 Best Value',
    title: 'BB AD Combo Pack',
    subtitle: '90-Day Complete Mission',
    desc: 'Prelim + Written combined in one seamless 90-day journey. Each day covers both Preliminary topics and Written skills simultaneously.',
    features: ['প্রিলি + রিটেন একসাথে', 'Combined daily lessons', 'Full exam simulation', 'Special combo price'],
    price: 'Best Value',
    priceNote: 'Combined prelim + written',
    color: 'teal',
    days: 90,
  },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-white font-body">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-green-100">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">E</span>
            </div>
            <span className="font-display font-bold text-brand-green text-lg">EduBuddy</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/login')} className="text-sm text-gray-600 hover:text-brand-green font-medium px-3 py-1.5 rounded-lg transition-colors">
              Login
            </button>
            <button onClick={() => navigate('/register')} className="text-sm bg-brand-green text-white font-semibold px-4 py-1.5 rounded-lg hover:bg-brand-light transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-dark via-brand-green to-brand-light text-white py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-green-300 blur-3xl" />
          <div className="absolute bottom-10 right-10 w-56 h-56 rounded-full bg-emerald-300 blur-3xl" />
        </div>
        <div className="max-w-3xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-5">
            🚀 Bangladesh Bank AD Exam Preparation
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl leading-tight mb-4">
            60-Day Captive Mission<br />
            <span className="text-brand-accent">আপনার সাফল্যের গ্যারান্টি</span>
          </h1>
          <p className="text-green-100 text-base md:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            AI-powered daily lessons, Groq exam feedback, and a structured lock-step progression system designed for BB AD success.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/register')} className="bg-brand-accent text-brand-dark font-bold px-7 py-3 rounded-xl text-base hover:bg-green-300 transition-colors shadow-lg">
              Start Your Mission →
            </button>
            <button onClick={() => navigate('/login')} className="bg-white/15 backdrop-blur text-white font-semibold px-7 py-3 rounded-xl text-base hover:bg-white/25 transition-colors border border-white/20">
              Login
            </button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 px-4 bg-green-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-bold text-2xl text-center text-brand-dark mb-8">কিভাবে কাজ করে?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: '📖', title: 'AI Lesson', desc: 'Topic-এ click করলে Groq AI instantly in-depth lesson তৈরি করবে' },
              { icon: '⚔️', title: 'Exam দিন', desc: 'প্রতিটি subject শেষে AI-generated 20 MCQ exam দিন। Pass করলে পরের subject unlock' },
              { icon: '🏆', title: 'Day Unlock', desc: 'সব subject শেষে Day Final দিন। 70% পেলে পরের দিন unlock হবে' },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-green-100 text-center">
                <div className="text-4xl mb-3">{s.icon}</div>
                <h3 className="font-display font-bold text-brand-dark mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="py-14 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-display font-bold text-2xl text-center text-brand-dark mb-2">আমাদের Courses</h2>
          <p className="text-gray-500 text-center text-sm mb-8">AD preparation-এর জন্য সম্পূর্ণ প্যাকেজ</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {COURSES.map((course) => (
              <div key={course.id} className={`rounded-2xl border-2 p-6 flex flex-col transition-all hover:shadow-lg ${
                course.id === 'combo' ? 'border-brand-green bg-gradient-to-br from-green-50 to-emerald-50' : 'border-gray-100 bg-white hover:border-green-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold bg-green-100 text-brand-green px-2.5 py-1 rounded-full">{course.badge}</span>
                  <span className="text-xs text-gray-400 font-mono">{course.days}d</span>
                </div>
                <h3 className="font-display font-bold text-lg text-brand-dark mb-0.5">{course.title}</h3>
                <p className="text-xs text-brand-green font-semibold mb-3">{course.subtitle}</p>
                <p className="text-gray-500 text-sm leading-relaxed mb-4 flex-1">{course.desc}</p>
                <ul className="space-y-1.5 mb-5">
                  {course.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="text-brand-accent font-bold">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <p className="text-xs text-gray-400 mb-2">{course.priceNote}</p>
                  <button
                    onClick={() => navigate('/register')}
                    className={`w-full py-2.5 rounded-xl text-sm font-bold transition-colors ${
                      course.id === 'combo'
                        ? 'bg-brand-green text-white hover:bg-brand-light'
                        : 'bg-green-100 text-brand-green hover:bg-green-200'
                    }`}
                  >
                    Enroll করুন →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PWA */}
      <section className="py-10 px-4 bg-brand-dark text-white text-center">
        <p className="text-green-300 text-sm font-medium mb-1">📱 Mobile App হিসেবে Install করুন</p>
        <p className="text-green-100 text-xs">Browser থেকে "Add to Home Screen" করুন — app-এর মতো কাজ করবে</p>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 bg-white border-t border-green-50 text-center text-xs text-gray-400">
        <p>© 2025 EduBuddy. Bangladesh Bank AD Preparation Platform.</p>
        <p className="mt-1">Payment: bKash <strong className="text-gray-600">01602453285</strong></p>
      </footer>
    </div>
  )
}
