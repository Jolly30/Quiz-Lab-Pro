import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

// Configure pdfjs worker for Vite
if (typeof window !== 'undefined' && 'Worker' in window) {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  } catch (err) {
    console.warn('PDF.js worker initialization notice:', err);
  }
}

/**
 * Clean and standardize HTML extracted from Word docs into plain text
 * keeping only <u>...</u> tags for underlined words and blanks.
 */
function cleanMammothHtml(html) {
  if (!html) return '';
  
  // Replace paragraph endings and breaks with newlines
  let text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/td>/gi, '\t')
    .replace(/<\/th>/gi, '\t')
    .replace(/<\/tr>/gi, '\n');

  // Strip all HTML tags EXCEPT <u> and </u>
  text = text.replace(/<(?!\/?u\b)[^>]+>/gi, '');

  // Decode standard HTML entities
  text = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // Normalize excessive empty lines
  return text.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Extract text from a Word document (.docx)
 * Preserves underlines as <u>...</u> tags!
 */
export async function extractDocxText(file) {
  const arrayBuffer = await file.arrayBuffer();
  
  // Custom style map mapping Word underline runs to <u>
  const options = {
    styleMap: [
      "u => u",
      "r[style-name='Underline'] => u"
    ]
  };

  const result = await mammoth.convertToHtml({ arrayBuffer }, options);
  const text = cleanMammothHtml(result.value);
  return {
    text,
    messages: result.messages || [],
    isScanned: false
  };
}

/**
 * Helper to convert an ArrayBuffer to base64 string safely
 */
export function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  const chunkSize = 8192;
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

/**
 * Extract text from a digital or scanned PDF (.pdf)
 * If the PDF is scanned or image-based (text density < 20 chars/page),
 * base64 data is attached so AI vision OCR can read it directly.
 */
export async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdfBase64 = arrayBufferToBase64(arrayBuffer);

  let fullText = '';
  let numPages = 1;
  let isScanned = false;
  let charDensity = 0;

  try {
    // Attempt local text layer extraction via pdfjsLib
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true
    });
    const pdf = await loadingTask.promise;
    numPages = pdf.numPages;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      try {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n\n';
      } catch (pageErr) {
        console.warn(`Error reading PDF page ${pageNum}:`, pageErr);
      }
    }

    fullText = fullText.trim();
    charDensity = fullText.length / Math.max(1, numPages);
    isScanned = charDensity < 20;
  } catch (pdfErr) {
    // If PDF.js encounters a worker error or parse error, fallback to direct base64 Vision OCR!
    console.warn('PDF.js client extraction failed, falling back to direct AI Vision OCR:', pdfErr);
    isScanned = true;
    fullText = '';
  }

  return {
    text: fullText,
    pdfBase64: (isScanned || !fullText) ? pdfBase64 : null,
    numPages,
    charDensity,
    isScanned: isScanned || !fullText
  };
}

/**
 * Open a PDF file for page-by-page canvas rendering.
 */
export async function openPdfForRendering(file) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true
  });
  const pdf = await loadingTask.promise;
  return { pdf, numPages: pdf.numPages };
}

/**
 * Render a range of PDF pages (1-indexed, inclusive) to base64 JPEG strings.
 */
export async function renderPdfPageRange(pdf, startPage, endPage, { scale = 1.5, quality = 0.82, maxDimension = 1800 } = {}) {
  const images = [];
  for (let pageNum = startPage; pageNum <= endPage; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1 });
    const clampedScale = Math.min(scale, maxDimension / Math.max(baseViewport.width, baseViewport.height, 1));
    const viewport = page.getViewport({ scale: clampedScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext('2d');

    // White background for transparent PDFs before JPEG export
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    images.push(dataUrl.replace(/^data:image\/jpeg;base64,/, ''));

    canvas.width = 0;
    canvas.height = 0;
    if (typeof page.cleanup === 'function') page.cleanup();
  }
  return images;
}

/**
 * Extract text from a legacy Word document (.doc) via server-side parser
 */
export async function extractDocText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const fileBase64 = arrayBufferToBase64(arrayBuffer);

  const response = await fetch('/api/extract-doc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileBase64 })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to parse .doc file.');
  }

  return {
    text: (data.text || '').trim(),
    isScanned: false
  };
}

/**
 * Extract plain text (.txt)
 */
export async function extractPlainText(file) {
  const text = await file.text();
  return {
    text: text.trim(),
    isScanned: false
  };
}

/**
 * Unified file extractor supporting .doc, .docx, .pdf, .txt
 */
export async function parseDocumentFile(file) {
  if (!file) throw new Error('No file provided');

  const fileName = (file.name || '').toLowerCase();

  if (fileName.endsWith('.doc')) {
    return await extractDocText(file);
  }

  if (fileName.endsWith('.docx')) {
    return await extractDocxText(file);
  }

  if (fileName.endsWith('.pdf')) {
    return await extractPdfText(file);
  }

  if (fileName.endsWith('.txt')) {
    return await extractPlainText(file);
  }

  throw new Error('Unsupported file format. Please upload .doc, .docx, .pdf, or .txt');
}
