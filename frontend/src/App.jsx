import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import OTPVerify from './pages/OTPVerify'
import Dashboard from './pages/Dashboard'
import CourseDashboard from './pages/CourseDashboard'
import TodayLesson from './pages/TodayLesson'
import ExamPage from './pages/ExamPage'
import DayFinalExam from './pages/DayFinalExam'
import PaymentPage from './pages/PaymentPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-10 h-10 border-3 border-brand-green border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/verify-otp" element={<OTPVerify />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      {/* Prelim */}
      <Route path="/prelim/roadmap" element={<ProtectedRoute><CourseDashboard courseType="prelim" /></ProtectedRoute>} />
      <Route path="/prelim/today-lesson" element={<ProtectedRoute><TodayLesson courseType="prelim" /></ProtectedRoute>} />
      <Route path="/prelim/exam" element={<ProtectedRoute><ExamPage courseType="prelim" /></ProtectedRoute>} />
      <Route path="/prelim/day-final" element={<ProtectedRoute><DayFinalExam courseType="prelim" /></ProtectedRoute>} />

      {/* Written */}
      <Route path="/written/roadmap" element={<ProtectedRoute><CourseDashboard courseType="written" /></ProtectedRoute>} />
      <Route path="/written/today-lesson" element={<ProtectedRoute><TodayLesson courseType="written" /></ProtectedRoute>} />
      <Route path="/written/exam" element={<ProtectedRoute><ExamPage courseType="written" /></ProtectedRoute>} />
      <Route path="/written/day-final" element={<ProtectedRoute><DayFinalExam courseType="written" /></ProtectedRoute>} />

      {/* Combo */}
      <Route path="/combo/roadmap" element={<ProtectedRoute><CourseDashboard courseType="combo" /></ProtectedRoute>} />
      <Route path="/combo/today-lesson" element={<ProtectedRoute><TodayLesson courseType="combo" /></ProtectedRoute>} />
      <Route path="/combo/exam" element={<ProtectedRoute><ExamPage courseType="combo" /></ProtectedRoute>} />
      <Route path="/combo/day-final" element={<ProtectedRoute><DayFinalExam courseType="combo" /></ProtectedRoute>} />

      <Route path="/payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
