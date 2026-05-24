import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../api/api'

const COURSE_OPTIONS = [
  { value: 'prelim', label: 'BB AD Preliminary (60 days)' },
  { value: 'written', label: 'BB AD Written (60 days)' },
  { value: 'combo', label: 'BB AD Combo Package (90 days)' },
]

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', courseType: 'prelim' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/verify-otp', { state: { phone: form.phone, email: form.email } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-dark to-brand-green flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-brand-green font-display font-bold text-2xl">E</span>
          </div>
          <h1 className="font-display font-bold text-white text-2xl">Start Your Mission</h1>
          <p className="text-green-200 text-sm mt-1">60 days to success</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2.5 rounded-lg mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">নাম</label>
              <input type="text" required value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all"
                placeholder="আপনার পূর্ণ নাম"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone (OTP যাবে)</label>
              <input type="tel" required value={form.phone}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all"
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <input type="password" required value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all"
                placeholder="কমপক্ষে ৬ অক্ষর"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Course বেছে নিন</label>
              <select value={form.courseType}
                onChange={e => setForm(p => ({ ...p, courseType: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all bg-white"
              >
                {COURSE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light disabled:opacity-60 transition-colors"
            >
              {loading ? 'Registering...' : 'Register করুন →'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Account আছে? <Link to="/login" className="text-brand-green font-semibold hover:underline">Login</Link>
          </p>
        </div>
        <p className="text-center mt-4">
          <Link to="/" className="text-green-200 text-xs hover:text-white">← Back to home</Link>
        </p>
      </div>
    </div>
  )
}
