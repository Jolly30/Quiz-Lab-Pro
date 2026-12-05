/* global process, Buffer */
import WordExtractor from 'word-extractor';

export const maxDuration = 30;

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function stripHtmlTags(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<\/(p|div|li|tr|h[1-6]|br)\s*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(td|th)\s*>/gi, ' | ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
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

  try {
    const { fileBase64 } = req.body || {};
    if (!fileBase64 || typeof fileBase64 !== 'string') {
      return res.status(400).json({ error: 'Missing fileBase64 payload.' });
    }

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ error: 'Uploaded file is empty.' });
    }

    // Some ".doc" files exported from web tools are actually HTML or plain text
    const head = buffer.subarray(0, 256).toString('utf8').trimStart();
    if (/^<!doctype\s+html/i.test(head) || /^<html[\s>]/i.test(head)) {
      const text = stripHtmlTags(buffer.toString('utf8'));
      return res.status(200).json({ text });
    }

    const extractor = new WordExtractor();
    const doc = await extractor.extract(buffer);

    const parts = [
      doc.getBody?.() || '',
      doc.getTextboxes?.({ includeHeadersAndFooters: false }) || '',
      doc.getFootnotes?.() || '',
      doc.getEndnotes?.() || ''
    ]
      .map(s => (typeof s === 'string' ? s.trim() : ''))
      .filter(Boolean);

    const text = parts.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();

    if (!text) {
      return res.status(422).json({ error: 'Could not extract any text from this .doc file.' });
    }

    return res.status(200).json({ text });
  } catch (err) {
    console.error('Error extracting .doc file:', err);
    return res.status(400).json({
      error: 'Failed to parse .doc file. Please make sure it is a valid, unencrypted Word document.'
    });
  }
}
