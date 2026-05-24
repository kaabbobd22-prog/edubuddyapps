import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { submitPayment } from '../api/api'

export default function PaymentPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { courseId } = location.state || {}
  const [form, setForm] = useState({ transactionId: '', phone: '', courseId: courseId || '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await submitPayment(form)
      setSubmitted(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (submitted) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-sm bg-white rounded-2xl p-8 shadow-md border border-green-100">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="font-display font-bold text-gray-900 text-xl mb-2">Payment Submitted!</h2>
        <p className="text-gray-500 text-sm mb-5">আমরা verification করে আপনার course activate করব। সাধারণত ২৪ ঘণ্টার মধ্যে।</p>
        <button onClick={() => navigate('/dashboard')} className="w-full bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light transition-colors">
          Dashboard →
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">💳</div>
          <h1 className="font-display font-bold text-gray-900 text-xl">Payment করুন</h1>
          <p className="text-gray-500 text-sm mt-1">Manual verification system</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
          <h3 className="font-semibold text-amber-800 text-sm mb-2">📱 bKash-এ Payment করুন</h3>
          <div className="bg-white rounded-xl p-3 text-center mb-2 border border-amber-100">
            <p className="text-xs text-gray-500">bKash Number</p>
            <p className="font-mono font-bold text-gray-900 text-xl">01602453285</p>
          </div>
          <p className="text-xs text-amber-700">Send Money করুন এবং Transaction ID নিচে দিন।</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2.5 rounded-lg mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Transaction ID</label>
              <input type="text" required value={form.transactionId}
                onChange={e => setForm(p => ({ ...p, transactionId: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 font-mono"
                placeholder="bKash Transaction ID"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">আপনার Phone Number</label>
              <input type="tel" required value={form.phone}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100"
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Course</label>
              <select value={form.courseId} onChange={e => setForm(p => ({ ...p, courseId: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-green bg-white"
              >
                <option value="prelim">BB AD Preliminary</option>
                <option value="written">BB AD Written</option>
                <option value="combo">BB AD Combo Pack</option>
              </select>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light disabled:opacity-60 transition-colors"
            >
              {loading ? 'Submitting...' : 'Submit Payment →'}
            </button>
          </form>
        </div>
        <button onClick={() => navigate(-1)} className="w-full mt-3 text-sm text-gray-400 hover:text-gray-600 py-2">
          ← Cancel
        </button>
      </div>
    </div>
  )
}
