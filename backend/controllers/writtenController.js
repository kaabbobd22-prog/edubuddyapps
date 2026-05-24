const User = require('../models/User');
const ExamResult = require('../models/ExamResult');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const WRITTEN_PLAN = {
  1: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (En): ফরম্যাট ও স্ট্রাকচার গাইড' }, { key: 'module2', label: 'Translation', topic: 'Translation: Bangla ➔ English (বেসিক রুলস)' }, { key: 'module3', label: 'Math', topic: 'Math: ঐকিক নিয়ম ও কাজের বিস্তারিত সমাধান' }] },
  2: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (Bn): তথ্য উপাত্ত ও ডাটা ছক বসানোর নিয়ম' }, { key: 'module2', label: 'Translation', topic: 'Translation: English ➔ Bangla (বেসিক রুলস)' }, { key: 'module3', label: 'Math', topic: 'Math: নল ও চৌবাচ্চা লিখিত সমস্যা' }] },
  3: { modules: [{ key: 'module1', label: 'Banking Essay', topic: 'Banking Essay: বাংলাদেশ ব্যাংকের কার্যাবলী ও ইতিহাস' }, { key: 'module2', label: 'Translation', topic: 'Translation: অর্থনৈতিক অনুবাদের টেকনিক (পার্ট ১)' }, { key: 'module3', label: 'Comprehension', topic: 'Comprehension: প্যাসেজ থেকে উত্তর খোঁজার কৌশল' }] },
  4: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (En): Inflation & Its Impact on BD' }, { key: 'module2', label: 'Translation', topic: 'Translation: প্যারাগ্রাফ ১ (সাম্প্রতিক ইকোনমি)' }, { key: 'module3', label: 'Math', topic: 'Math: শতকরা (Percentage) লিখিত ম্যাথ' }] },
  5: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (Bn): বাংলাদেশের মুদ্রাষ্ফীতি ও বাজার নিয়ন্ত্রণ' }, { key: 'module2', label: 'Translation', topic: 'Translation: প্যারাগ্রাফ ২ (ব্যাংকিং খাত)' }, { key: 'module3', label: 'Comprehension', topic: 'Comprehension: প্যাসেজ প্র্যাকটিস ১ (Banking Theme)' }] },
  6: { modules: [{ key: 'module1', label: 'Letter Writing', topic: 'Letter Writing: ফরমাল লেটার ফরম্যাট ও ব্যাংকিং চিঠিপত্র' }, { key: 'module2', label: 'Translation', topic: 'Idiomatic Translation: বাগধারাভিত্তিক অনুবাদ গাইড' }, { key: 'module3', label: 'Math', topic: 'Math: লাভ-ক্ষতি (Profit & Loss - Part 1)' }] },
  7: { isReviewDay: true, modules: [{ key: 'combined', label: 'Full Written Mock Test', topic: 'Week 1 Review & Full Written Mock Test' }] },
  8: { modules: [{ key: 'module1', label: 'Banking Essay', topic: 'Banking Essay: Monetary Policy Statement (Latest Summary)' }, { key: 'module2', label: 'Translation', topic: 'Translation: Bangla ➔ English (Macroeconomics)' }, { key: 'module3', label: 'Math', topic: 'Math: লাভ-ক্ষতি (Profit & Loss - Advanced)' }] },
  9: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (En): GDP Growth vs. Economic Reality' }, { key: 'module2', label: 'Translation', topic: 'Translation: English ➔ Bangla (Macroeconomics)' }, { key: 'module3', label: 'Précis Writing', topic: 'Précis (সারসংক্ষেপ) লেখার নিয়মাবলী' }] },
  10: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (Bn): বাংলাদেশের জিডিপি প্রবৃদ্ধি ও কর্মসংস্থান' }, { key: 'module2', label: 'Translation', topic: 'Translation: ব্যাংকিং পরিভাষা ও অনুবাদ ব্যাংক' }, { key: 'module3', label: 'Math', topic: 'Math: সরল ও চক্রবৃদ্ধি মুনাফা (Compound Interest)' }] },
  11: { modules: [{ key: 'module1', label: 'Argumentative Writing', topic: 'Argumentative Writing: স্ট্রাকচার ও লজিক বিল্ডিং' }, { key: 'module2', label: 'Translation', topic: 'Idiomatic Translation: বহুল ব্যবহৃত ইংরেজি ফ্রেজ' }, { key: 'module3', label: 'Précis Writing', topic: 'Précis Writing: প্যাসেজ প্র্যাকটিস ২' }] },
  12: { modules: [{ key: 'module1', label: 'Banking Essay', topic: 'Banking Essay: বৈদেশিক মুদ্রার রিজার্ভ সংকট ও উত্তরণ' }, { key: 'module2', label: 'Translation', topic: 'Translation: প্যারাগ্রাফ ৩ (Reserve Crisis Theme)' }, { key: 'module3', label: 'Math', topic: 'Math: অংশীদারি কারবার (Partnership Written)' }] },
  13: { modules: [{ key: 'module1', label: 'Focus Writing', topic: 'Focus Writing (En): Digital Currency & Cashless Bangladesh' }, { key: 'module2', label: 'Translation', topic: 'Translation: প্যারাগ্রাফ ৪ (Fintech Theme)' }, { key: 'module3', label: 'Comprehension', topic: 'Comprehension: প্যাসেজ প্র্যাকটিস ৩' }] },
  14: { isReviewDay: true, modules: [{ key: 'combined', label: 'Full Written Mock Test', topic: 'Week 2 Review & Full Written Mock Test' }] },
  15: { modules: [{ key: 'module1', label: 'Banking Essay', topic: 'Banking Essay: Non-Performing Loans (NPL) in BD' }, { key: 'module2', label: 'Translation', topic: 'Translation: Bangla ➔ English (Banking Crisis)' }, { key: 'module3', label: 'Math', topic: 'Math: গড় ও বয়স সংক্রান্ত লিখিত সমস্যা' }] },
};

