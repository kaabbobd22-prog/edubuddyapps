# EduBuddy — AD Preparation Platform

AI-powered 60-day Bangladesh Bank AD exam preparation platform.

---

## 📁 Project Structure

```
edubuddy/
├── frontend/          ← Vite + React + Tailwind (PWA)
└── backend/           ← Node.js + Express + MongoDB
```

---

## 🚀 Setup Instructions

### Backend

```bash
cd backend
npm install
# Edit .env with your actual keys
npm run dev       # development
npm start         # production
```

### Frontend

```bash
cd frontend
npm install
npm run dev       # development (http://localhost:5173)
npm run build     # production build → dist/
```

---

## ⚙️ Environment Variables (backend/.env)

| Key | Description |
|-----|-------------|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Change to a long random string |
| `GROQ_API_KEY` | Groq AI API key (prelim lessons + exams) |
| `GEMINI_API_KEY` | Google Gemini API key (written evaluation) |
| `SMS_API` | BulkSMSBD API key |
| `SMS_SENDER_ID` | BulkSMSBD Sender ID |
| `BREVO_API_KEY` | Brevo (email) API key |
| `FRONTEND_URL` | Frontend URL for CORS (e.g. https://yourdomain.com) |

---

## 🌟 Features

- **3 Courses**: BB AD Preliminary (60d), BB AD Written (60d), Combo Pack (90d)
- **Free Trial**: Prelim 3 days free, Written 1 day free
- **AI Lessons**: Groq generates in-depth lessons per topic on demand
- **AI Exam**: 20 MCQ auto-generated per subject from BB AD patterns
- **Day Final**: Combined 20-question exam, 70% to unlock next day
- **AI Chat**: Multi-turn AI assistant per topic
- **PWA**: Installable as mobile app
- **Payment**: Manual bKash verification workflow
- **Admin Panel**: Approve/reject payments via `/api/admin/`

---

## 💳 Payment Flow

1. User sends bKash to **01602453285**
2. User submits Transaction ID via `/payment` page
3. Admin approves via `POST /api/admin/payments/:id/approve`
4. User's `isEnrolled` set to `true` → full access unlocked

---

## 🛠 Tech Stack

- **Frontend**: Vite, React 18, React Router v6, Tailwind CSS v3, react-markdown
- **Backend**: Node.js, Express, MongoDB/Mongoose, JWT
- **AI**: Groq (`llama3-70b-8192` for exams, `llama3-8b-8192` for lessons/chat)
- **SMS**: BulkSMSBD OTP
- **Email**: Brevo (Sendinblue)

---

## 📱 PWA Install

In mobile browser → tap share icon → "Add to Home Screen"
