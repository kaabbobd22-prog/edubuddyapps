const User = require('../models/User');
const ExamResult = require('../models/ExamResult');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ─── Day/Topic Metadata ───────────────────────────────────────────────────────
const PRELIM_PLAN = {
  1: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: ধ্বনি ও বর্ণ' }, { key: 'english', label: 'English', topic: 'Grammar: Parts of Speech (Noun)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: সংখ্যা পদ্ধতি (Number System)' }] },
  2: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: শব্দ ও শব্দের শ্রেণীবিভাগ' }, { key: 'english', label: 'English', topic: 'Grammar: Parts of Speech (Pronoun)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: লসাগু ও গসাগু (LCM & HCF)' }] },
  3: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: সন্ধি (পার্ট-১)' }, { key: 'english', label: 'English', topic: 'Grammar: Parts of Speech (Adjective)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: শতকরা (Percentage - Part 1)' }] },
  4: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: সন্ধি (পার্ট-২)' }, { key: 'english', label: 'English', topic: 'Grammar: Parts of Speech (Verb & Adverb)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: শতকরা (Percentage - Part 2)' }] },
  5: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: প্রাচীন যুগ (চর্যাপদ)' }, { key: 'english', label: 'English', topic: 'Grammar: Subject-Verb Agreement (Part 1)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: লাভ-ক্ষতি (Profit & Loss - Part 1)' }] },
  6: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: মধ্যযুগ (মঙ্গলকাব্য ও শ্রীকৃষ্ণকীর্তন)' }, { key: 'english', label: 'English', topic: 'Grammar: Subject-Verb Agreement (Part 2)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: লাভ-ক্ষতি (Profit & Loss - Part 2)' }] },
  7: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 1 Review: বাংলা, ইংলিশ, ম্যাথ কম্বাইন্ড মক টেস্ট' }] },
  8: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: সমাস (দ্বিলু, দ্বন্দ্ব, অব্যয়ীভাব)' }, { key: 'english', label: 'English', topic: 'Grammar: Tense & Sequence of Tenses' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: অনুপাত ও সমানুপাত (Ratio)' }] },
  9: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: সমাস (তৎপুরুষ, কর্মধারয়, বহুব্রীহি)' }, { key: 'english', label: 'English', topic: 'Grammar: Right Forms of Verbs' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: অংশীদারি কারবার (Partnership)' }] },
  10: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: ভূপ্রকৃতি ও জলবায়ু' }, { key: 'ict', label: 'ICT', topic: 'Computer Basics (History & Types)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: গড় (Average)' }] },
  11: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: প্রাচীন ইতিহাস' }, { key: 'ict', label: 'ICT', topic: 'Computer Hardware (CPU, Input/Output)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: সরল ও যৌগিক মুনাফা (Interest)' }] },
  12: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: আধুনিক যুগ (যুগসন্ধিক্ষণ ও ঈশ্বরচন্দ্র)' }, { key: 'english', label: 'English', topic: 'Grammar: Voice Change' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: সরল ও দ্বিপদী সমীকরণ (Equations)' }] },
  13: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: কারক ও বিভক্তি' }, { key: 'english', label: 'English', topic: 'Vocabulary: Synonyms (A - E)' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: মান নির্ণয় ও উৎপাদক' }] },
  14: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 2 Review & Full Mock Test' }] },
  15: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: প্রত্যয় (কৃৎ ও তদ্ধিত)' }, { key: 'english', label: 'English', topic: 'Grammar: Narration (Direct/Indirect)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: সময় ও কাজ (Time & Work)' }] },
  16: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: ভাষা আন্দোলন' }, { key: 'ict', label: 'ICT', topic: 'Computer Memory & Storage' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: নল ও চৌবাচ্চা (Pipe & Cistern)' }] },
  17: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: ৬ দফা ও ঊনসত্তরের গণঅভ্যুত্থান' }, { key: 'english', label: 'English', topic: 'Vocabulary: Antonyms (A - E)' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic: গতিবেগ, নৌকা ও স্রোত (Boat & Stream)' }] },
  18: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: আধুনিক যুগ (মাইকেল মধুসূদন দত্ত)' }, { key: 'english', label: 'English', topic: 'Grammar: Preposition (Appropriate Part 1)' }, { key: 'math', label: 'Mathematics', topic: 'Geometry: রেখা, কোণ ও ত্রিভুজ' }] },
  19: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: উপসর্গ ও অনুসর্গ' }, { key: 'english', label: 'English', topic: 'Grammar: Clause & Phrases' }, { key: 'math', label: 'Mathematics', topic: 'Geometry: চতুর্ভুজ ও বহুভুজ' }] },
  20: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: মুক্তিযুদ্ধ ১৭ এপ্রিল - ১৬ ডিসেম্বর' }, { key: 'ict', label: 'ICT', topic: 'Operating System & Software' }, { key: 'math', label: 'Mathematics', topic: 'Geometry: বৃত্ত (Circle)' }] },
  21: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 3 Review & Full Mock Test (BB AD Standard 100 MCQ)' }] },
  22: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: রবীন্দ্রনাথ ঠাকুর (কাব্য ও নাটক)' }, { key: 'english', label: 'English', topic: 'Vocabulary: Synonyms & Antonyms (F - M)' }, { key: 'math', label: 'Mathematics', topic: 'Mensuration: পরিমিতি (ত্রিভুজ ও চতুর্ভুজ এরিয়া)' }] },
  23: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: রবীন্দ্রনাথ ঠাকুর (উপন্যাস ও ছোটগল্প)' }, { key: 'english', label: 'English', topic: 'Sentence Correction: কমন ইরর পার্ট-১' }, { key: 'math', label: 'Mathematics', topic: 'Mensuration: ঘনবস্তু, সিলিন্ডার ও গোলক' }] },
  24: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: সংবিধান ও প্রশাসনিক কাঠামো' }, { key: 'ict', label: 'ICT', topic: 'Number System (Binary, Hex)' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: অসমতা (Inequalities)' }] },
  25: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: বানান ও বাক্য শুদ্ধিকরণ' }, { key: 'english', label: 'English', topic: 'Grammar: Modifiers & Conditionals' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: ধারা ও অনুক্রম (Series)' }] },
  26: { subjects: [{ key: 'gk', label: 'GK', topic: 'বাংলাদেশ বিষয়াবলী: অর্থনীতি, বাজেট ও জিডিপি' }, { key: 'ict', label: 'ICT', topic: 'Networking & Internet Technology' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: সেট ও ভেনচিত্র (Set Theory)' }] },
  27: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: কাজী নজরুল ইসলাম' }, { key: 'english', label: 'English', topic: 'Vocabulary: Idioms & Phrases (A - K)' }, { key: 'math', label: 'Mathematics', topic: 'Algebra: লগারিদম ও সূচক (Logarithm)' }] },
  28: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 4 Review & Full Mock Test' }] },
  29: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: বঙ্কিমচন্দ্র ও শরৎচন্দ্র চট্টোপাধ্যায়' }, { key: 'english', label: 'English', topic: 'Vocabulary: Idioms & Phrases (L - Z)' }, { key: 'math', label: 'Mathematics', topic: 'Statistics: গড়, মধ্যক, প্রচুরক ও উপাত্ত' }] },
  30: { subjects: [{ key: 'gk', label: 'GK', topic: 'আন্তর্জাতিক বিষয়াবলী: বৈশ্বিক ইতিহাস ও সভ্যতা' }, { key: 'ict', label: 'ICT', topic: 'Database & MS Office (Word, Excel)' }, { key: 'math', label: 'Mathematics', topic: 'Permutation: বিন্যাস ও সমাবেশ (Part 1)' }] },
  31: { subjects: [{ key: 'gk', label: 'GK', topic: 'আন্তর্জাতিক: মহাদেশ পরিচিতি ও ভৌগোলিক রেখা' }, { key: 'english', label: 'English', topic: 'Grammar: Preposition (Appropriate Part 2)' }, { key: 'math', label: 'Mathematics', topic: 'Permutation: বিন্যাস ও সমাবেশ (Part 2)' }] },
  32: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: প্রমথ চৌধুরী, জীবনানন্দ দাশ, জসিমউদ্দীন' }, { key: 'english', label: 'English', topic: 'Spelling: বহুল ভুল হওয়া বানান' }, { key: 'math', label: 'Mathematics', topic: 'Probability: সম্ভাব্যতা' }] },
  33: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: বাগধারা ও প্রবাদ-প্রবচন' }, { key: 'english', label: 'English', topic: 'Sentence Correction: কমন ইরর পার্ট-২' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic Revision: শতকরা ও লাভ-ক্ষতি' }] },
  34: { subjects: [{ key: 'gk', label: 'GK', topic: 'আন্তর্জাতিক: সংস্থা ও জাতিসংঘ' }, { key: 'ict', label: 'ICT', topic: 'Cyber Security & Recent Tech (AI, Cloud)' }, { key: 'math', label: 'Mathematics', topic: 'Algebra Revision: সমীকরণ ও অসমতা' }] },
  35: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 5 Review & Full Mock Test (100 প্রশ্ন - 60 মিনিট)' }] },
  36: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'সাহিত্য: শামসুর রাহমান, আল মাহমুদ, হুমায়ূন আহমেদ' }, { key: 'english', label: 'English', topic: 'Vocabulary: One Word Substitution' }, { key: 'math', label: 'Mathematics', topic: 'Geometry: মেগা রিভিশন' }] },
  37: { subjects: [{ key: 'gk', label: 'GK', topic: 'আন্তর্জাতিক: বিশ্ব রাজনীতি ও সাম্প্রতিক দ্বন্দ্ব' }, { key: 'english', label: 'English', topic: 'Grammar: Gerund, Participle & Infinitive' }, { key: 'math', label: 'Mathematics', topic: 'Arithmetic Revision: অনুপাত, সময় ও কাজ' }] },
  38: { subjects: [{ key: 'bangla', label: 'বাংলা', topic: 'ব্যাকরণ: এক কথায় প্রকাশ' }, { key: 'english', label: 'English', topic: 'Vocabulary: Synonyms & Antonyms (N - Z)' }, { key: 'math', label: 'Mathematics', topic: 'Algebra Revision: ধারা ও সেট থিওরি' }] },
  39: { subjects: [{ key: 'gk', label: 'GK', topic: 'আন্তর্জাতিক: চুক্তি, সম্মেলন ও পুরস্কার' }, { key: 'ict', label: 'ICT', topic: 'Full Module Quick Revision Quiz' }, { key: 'math', label: 'Mathematics', topic: 'Higher Math: ফাংশন ও ত্রিকোণমিতি বেসিক' }] },
  40: { subjects: [{ key: 'gk', label: 'GK', topic: 'GK: খেলাধুলা, দিবস এবং মেগা প্রজেক্টস' }, { key: 'english', label: 'English', topic: 'Vocabulary: Group Verbs & Analogy' }, { key: 'math', label: 'Mathematics', topic: 'Math: শর্টকাট ট্রিক্স ও উইক এরিয়া' }] },
  41: { subjects: [{ key: 'gk', label: 'GK', topic: 'GK: ব্যাংকিং কারেন্ট অ্যাফেয়ার্স ও ইকোনমিক ট্রেন্ড' }, { key: 'english', label: 'English', topic: 'English Literature: গুরুত্বপূর্ণ কবি ও উদ্ধৃতি' }, { key: 'math', label: 'Mathematics', topic: 'Bank AD Previous Year Math Solve' }] },
  42: { isReviewDay: true, subjects: [{ key: 'combined', label: 'Combined Review', topic: 'Week 6 Review & Full Mock Test (Groq AI Doubt Solver)' }] },
};