const getModulesForDay = (day) => {
  if (WRITTEN_PLAN[day]) return WRITTEN_PLAN[day];
  if (day >= 43 && day <= 60) {
    const labels = {
      43: '২০১০, ২০১২ সালের BB AD রিটেন প্রশ্ন সমাধান',
      44: '২০১৪, ২০১৬ সালের BB AD রিটেন প্রশ্ন সমাধান',
      45: '২০১৮, ২০২০ সালের BB AD রিটেন প্রশ্ন সমাধান',
      55: 'Mega Written Mock Test 1 (200 Marks)',
      56: 'Mega Written Mock Test 2 (200 Marks)',
      57: 'Mega Written Mock Test 3 (200 Marks)',
      58: 'Mega Written Mock Test 4 (200 Marks)',
      59: 'Mega Written Mock Test 5 (200 Marks)',
      60: 'Final Mega Written Mock Test (200 Marks)',
    };
    const topic = labels[day] || `Day ${day}: Written Question Bank`;
    return { isReviewDay: true, modules: [{ key: 'combined', label: 'Question Bank', topic }] };
  }
  return { modules: [{ key: 'module1', label: 'Focus Writing/Essay', topic: `Day ${day} Focus Writing` }, { key: 'module2', label: 'Translation', topic: `Day ${day} Translation Practice` }, { key: 'module3', label: 'Math/Comprehension', topic: `Day ${day} Math & Comprehension` }] };
};

// GET /api/written/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const user = req.user;
    const progress = user.writtenProgress;
    const days = [];
    for (let d = 1; d <= 60; d++) {
      let status = 'locked';
      if (progress.completedDays.includes(d)) status = 'completed';
      else if (d === progress.currentDay) status = 'active';
      const meta = getModulesForDay(d);
      days.push({ day: d, status, isReviewDay: !!meta.isReviewDay });
    }
    res.json({ user: { name: user.name, streak: progress.streak }, currentDay: progress.currentDay, completedDays: progress.completedDays, modulesCompletedToday: progress.modulesCompletedToday, badge: progress.badge, days });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/written/today-lesson
