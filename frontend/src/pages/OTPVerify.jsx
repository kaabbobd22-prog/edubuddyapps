import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { verifyOTP, resendOTP } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function OTPVerify() {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginUser } = useAuth()
  const { phone, email } = location.state || {}
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await verifyOTP({ phone, otp })
      loginUser(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await resendOTP({ phone })
      setResent(true)
      setTimeout(() => setResent(false), 5000)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-dark to-brand-green flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">📱</div>
          <h1 className="font-display font-bold text-white text-2xl">OTP Verify করুন</h1>
          <p className="text-green-200 text-sm mt-1">{phone} নম্বরে OTP পাঠানো হয়েছে</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2.5 rounded-lg mb-4">{error}</div>}
          {resent && <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-3 py-2.5 rounded-lg mb-4">✅ OTP পুনরায় পাঠানো হয়েছে</div>}
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">OTP Code</label>
              <input type="text" required maxLength={6} value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg text-center font-mono tracking-widest focus:outline-none focus:border-brand-green focus:ring-2 focus:ring-green-100 transition-all"
                placeholder="000000"
              />
            </div>
            <button type="submit" disabled={loading || otp.length < 4}
              className="w-full bg-brand-green text-white font-bold py-3 rounded-xl text-sm hover:bg-brand-light disabled:opacity-60 transition-colors"
            >
              {loading ? 'Verifying...' : 'Verify করুন →'}
            </button>
          </form>
          <button onClick={handleResend} className="w-full mt-3 text-sm text-gray-500 hover:text-brand-green transition-colors py-2">
            OTP আসেনি? Resend করুন
          </button>
        </div>
      </div>
    </div>
  )
}