const getSubjectsForDay = (day) => {
  if (PRELIM_PLAN[day]) return PRELIM_PLAN[day];
  if (day >= 43 && day <= 60) {
    const labels = {
      43: 'BB AD বিগত ৫ বছরের প্রশ্ন সমাধান (Set 1)',
      44: 'BB AD বিগত ৫ বছরের প্রশ্ন সমাধান (Set 2)',
      45: 'BB AD বিগত ৫ বছরের প্রশ্ন সমাধান (Set 3)',
      46: 'রাষ্ট্রায়ত্ত ব্যাংক Senior Officer প্রশ্ন (Set 1)',
      47: 'রাষ্ট্রায়ত্ত ব্যাংক Senior Officer প্রশ্ন (Set 2)',
      48: 'রাষ্ট্রায়ত্ত ব্যাংক Senior Officer প্রশ্ন (Set 3)',
      49: 'BCS প্রিলিমিনারি বাছাইকৃত প্রশ্ন (Set 1)',
      50: 'BCS প্রিলিমিনারি বাছাইকৃত প্রশ্ন (Set 2)',
      51: 'BCS প্রিলিমিনারি বাছাইকৃত প্রশ্ন (Set 3)',
    };
    const topic = labels[day] || `Day ${day}: Mega Final Mock Test`;
    return { isReviewDay: true, subjects: [{ key: 'combined', label: 'Question Bank', topic }] };
  }
  return { subjects: [{ key: 'bangla', label: 'বাংলা', topic: `Day ${day} Bangla Review` }, { key: 'english', label: 'English', topic: `Day ${day} English Review` }, { key: 'math', label: 'Mathematics', topic: `Day ${day} Math Review` }] };
};

