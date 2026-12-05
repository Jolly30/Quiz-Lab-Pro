/* global process */
import { supabaseAdmin } from './supabase-admin.js';
export const maxDuration = 60;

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

  try {
    const { userCustomKey, uid, sessionToken, fileSize, mimeType, displayName } = req.body;
    const token = req.headers['x-session-token'] || sessionToken;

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
        console.warn('Session lookup failed:', err.message);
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

    if (!apiKey && userCustomKey) {
      apiKey = userCustomKey;
    }

    if (!apiKey) {
      return res.status(401).json({ error: 'No API key available.' });
    }

    // Step 1: Initiate Resumable Upload with Google AI Files API
    const initRes = await fetch(`https://generativelanguage.googleapis.com/upload/v1beta/files?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'X-Goog-Upload-Protocol': 'resumable',
        'X-Goog-Upload-Command': 'start',
        'X-Goog-Upload-Header-Content-Length': String(fileSize || 0),
        'X-Goog-Upload-Header-Content-Type': mimeType || 'application/pdf',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ file: { display_name: displayName || 'quiz_document' } })
    });

    const uploadUrl = initRes.headers.get('x-goog-upload-url');
    if (!uploadUrl) {
      const errText = await initRes.text();
      return res.status(500).json({ error: 'Failed to initiate file upload with Google AI: ' + errText });
    }

    return res.status(200).json({ uploadUrl });
  } catch (err) {
    console.error('Upload session init failed:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
