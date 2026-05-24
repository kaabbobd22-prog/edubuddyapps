const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const getHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('edubuddy_token') || ''}`,
})

const handleResponse = async (res) => {
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'API Error')
  return data
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const register = (body) =>
  fetch(`${BASE_URL}/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const verifyOTP = (body) =>
  fetch(`${BASE_URL}/auth/verify-otp`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const resendOTP = (body) =>
  fetch(`${BASE_URL}/auth/resend-otp`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const login = (body) =>
  fetch(`${BASE_URL}/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const getMe = () =>
  fetch(`${BASE_URL}/auth/me`, { headers: getHeaders() }).then(handleResponse)

// ── Payment ───────────────────────────────────────────────────────────────────
export const submitPayment = (body) =>
  fetch(`${BASE_URL}/payment/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

// ── Prelim ────────────────────────────────────────────────────────────────────
export const getPrelimDashboard = () =>
  fetch(`${BASE_URL}/prelim/dashboard`, { headers: getHeaders() }).then(handleResponse)

export const getPrelimTodayLesson = () =>
  fetch(`${BASE_URL}/prelim/today-lesson`, { headers: getHeaders() }).then(handleResponse)

export const getTopicResource = (body) =>
  fetch(`${BASE_URL}/prelim/topic-resource`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const askPrelimAI = (body) =>
  fetch(`${BASE_URL}/prelim/ask-ai`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const generatePrelimExam = (body) =>
  fetch(`${BASE_URL}/prelim/generate-exam`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const submitPrelimSubjectExam = (body) =>
  fetch(`${BASE_URL}/prelim/submit-subject-exam`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const generatePrelimDayFinal = () =>
  fetch(`${BASE_URL}/prelim/generate-day-final`, { method: 'POST', headers: getHeaders() }).then(handleResponse)

export const submitPrelimDayFinal = (body) =>
  fetch(`${BASE_URL}/prelim/submit-day-final`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

// ── Written ───────────────────────────────────────────────────────────────────
export const getWrittenDashboard = () =>
  fetch(`${BASE_URL}/written/dashboard`, { headers: getHeaders() }).then(handleResponse)

export const getWrittenTodayLesson = () =>
  fetch(`${BASE_URL}/written/today-lesson`, { headers: getHeaders() }).then(handleResponse)

export const getWrittenTopicResource = (body) =>
  fetch(`${BASE_URL}/written/topic-resource`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const askWrittenAI = (body) =>
  fetch(`${BASE_URL}/written/ask-ai`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const generateWrittenExam = (body) =>
  fetch(`${BASE_URL}/written/generate-exam`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const submitWrittenModuleExam = (body) =>
  fetch(`${BASE_URL}/written/submit-module-exam`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)

export const generateWrittenDayFinal = () =>
  fetch(`${BASE_URL}/written/generate-day-final`, { method: 'POST', headers: getHeaders() }).then(handleResponse)

export const submitWrittenDayFinal = (body) =>
  fetch(`${BASE_URL}/written/submit-day-final`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(handleResponse)
