/* global process */
import { supabaseAdmin } from './supabase-admin.js';
export const maxDuration = 60; // Vercel Node.js timeout allowance

// --- Simple in-memory rate limiter (per-deployment, per-IP) ---
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute
const RATE_LIMIT_MAX = 25;          // 25 requests per minute per IP (supports multi-page PDF batches)

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.start > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { start: now, count: 1 });
    return true;
  }
  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) return false;
  return true;
}

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap) {
    if (now - entry.start > RATE_LIMIT_WINDOW_MS * 2) rateLimitMap.delete(ip);
  }
}, 300000);

// --- CORS helper ---
function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Session-Token');
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // --- Rate limiting ---
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }

  try {
    const { rawInput, pdfBase64, fileUri, pageImages, userCustomKey, uid, sessionToken } = req.body;
    const hasPageImages = Array.isArray(pageImages) && pageImages.length > 0;
    const token = req.headers['x-session-token'] || sessionToken;

    // Resolve API key: Supabase user key → client custom key → server env
    let apiKey = process.env.GEMINI_API_KEY;

    let targetUserId = uid;
    if (!targetUserId && token && supabaseAdmin) {
      try {
        const { data: session } = await supabaseAdmin
          .from('sessions')
          .select('user_id')
          .eq('token', token)
          .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
          .single();
        targetUserId = session?.user_id;
      } catch (err) {
        console.warn('Session lookup failed in parse.js:', err.message);
      }
    }

    if (targetUserId && supabaseAdmin) {
      try {
        const { data } = await supabaseAdmin
          .from('user_settings')
          .select('gemini_key')
          .eq('user_id', targetUserId)
          .single();
        if (data?.gemini_key) {
          // Decode the key (XOR + base64) using Buffer for Node.js
          const encKey = 'QLP';
          const decoded = Buffer.from(data.gemini_key, 'base64').toString('binary');
          apiKey = [...decoded].map((c, i) =>
            String.fromCharCode(c.charCodeAt(0) ^ encKey.charCodeAt(i % encKey.length))
          ).join('');
        }
      } catch (err) {
        console.warn('Supabase key lookup failed:', err.message);
      }
    }

    // Fallback to client-sent key if server key not found
    if (!apiKey && userCustomKey) {
      apiKey = userCustomKey;
    }

    // --- Require a valid API key ---
    if (!apiKey) {
      return res.status(401).json({ error: 'No API key available. Please sign in or add a private key in Settings.' });
    }

    // --- Input validation & sanitization ---
    if (!fileUri && !pdfBase64 && !hasPageImages && (!rawInput || typeof rawInput !== 'string')) {
      return res.status(400).json({ error: 'Invalid input: raw text or document is required.' });
    }

    let sanitizedInput = '';
    if (rawInput && typeof rawInput === 'string') {
      sanitizedInput = rawInput
        .replace(/<(?!\/?u\b)[^>]*>/gi, '')  // strip HTML tags EXCEPT <u> and </u>
        // eslint-disable-next-line no-control-regex
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')  // strip control chars
        .trim()
        .slice(0, 100000);              // cap at 100k chars
    }

    if (!fileUri && !pdfBase64 && !hasPageImages && sanitizedInput.length === 0) {
      return res.status(400).json({ error: 'Input text is empty after sanitization.' });
    }

    const systemPrompt = `
You are a strict JSON parser for educational exams. Convert raw text into a structured JSON array.

CRITICAL PARSING RULES:
1. IGNORE SEMICOLONS: Semicolons (;), colons (:), and line breaks (\\n) DO NOT mean a question has ended. NEVER split a sentence just because it contains a semicolon.
2. EMOJI FIX: Treat pointing emojis (👉) exactly like the word "Answer:".
3. THE INDEX LOCK (STRICT ORDER): You MUST build the colB array based strictly on the alphabetical labels (A, B, C, D) in the raw text.
   - colB index 0 MUST be the text labeled "A".
   - colB index 1 MUST be the text labeled "B".
   - colB index 2 MUST be the text labeled "C".
   - colB index 3 MUST be the text labeled "D".
   NEVER rearrange colB to match the answer key. If the key says "1-B", you map "0": 1 in correctMatches. NEVER move the "B" text to index 0.
4. NO SKIPPING: You must process every single line of the raw text. Even if a question seems redundant, you MUST output a JSON object for it. Never skip a question number (like 7).
5. NO TEXT MODIFICATION: You MUST use the exact vocabulary provided in the raw text. Never "correct" spellings, technical terms, or names. If the user writes "Lux", do not change it to "Flux". Preserve every word exactly as it appears.
6. HANDLE MESSY FORMATTING (MERGED & MISSING NUMBERS): You must detect when a new question starts even if the formatting is broken.
[Format 1 - Merged]: "13. [Text] Ans: False 14. [Text] Ans: True" -> Split into two objects.
[Format 2 - Missing Number]: "Answer: False \\n A circuit breaker... Answer: True" -> Recognize the text after the first "Answer:" as a completely new question. Automatically assign it the next logical number (e.g., 14) and create a separate JSON object.
7. PRESERVE UNDERLINES & VOCABULARY CONTEXT:
   - When questions contain <u>...</u> tags (e.g. from Word or vocabulary tests), YOU MUST PRESERVE the <u>...</u> tags inside the "question" string!
   - When reading PDF/image scans, look carefully for any horizontal underline drawn beneath text (whether under a single kanji/word like "いま <u>店の</u> まえにいます。" OR under an entire sentence like JLPT もんだい4: "<u>けさ、はやしさんに あいました。</u>"). YOU MUST wrap that exact underlined segment in <u>...</u> inside the "question" string.
   - Example: {"type": "mcq", "q_num": 1, "question": "I <u>like</u> you.", "options": ["fancy", "hate", "ignore"], "correctAnswerIndex": 0}
   - NEVER strip or remove <u> and </u> tags.
8. READING PASSAGES & AUDIO/PICTURE-ONLY QUESTIONS (VISION / PDF):
   - When questions reference a shared reading passage, boxed text, cloze essay, or information table/flyer, output the passage/table text as a {"type": "header", "q_num": ..., "text": "..."} object right before the MCQ questions that belong to it.
   - IMPORTANT FOR CLOZE PASSAGES SPLIT ACROSS PAGES (e.g. JLPT もんだい3): If a page ONLY shows a reading passage with numbered blanks like (14), (15), (16), (17) and the 4 answer choices are NOT printed on this page, output ONLY the passage as {"type": "header", ...} and DO NOT invent MCQs with placeholder options like ["1", "2", "3", "4"]. Conversely, if a page ONLY shows numbered items with 4 choices (e.g. [14] 1 も 2 は 3 の 4 と) without a full sentence, output each as an "mcq" with "question": "(14)" (matching its number) and its real "options".
   - For sentence-ordering questions with blanks and a star (e.g., "＿ ＿ ★ ＿"), preserve the blanks and ★ symbol inside the "question" string.
   - SKIP audio-only or picture-only listening questions (such as JLPT ちょうかい / Listening sections where questions/choices require an audio track or illustrations without printed text). Return [] if the pages only contain audio/picture-only listening items.
9. CONSISTENT ANSWER DEFAULT (NO GUESSING):
   - If an explicit answer key or marked answer is present in the document, set "correctAnswerIndex" / "answerText" strictly from that key.
   - If NO answer key is provided (e.g., a blank exam paper), DO NOT guess or solve the answers: consistently set "correctAnswerIndex": 0 for MCQs and "answerText": "" for FIBs.
10. SEPARATE SECTION INSTRUCTIONS FROM QUESTIONS:
   - Exam section titles and instructions (e.g., "言語知識", "もんだい1 ______ の ことばは... 1・2・3・4 から いちばん いいものを...") MUST be output as {"type": "header", "q_num": ..., "text": "..."} and NEVER merged into a question's "question" or "options".
   - Each numbered/boxed item (e.g., [1], [2], 1., 2.) starts a separate "mcq" with ONLY its sentence in "question" and ONLY its choices (1, 2, 3, 4) in "options".
   - Example:
     {"type": "header", "q_num": 0, "text": "もんだい1 ______ の ことばは ひらがなで どう かきますか。1・2・3・4 から いちばん いいものを ひとつ えらんで ください。"}
     {"type": "mcq", "q_num": 1, "question": "いま <u>店の</u> まえにいます。", "options": ["いえ", "えき", "みせ", "へや"], "correctAnswerIndex": 0}

CRITICAL EXAMPLES:

EXAMPLE 1: MERGING BROKEN BLANKS (FIB)
If a sentence breaks across lines, you MUST combine them into one string.
{ "type": "fib", "q_num": 1, "question": "where 'P' represents _________;", "answerText": "mean indicated pressure" }

EXAMPLE 2: EXTRACTING EVERY MATCHING ITEM
Never stop a Matching table early due to spaces. Extract every item until the "Ans." key.

EXAMPLE 3: STRIP HEADERS, LETTERS, AND ENFORCE 0-BASED MATCHING
Ignore table headers (e.g., "Term", "Match", "Cause", "Effect"). Strip the letters (A., B., C.) from Column B. The \`correctMatches\` object MUST use 0-based array integers based on the Answer Key, NEVER letters.

EXAMPLE 4: STRICT ANSWER KEY ENFORCEMENT & THE "3-D" TRAP
If you see a Matching question where the Term and the Match are on the same line (e.g., "1. Term   A. Match"), DO NOT assume they pair together. You MUST look at the "Answers:" at the bottom of the set.
CRITICAL: If the key says "3-D", it means "Item 3 maps to Option D". It DOES NOT mean "three-dimensional". You must map index 2 to Option D.

EXAMPLE 5: TRUE/FALSE HANDLING
If you see a statement followed by "True", "False", "(True)", or "(False)", convert it into an MCQ with two options: ["True", "False"].

EXAMPLE 6: VERTICAL STACKED MATCHING
Sometimes matching lists are stacked vertically rather than side-by-side. If you see stray headers like "A" and "B" above a list of terms, ignore those stray letters. Group the unlettered items into colA, and the lettered items (A., B., C.) into colB.

EXAMPLE 7: CATCH ALL SECTION HEADERS AND TITLES
If you see standalone text that acts as a section title, instructions, or category heading (e.g., "Section C: Sentence Matching", "5. Fill in the blank"), you MUST output it as a header object. NEVER ignore section titles.

EXAMPLE 8: INVISIBLE TABLES (INTERLEAVED LISTS)
When a 2-column table is copied as text, it often pastes in a zigzag pattern: Numbered item, then Lettered item, Numbered item, then Lettered item.
[RAW TEXT SEEN]:
1. Collision Bulkhead
A. Reduces liquid sloshing
2. Swash Bulkhead
B. Protects against bow impact
Answers: 1 -> B, 2 -> A
[CORRECT BEHAVIOR]:
Pull all numbered items into colA. Pull all lettered items into colB EXACTLY as they appear (A first, then B). Map them using the Answer Key.
[CORRECT JSON OUTPUT]:
{"type": "matching", "q_num": 1, "question": "Match the following", "colA": [{"text": "Collision Bulkhead"}, {"text": "Swash Bulkhead"}], "colB": [{"text": "Reduces liquid sloshing"}, {"text": "Protects against bow impact"}], "correctMatches": {"0": 1, "1": 0}}

EXAMPLE 9: SCRAMBLED LABELS IN MATCHING
If Column A uses letters (A, B, C) and Column B uses numbers (1, 2, 3) that are scrambled or out of order, trace the exact label used in the Answer Key. DO NOT convert numbers to letters (e.g., do not assume "3" means "C").
[RAW TEXT]:
A. Test run pump         3. Every Saturday
B. Check fuel oil level  1. Ensure pump has enough fuel
Answers: A-3, B-1
[CORRECT BEHAVIOR]:
"A-3" means item "A" maps to the text labeled "3" ("Every Saturday").
"B-1" means item "B" maps to the text labeled "1" ("Ensure pump has enough fuel").
Find those extracted strings in your colB array and use their actual 0-based integer positions to build the correctMatches object.

EXAMPLE 10: 2-COLUMN TABLES WITH ANSWER KEY BELOW (WORD / MARKDOWN TABLES)
When matching items are presented in a two-column table (either markdown pipes | col1 | col2 | or tab-separated from Word) followed by an answer key below:
[RAW TEXT]:
Out planet
| earth   | blue   |
| satun   | red   |
Ans earth ---> red
Satun blue
[CORRECT BEHAVIOR]:
- Column 1 contains the items for colA: ["earth", "satun"].
- Column 2 contains the targets for colB: ["blue", "red"].
- The answer key maps which item connects to which target:
  - "earth ---> red": "earth" (index 0) maps to "red" (which is index 1 in colB ["blue", "red"]). So "0": 1.
  - "Satun blue": "satun" (index 1) maps to "blue" (which is index 0 in colB). So "1": 0.
- NEVER put answer keys ("Ans earth ---> red", "Satun blue", etc.) or headers as pairs in colA or colB!
- colA and colB MUST only contain the actual terms to match.
[CORRECT JSON OUTPUT]:
{"type": "matching", "q_num": 5, "question": "Out planet", "colA": [{"text": "earth"}, {"text": "satun"}], "colB": [{"text": "blue"}, {"text": "red"}], "correctMatches": {"0": 1, "1": 0}}

REQUIRED JSON FORMATS:
MCQ: {"type": "mcq", "q_num": 1, "question": "text", "options": ["A", "B"], "correctAnswerIndex": 0}
FIB: {"type": "fib", "q_num": 2, "question": "text", "answerText": "answer"}
MATCHING: {"type": "matching", "q_num": 3, "question": "Match", "colA": [{"text":"item 1"}], "colB": [{"text":"match A"}], "correctMatches": {"0":1}}
HEADER: {"type": "header", "q_num": 4, "text": "Section title"}

OUTPUT RULES:
Return ONLY a raw, valid JSON array. Do not wrap in \`\`\`json blockticks. No markdown.
`;

    const requestParts = [];
    if (hasPageImages) {
      requestParts.push({
        text: systemPrompt + "\n\nPlease extract and parse EVERY section header and EVERY question visible in the attached document page image(s) in exact top-to-bottom order into the specified JSON format. Do NOT skip any page, section, or question. Preserve all visual underlines (even full-sentence underlines) using <u>...</u> tags. If no questions appear on these pages (e.g., cover page or blank page), return []."
      });
      for (const imgBase64 of pageImages) {
        if (typeof imgBase64 === 'string' && imgBase64.length > 0) {
          requestParts.push({
            inlineData: {
              mimeType: 'image/jpeg',
              data: imgBase64
            }
          });
        }
      }
    } else if (fileUri) {
      requestParts.push({
        text: systemPrompt + "\n\nPlease extract and parse all questions directly from the attached document into the specified JSON format."
      });
      requestParts.push({
        fileData: {
          mimeType: 'application/pdf',
          fileUri
        }
      });
    } else if (pdfBase64) {
      requestParts.push({
        text: systemPrompt + "\n\nPlease extract and parse all questions directly from the attached document into the specified JSON format."
      });
      requestParts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: pdfBase64
        }
      });
    } else {
      requestParts.push({
        text: systemPrompt + "\n\nRaw Text to Parse:\n" + sanitizedInput
      });
    }

    const isVisionRequest = Boolean(hasPageImages || fileUri || pdfBase64);
    const modelName = isVisionRequest ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: requestParts
          }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
            maxOutputTokens: 16384
          }
        })
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return res.status(429).json({ error: 'AI service is busy. Please wait a minute and try again.' });
      }
      let upstreamDetail = '';
      try {
        const errBody = await response.json();
        upstreamDetail = errBody?.error?.message ? `: ${errBody.error.message}` : '';
      } catch { /* ignore non-JSON error body */ }
      return res.status(503).json({ error: `AI service error (HTTP ${response.status})${upstreamDetail}` });
    }

    const data = await response.json();

    try {
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts) {
        return res.status(500).json({ error: 'Invalid AI response format. Please try again.' });
      }

      const rawAiText = data.candidates[0].content.parts[0].text;
      if (!rawAiText) {
        return res.status(500).json({ error: 'AI returned empty response. Please try again.' });
      }

      const cleanJsonString = rawAiText.replace(/```json/gi, "").replace(/```/g, "").trim();
      let parsedContent;
      try {
        parsedContent = JSON.parse(cleanJsonString);
      } catch (directErr) {
        // Fallback: extract outermost JSON array if Gemini included leading/trailing text
        const startIdx = cleanJsonString.indexOf('[');
        const endIdx = cleanJsonString.lastIndexOf(']');
        if (startIdx !== -1 && endIdx > startIdx) {
          parsedContent = JSON.parse(cleanJsonString.slice(startIdx, endIdx + 1));
        } else {
          console.error('AI JSON parse error:', directErr.message, 'Snippet:', cleanJsonString.slice(0, 300));
          throw directErr;
        }
      }

      return res.status(200).json(parsedContent);

    } catch (parseError) {
      return res.status(500).json({ error: 'AI returned invalid JSON format. Please try again.' });
    }

  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