// GET /api/prelim/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const user = req.user;
    const progress = user.prelimProgress;
    const days = [];
    for (let d = 1; d <= 60; d++) {
      let status = 'locked';
      if (progress.completedDays.includes(d)) status = 'completed';
      else if (d === progress.currentDay) status = 'active';
      const meta = getSubjectsForDay(d);
      days.push({ day: d, status, isReviewDay: !!meta.isReviewDay });
    }
    res.json({
      user: { name: user.name, streak: progress.streak },
      currentDay: progress.currentDay,
      completedDays: progress.completedDays,
      subjectsCompletedToday: progress.subjectsCompletedToday,
      badge: progress.badge,
      days,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// GET /api/prelim/today-lesson
exports.getTodayLesson = async (req, res) => {
  try {
    const user = req.user;
    const currentDay = user.prelimProgress.currentDay;
    const meta = getSubjectsForDay(currentDay);
    res.json({
      day: currentDay,
      isReviewDay: !!meta.isReviewDay,
      subjects: meta.subjects.map(s => ({
        subjectKey: s.key,
        subjectLabel: s.label,
        topicTitle: s.topic,
        completed: user.prelimProgress.subjectsCompletedToday.includes(s.key),
      })),
      subjectsCompletedToday: user.prelimProgress.subjectsCompletedToday,
      dayFinalTestPassed: user.prelimProgress.dayFinalTestPassed,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/prelim/topic-resource
exports.getTopicResource = async (req, res) => {
  try {
    const { topicTitle, subjectKey, day } = req.body;
    if (!topicTitle) return res.status(400).json({ message: 'topicTitle is required' });

    const systemPrompt = `You are EduBuddy, an expert tutor for Bangladesh Bank Assistant Director (BB AD) exam preparation.
Provide comprehensive, structured study material in Markdown format.
Write in a mix of Bengali and English appropriate for the topic.
Structure your response with:
1. **বিষয় পরিচিতি (Introduction)** - Brief overview
2. **মূল আলোচনা (Core Content)** - Detailed explanation with examples, rules, tables
3. **গুরুত্বপূর্ণ পয়েন্ট (Key Points)** - Bullet points to remember
4. **পূর্ববর্তী পরীক্ষায় আসা প্রশ্নের ধরন (Exam Pattern)** - What kind of questions appear in BB AD exams
5. **শর্টকাট ও টিপস (Shortcuts & Tips)** - Quick tricks for exam
Be thorough but clear. Use tables, examples, and numbered lists where appropriate.`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Give me in-depth knowledge of this topic for BB AD exam:\nTopic: ${topicTitle}\nSubject: ${subjectKey}\nDay: ${day}` },
      ],
      max_tokens: 2048,
      temperature: 0.3,
    });

    const resource = response.choices[0]?.message?.content || 'Content generation failed. Please try again.';
    res.json({ topicTitle, subjectKey, day, resource });
  } catch (err) {
    console.error('Topic resource error:', err);
    res.status(500).json({ message: err.message });
  }
};

// POST /api/prelim/ask-ai
exports.askAI = async (req, res) => {
  try {
    const { question, topicTitle, subjectKey, day, conversationHistory } = req.body;
    const messages = [{
      role: 'system',
      content: `You are EduBuddy AI, an expert tutor for Bangladesh Bank AD exam. Day: ${day}, Subject: ${subjectKey}, Topic: "${topicTitle}". Answer clearly in Bengali/English mix.`,
    }];
    if (Array.isArray(conversationHistory)) messages.push(...conversationHistory.slice(-6));
    messages.push({ role: 'user', content: question });

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages,
      max_tokens: 600,
      temperature: 0.5,
    });
    res.json({ answer: response.choices[0]?.message?.content || 'Sorry, could not generate answer.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/prelim/generate-exam
exports.generateSubjectExam = async (req, res) => {
  try {
    const { subjectKey, topicTitle, day } = req.body;
    if (!topicTitle) return res.status(400).json({ message: 'topicTitle required' });

    const systemPrompt = `You are an expert question setter for Bangladesh Bank AD exam.
Generate exactly 20 MCQ questions in JSON format based on actual BB AD, BCS, and govt bank exam patterns.
Return ONLY valid JSON (no markdown, no extra text):
{"questions":[{"id":"q1","question":"...","options":["A","B","C","D"],"correctAnswer":"A","explanation":"..."}]}`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Generate 20 MCQ for BB AD exam:\nTopic: ${topicTitle}\nSubject: ${subjectKey}\nDay: ${day}` },
      ],
      max_tokens: 3000,
      temperature: 0.2,
    });

    let content = response.choices[0]?.message?.content || '{}';
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let parsed;
    try { parsed = JSON.parse(content); }
    catch (e) {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
      else throw new Error('Failed to parse AI-generated questions');
    }

    const questions = (parsed.questions || []).map((q, i) => ({
      id: q.id || `q${i + 1}`,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
    }));

    res.json({
      subjectKey, topicTitle,
      questions: questions.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' })),
      _examKey: Buffer.from(JSON.stringify(questions)).toString('base64'),
      cutMark: 50,
      timeLimit: 600,
      totalQuestions: questions.length,
    });
  } catch (err) {
    console.error('Generate exam error:', err);
    res.status(500).json({ message: 'Failed to generate exam: ' + err.message });
  }
};

// POST /api/prelim/submit-subject-exam
exports.submitSubjectExam = async (req, res) => {
  try {
    const user = req.user;
    const { subjectKey, answers, examKey, topicTitle } = req.body;
    const currentDay = user.prelimProgress.currentDay;
    if (!examKey) return res.status(400).json({ message: 'examKey missing.' });

    let questions;
    try { questions = JSON.parse(Buffer.from(examKey, 'base64').toString('utf8')); }
    catch (e) { return res.status(400).json({ message: 'Invalid exam session.' }); }

    let correct = 0;
    const resultAnswers = [];

    for (const q of questions) {
      const userAns = answers.find(a => a.questionId === q.id);
      const isCorrect = userAns && userAns.answer === q.correctAnswer;
      if (isCorrect) correct++;

      let aiExplanation = q.explanation || '';
      if (!isCorrect && userAns && !aiExplanation) {
        try {
          const aiRes = await groq.chat.completions.create({
            model: 'llama-3.1-8b-instant',
            messages: [{ role: 'user', content: `Question: ${q.question}\nCorrect: ${q.correctAnswer}\nStudent: ${userAns?.answer || 'No answer'}\n\nExplain briefly (2-3 sentences, Bengali/English) why "${q.correctAnswer}" is correct.` }],
            max_tokens: 200,
          });
          aiExplanation = aiRes.choices[0]?.message?.content || '';
        } catch { aiExplanation = `সঠিক উত্তর: ${q.correctAnswer}`; }
      }

      resultAnswers.push({
        questionId: q.id, question: q.question,
        userAnswer: userAns?.answer || 'Not answered',
        correctAnswer: q.correctAnswer,
        isCorrect: !!isCorrect,
        aiExplanation,
      });
    }

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 50;

    const attemptCount = await ExamResult.countDocuments({ user: user._id, courseType: 'prelim', day: currentDay, subject: subjectKey });
    await ExamResult.create({ user: user._id, courseType: 'prelim', day: currentDay, subject: subjectKey, examType: 'subject', totalQuestions: questions.length, correctAnswers: correct, score, passed, cutMark: 50, answers: resultAnswers, attemptNumber: attemptCount + 1 });

    if (passed && !user.prelimProgress.subjectsCompletedToday.includes(subjectKey)) {
      user.prelimProgress.subjectsCompletedToday.push(subjectKey);
      await user.save();
    }

    res.json({ passed, score, cutMark: 50, correct, total: questions.length, answers: resultAnswers, subjectsCompletedToday: user.prelimProgress.subjectsCompletedToday });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/prelim/generate-day-final
exports.generateDayFinalExam = async (req, res) => {
  try {
    const user = req.user;
    const currentDay = user.prelimProgress.currentDay;
    const meta = getSubjectsForDay(currentDay);

    const allSubjectKeys = meta.subjects.map(s => s.key);
    const allCompleted = allSubjectKeys.every(k => user.prelimProgress.subjectsCompletedToday.includes(k));
    if (!allCompleted) {
      return res.status(403).json({ message: 'সব Subject আগে শেষ করুন', completedSubjects: user.prelimProgress.subjectsCompletedToday });
    }

    const topicsSummary = meta.subjects.map(s => `${s.label}: ${s.topic}`).join('\n');
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'Generate 20 combined MCQ for BB AD exam. Return ONLY valid JSON: {"questions":[{"id":"q1","question":"...","options":["A","B","C","D"],"correctAnswer":"A","explanation":"..."}]}' },
        { role: 'user', content: `Day ${currentDay} Final Exam covering:\n${topicsSummary}` },
      ],
      max_tokens: 3000,
      temperature: 0.2,
    });

    let content = response.choices[0]?.message?.content || '{}';
    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    let parsed;
    try { parsed = JSON.parse(content); }
    catch (e) { const m = content.match(/\{[\s\S]*\}/); parsed = m ? JSON.parse(m[0]) : { questions: [] }; }

    const questions = (parsed.questions || []).map((q, i) => ({ id: q.id || `dq${i + 1}`, question: q.question, options: q.options, correctAnswer: q.correctAnswer, explanation: q.explanation || '' }));

    res.json({
      day: currentDay,
      questions: questions.map(q => ({ id: q.id, question: q.question, options: q.options, type: 'mcq' })),
      _examKey: Buffer.from(JSON.stringify(questions)).toString('base64'),
      totalMarks: 60, cutMark: 70, timeLimit: 1800,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// POST /api/prelim/submit-day-final
exports.submitDayFinal = async (req, res) => {
  try {
    const user = req.user;
    const { answers, examKey } = req.body;
    const currentDay = user.prelimProgress.currentDay;
    if (!examKey) return res.status(400).json({ message: 'examKey missing.' });

    let questions;
    try { questions = JSON.parse(Buffer.from(examKey, 'base64').toString('utf8')); }
    catch (e) { return res.status(400).json({ message: 'Invalid exam session.' }); }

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

    await ExamResult.create({ user: user._id, courseType: 'prelim', day: currentDay, subject: 'day_final', examType: 'day_final', totalQuestions: questions.length, correctAnswers: correct, score, passed, cutMark: 70, answers: resultAnswers });

    if (passed) {
      if (!user.prelimProgress.completedDays.includes(currentDay)) user.prelimProgress.completedDays.push(currentDay);
      user.prelimProgress.currentDay = currentDay + 1;
      user.prelimProgress.subjectsCompletedToday = [];
      user.prelimProgress.dayFinalTestPassed = false;
      const today = new Date().toDateString();
      if (!user.prelimProgress.lastActivityDate || new Date(user.prelimProgress.lastActivityDate).toDateString() !== today) user.prelimProgress.streak += 1;
      user.prelimProgress.lastActivityDate = new Date();
      if (currentDay === 60) user.prelimProgress.badge = 'Prili Complete 🏅';
      await user.save();
    }

    res.json({ passed, score, cutMark: 70, correct, total: questions.length, answers: resultAnswers, nextDay: passed ? currentDay + 1 : currentDay });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
