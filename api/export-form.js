/* global process */
import { getUser } from './supabase-admin.js';
export const maxDuration = 60;

// --- Simple in-memory rate limiter (per-deployment, per-user/IP) ---
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const RATE_LIMIT_MAX = 10;          // 10 exports per minute

function checkRateLimit(key) {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMIT_MAX;
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Token');
}

function formatForGoogleForm(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/<u>([\s\S]*?)<\/u>/gi, '【$1】')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const user = await getUser(req);
  if (!user || !user.user_id) {
    return res.status(401).json({ error: 'Unauthorized: valid session required' });
  }

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`${user.user_id}:${ip}`)) {
    return res.status(429).json({ error: 'Too many export requests. Please wait a minute and try again.' });
  }

  const webhookUrl = process.env.GOOGLE_FORMS_WEBHOOK_URL;
  if (!webhookUrl) {
    return res.status(503).json({
      error: 'Google Form export is not configured yet. Please add GOOGLE_FORMS_WEBHOOK_URL to your environment variables.'
    });
  }

  try {
    const { title, questions } = req.body || {};
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: 'No questions provided to export.' });
    }

    const formattedQuestions = questions.map((q) => {
      const type = (q.type || 'mcq').toLowerCase();
      if (type === 'header') {
        return {
          type: 'header',
          text: formatForGoogleForm(q.text || q.question || '')
        };
      }
      if (type === 'matching') {
        const rawColA = (q.colA || []).map((item) =>
          formatForGoogleForm(typeof item === 'string' ? item : item?.text || '')
        );
        const rawColB = (q.colB || []).map((item) =>
          formatForGoogleForm(typeof item === 'string' ? item : item?.text || '')
        );
        const colA = [];
        const rowAnswers = [];
        rawColA.forEach((aText, idx) => {
          if (!aText) return;
          const bIdx = q.correctMatches
            ? (q.correctMatches[idx] ?? q.correctMatches[String(idx)] ?? idx)
            : idx;
          const ansText = rawColB[bIdx] || rawColB[idx] || '';
          colA.push(aText);
          rowAnswers.push(ansText);
        });
        const colB = Array.from(new Set(rawColB.filter(Boolean)));
        return {
          type: 'matching',
          question: formatForGoogleForm(q.question || 'Match the following'),
          colA,
          colB,
          rowAnswers
        };
      }
      if (type === 'fib') {
        return {
          type: 'fib',
          question: formatForGoogleForm(q.question || ''),
          answerText: formatForGoogleForm(q.answerText || '')
        };
      }
      const rawFormatted = (q.options || []).map((opt) => formatForGoogleForm(String(opt || '')));
      const origCorrectIdx = Number.isInteger(q.correctAnswerIndex) ? q.correctAnswerIndex : 0;
      const options = [];
      let remappedCorrectIdx = 0;
      rawFormatted.forEach((opt, idx) => {
        if (!opt) return;
        if (idx === origCorrectIdx) {
          remappedCorrectIdx = options.length;
        }
        options.push(opt);
      });
      return {
        type: type === 'tf' ? 'tf' : 'mcq',
        question: formatForGoogleForm(q.question || ''),
        options: options.length > 0 ? options : ['Option 1'],
        correctAnswerIndex: options.length > 0 ? remappedCorrectIdx : 0
      };
    });

    const scriptRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({
        title: formatForGoogleForm(title || 'Quiz Lab Pro Export') || 'Quiz Lab Pro Export',
        questions: formattedQuestions,
        secret: process.env.GOOGLE_FORMS_WEBHOOK_SECRET || ''
      })
    });

    const rawText = await scriptRes.text();
    let data;
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(502).json({ error: 'Invalid response from Google Apps Script webhook.' });
    }

    if (!scriptRes.ok || !data.success || !data.copyUrl) {
      return res.status(500).json({ error: data.error || 'Failed to create Google Form.' });
    }

    return res.status(200).json({
      copyUrl: data.copyUrl,
      formId: data.formId,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      gradingStatus: data.gradingStatus
    });
  } catch (err) {
    console.error('Google Form export error:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