exports.getTodayLesson = async (req, res) => {
  try {
    const user = req.user;
    const currentDay = user.writtenProgress.currentDay;
    const meta = getModulesForDay(currentDay);
    res.json({
      day: currentDay, isReviewDay: !!meta.isReviewDay,
      modules: meta.modules.map(m => ({ moduleKey: m.key, moduleLabel: m.label, topicTitle: m.topic, completed: user.writtenProgress.modulesCompletedToday.includes(m.key) })),
      modulesCompletedToday: user.writtenProgress.modulesCompletedToday,
      dayFinalTestPassed: user.writtenProgress.dayFinalTestPassed,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/topic-resource
exports.getTopicResource = async (req, res) => {
  try {
    const { topicTitle, moduleKey, day } = req.body;
    const systemPrompt = `You are EduBuddy, expert coach for Bangladesh Bank AD Written Exam.
Provide comprehensive study material in Markdown format.
For writing topics: format guides, sample paragraphs, key phrases, do's and don'ts.
For translation: rules, pitfalls, sample translations with explanations.
For math: formulas, 3-4 step-by-step solved examples, shortcuts.
For comprehension: strategies, sample passage with Q&A.
Write in Bengali/English mix for BB AD level.`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: `Complete study material for BB AD written:\nTopic: ${topicTitle}\nModule: ${moduleKey}\nDay: ${day}` }],
      max_tokens: 2048, temperature: 0.3,
    });
    res.json({ topicTitle, moduleKey, day, resource: response.choices[0]?.message?.content || 'Content generation failed.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/ask-ai
exports.askAI = async (req, res) => {
  try {
    const { question, topicTitle, moduleKey, day, conversationHistory } = req.body;
    const messages = [{ role: 'system', content: `EduBuddy AI for BB AD Written exam. Day: ${day}, Module: ${moduleKey}, Topic: "${topicTitle}". Help with writing, translation, math.` }];
    if (Array.isArray(conversationHistory)) messages.push(...conversationHistory.slice(-6));
    messages.push({ role: 'user', content: question });
    const response = await groq.chat.completions.create({ model: 'llama3-8b-8192', messages, max_tokens: 600, temperature: 0.5 });
    res.json({ answer: response.choices[0]?.message?.content || 'Unable to answer.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/generate-exam
exports.generateModuleExam = async (req, res) => {
  try {
    const { moduleKey, topicTitle, day } = req.body;
    const systemPrompt = `You are a BB AD written exam evaluator. Generate 10 MCQ exam questions.
Return ONLY valid JSON: {"questions":[{"id":"q1","question":"...","options":["A","B","C","D"],"correctAnswer":"A","explanation":"..."}]}`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: `10 exam questions for:\nTopic: ${topicTitle}\nModule: ${moduleKey}\nDay: ${day}` }],
      max_tokens: 2500, temperature: 0.2,
    });

    let content = response.choices[0]?.message?.content || '{}';
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    let parsed;
    try { parsed = JSON.parse(content); } catch (e) { const m = content.match(/\{[\s\S]*\}/); parsed = m ? JSON.parse(m[0]) : { questions: [] }; }

    const questions = (parsed.questions || []).map((q, i) => ({ id: q.id || `q${i + 1}`, question: q.question, options: q.options || ['A', 'B', 'C', 'D'], correctAnswer: q.correctAnswer, explanation: q.explanation || '' }));

    res.json({ moduleKey, topicTitle, questions: questions.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' })), _examKey: Buffer.from(JSON.stringify(questions)).toString('base64'), cutMark: 50, timeLimit: 900 });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/submit-module-exam
exports.submitModuleExam = async (req, res) => {
  try {
    const user = req.user;
    const { moduleKey, answers, examKey } = req.body;
    const currentDay = user.writtenProgress.currentDay;
    if (!examKey) return res.status(400).json({ message: 'examKey missing.' });
    let questions;
    try { questions = JSON.parse(Buffer.from(examKey, 'base64').toString('utf8')); } catch (e) { return res.status(400).json({ message: 'Invalid exam session.' }); }

    let correct = 0;
    const resultAnswers = [];
    for (const q of questions) {
      const userAns = answers.find(a => a.questionId === q.id);
      const isCorrect = userAns && userAns.answer === q.correctAnswer;
      if (isCorrect) correct++;
      resultAnswers.push({ questionId: q.id, question: q.question, userAnswer: userAns?.answer || 'Not answered', correctAnswer: q.correctAnswer, isCorrect: !!isCorrect, aiExplanation: q.explanation || '' });
    }

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 50;
    const attemptCount = await ExamResult.countDocuments({ user: user._id, courseType: 'written', day: currentDay, subject: moduleKey });
    await ExamResult.create({ user: user._id, courseType: 'written', day: currentDay, subject: moduleKey, examType: 'module', totalQuestions: questions.length, correctAnswers: correct, score, passed, cutMark: 50, answers: resultAnswers, attemptNumber: attemptCount + 1 });

    if (passed && !user.writtenProgress.modulesCompletedToday.includes(moduleKey)) {
      user.writtenProgress.modulesCompletedToday.push(moduleKey);
      await user.save();
    }
    res.json({ passed, score, cutMark: 50, correct, total: questions.length, answers: resultAnswers, modulesCompletedToday: user.writtenProgress.modulesCompletedToday });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/generate-day-final
exports.generateDayFinalExam = async (req, res) => {
  try {
    const user = req.user;
    const currentDay = user.writtenProgress.currentDay;
    const meta = getModulesForDay(currentDay);
    const allKeys = meta.modules.map(m => m.key);
    const allCompleted = allKeys.every(k => user.writtenProgress.modulesCompletedToday.includes(k));
    if (!allCompleted) return res.status(403).json({ message: 'সব Module আগে শেষ করুন', completedModules: user.writtenProgress.modulesCompletedToday });

    const topicsSummary = meta.modules.map(m => m.topic).join('\n');
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'Generate 20 combined MCQ for BB AD written exam. Return ONLY valid JSON: {"questions":[{"id":"q1","question":"...","options":["A","B","C","D"],"correctAnswer":"A","explanation":"..."}]}' },
        { role: 'user', content: `Day ${currentDay} Final Exam:\n${topicsSummary}` },
      ],
      max_tokens: 3000, temperature: 0.2,
    });

    let content = response.choices[0]?.message?.content || '{}';
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    let parsed;
    try { parsed = JSON.parse(content); } catch (e) { const m = content.match(/\{[\s\S]*\}/); parsed = m ? JSON.parse(m[0]) : { questions: [] }; }
    const questions = (parsed.questions || []).map((q, i) => ({ id: q.id || `dq${i + 1}`, question: q.question, options: q.options, correctAnswer: q.correctAnswer, explanation: q.explanation || '' }));

    res.json({ day: currentDay, questions: questions.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' })), _examKey: Buffer.from(JSON.stringify(questions)).toString('base64'), totalMarks: 60, cutMark: 70, timeLimit: 1800 });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/written/submit-day-final
exports.submitDayFinal = async (req, res) => {
  try {
    const user = req.user;
    const { answers, examKey } = req.body;
    const currentDay = user.writtenProgress.currentDay;
    if (!examKey) return res.status(400).json({ message: 'examKey missing.' });
    let questions;
    try { questions = JSON.parse(Buffer.from(examKey, 'base64').toString('utf8')); } catch (e) { return res.status(400).json({ message: 'Invalid exam session.' }); }

    let correct = 0;
    const resultAnswers = [];
    for (const q of questions) {
      const userAns = answers.find(a => a.questionId === q.id);
      const isCorrect = userAns && userAns.answer === q.correctAnswer;
      if (isCorrect) correct++;
      resultAnswers.push({ questionId: q.id, question: q.question, userAnswer: userAns?.answer || 'N/A', correctAnswer: q.correctAnswer, isCorrect: !!isCorrect, aiExplanation: q.explanation || '' });
    }

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 70;
    await ExamResult.create({ user: user._id, courseType: 'written', day: currentDay, subject: 'day_final', examType: 'day_final', totalQuestions: questions.length, correctAnswers: correct, score, passed, cutMark: 70, answers: resultAnswers });

    if (passed) {
      if (!user.writtenProgress.completedDays.includes(currentDay)) user.writtenProgress.completedDays.push(currentDay);
      user.writtenProgress.currentDay = currentDay + 1;
      user.writtenProgress.modulesCompletedToday = [];
      user.writtenProgress.dayFinalTestPassed = false;
      const today = new Date().toDateString();
      if (!user.writtenProgress.lastActivityDate || new Date(user.writtenProgress.lastActivityDate).toDateString() !== today) user.writtenProgress.streak += 1;
      user.writtenProgress.lastActivityDate = new Date();
      if (currentDay === 60) user.writtenProgress.badge = 'Written Complete & Viva Ready 🏅';
      await user.save();
    }
    res.json({ passed, score, cutMark: 70, correct, total: questions.length, answers: resultAnswers, nextDay: passed ? currentDay + 1 : currentDay });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
