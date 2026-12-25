import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import zlib from 'zlib';
import { claudeClient } from './claudeClient.js';
import { AppError } from '../../utils/ownershipCheck.js';
import { logger } from '../../utils/logger.js';

export interface StructuredResume {
  contactInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    links?: string[];
  };
  summary?: string;
  experience: Array<{
    company: string;
    role: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    current?: boolean;
    bullets: string[];
    skills?: string[];
  }>;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    graduationDate?: string;
    gpa?: string;
  }>;
  skills: string[];
  projects: Array<{
    title: string;
    description: string;
    technologies: string[];
    link?: string;
  }>;
  score: {
    overall: number;
    impact: number;
    brevity: number;
    atsParseability: number;
    actionableFeedback: string[];
  };
}

/**
 * Decodes standard ASCII85 streams (common in ReportLab, Illustrator, and print PDFs)
 */
function decodeAscii85(str: string): Buffer {
  str = str.replace(/^<~/, '').replace(/~>.*$/, '').replace(/\s+/g, '');
  const out: number[] = [];
  for (let i = 0; i < str.length;) {
    if (str[i] === 'z') {
      out.push(0, 0, 0, 0);
      i++;
      continue;
    }
    let count = 0;
    let val = 0;
    for (let j = 0; j < 5; j++) {
      if (i + j < str.length) {
        val = val * 85 + (str.charCodeAt(i + j) - 33);
        count++;
      } else {
        val = val * 85 + 84;
      }
    }
    for (let k = 0; k < count - 1; k++) {
      out.push((val >> (24 - k * 8)) & 0xff);
    }
    i += 5;
  }
  return Buffer.from(new Uint8Array(out)) as unknown as Buffer;
}

/**
 * Decodes PDF string literal escapes, including octal sequences like \177 (bullet) and \226 (en-dash).
 */
function decodePdfString(raw: string): string {
  const octalMap: Record<number, string> = {
    0o177: '•',
    0o205: '…',
    0o221: "'",
    0o222: "'",
    0o223: '"',
    0o224: '"',
    0o225: '•',
    0o226: '–',
    0o227: '—',
  };

  return raw
    .replace(/\\([0-7]{1,3})/g, (_, oct: string) => {
      const code = parseInt(oct, 8);
      if (octalMap[code]) return octalMap[code];
      if (code >= 32 && code <= 126) return String.fromCharCode(code);
      if (code >= 160 && code <= 255) return String.fromCharCode(code);
      return ' ';
    })
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\([()\\])/g, '$1');
}

/**
 * Extracts plain text with line breaks from decoded PostScript/PDF stream operators (Tj, TJ, Td, TD, T*, Tm, ET)
 */
function extractTextFromStream(content: string): string {
  const lines: string[] = [];
  let currentLine = '';

  const flushLine = () => {
    const trimmed = currentLine.replace(/[ \t]+/g, ' ').trim();
    if (trimmed) lines.push(trimmed);
    currentLine = '';
  };

  // Match text-showing operators and line/positioning operators in stream order
  const tokenRegex =
    /\(((?:[^()\\]|\\.)*)\)\s*Tj|\[((?:[^\[\]]|\((?:[^()\\]|\\.)*\))*)\]\s*TJ|(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+T[dD]|T\*|ET/g;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(content)) !== null) {
    if (match[1] !== undefined) {
      const decoded = decodePdfString(match[1]);
      if (decoded) currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + decoded;
    } else if (match[2] !== undefined) {
      const inner = match[2];
      const partRegex = /\(((?:[^()\\]|\\.)*)\)|(-?\d+(?:\.\d+)?)/g;
      let pMatch: RegExpExecArray | null;
      let tjText = '';
      while ((pMatch = partRegex.exec(inner)) !== null) {
        if (pMatch[1] !== undefined) {
          tjText += decodePdfString(pMatch[1]);
        } else if (pMatch[2] !== undefined && parseFloat(pMatch[2]) < -120) {
          if (tjText && !tjText.endsWith(' ')) tjText += ' ';
        }
      }
      if (tjText.trim()) {
        currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + tjText.trim();
      }
    } else if (match[4] !== undefined) {
      // Td / TD: non-zero vertical offset starts a new line
      if (Math.abs(parseFloat(match[4])) > 0.5) {
        flushLine();
      }
    } else {
      // T* or ET
      flushLine();
    }
  }
  flushLine();

  return lines.join('\n');
}

/**
 * Resilient fallback PDF stream parser for PDFs with non-standard cross-reference tables
 * or composite filters (e.g. ASCII85Decode + FlateDecode) that fail in legacy pdf-parse.
 */
function fallbackExtractPdf(buffer: Buffer): string {
  const content = buffer.toString('latin1');
  let extracted = '';
  const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)endstream/g;
  let sMatch: RegExpExecArray | null;

  while ((sMatch = streamRegex.exec(content)) !== null) {
    const dict = sMatch[1] || '';
    const rawStream = (sMatch[2] || '').trim();
    try {
      let streamBuf: Buffer = Buffer.from(rawStream, 'latin1');
      if (dict.includes('ASCII85Decode')) {
        streamBuf = decodeAscii85(rawStream);
      }
      if (dict.includes('FlateDecode')) {
        try {
          streamBuf = zlib.inflateSync(streamBuf);
        } catch {
          streamBuf = zlib.inflateRawSync(streamBuf);
        }
      }
      const streamText = extractTextFromStream(streamBuf.toString('latin1'));
      if (streamText) extracted += streamText + '\n';
    } catch {
      // Ignore binary image streams
    }
  }

  // Also extract uncompressed literal text if stream blocks yielded insufficient content
  if (extracted.trim().length < 40) {
    const literalText = extractTextFromStream(content);
    if (literalText.length > extracted.length) {
      extracted = literalText;
    }
  }

  return extracted.trim();
}

export class ResumeParserService {
  async extractRawText(buffer: Buffer, mimeType: string): Promise<string> {
    try {
      if (mimeType === 'application/pdf') {
        // 1. Primary parser attempt via pdf-parse
        try {
          const parsedPdf = await pdfParse(buffer);
          if (parsedPdf.text && parsedPdf.text.trim().length > 30) {
            return parsedPdf.text;
          }
        } catch (pdfErr) {
          logger.warn('pdf-parse encountered parser syntax error, using resilient stream extractor fallback:', {
            error: pdfErr instanceof Error ? pdfErr.message : String(pdfErr),
          });
        }

        // 2. Fallback resilient stream extractor for ReportLab, Canva, & modern PDF.js streams
        const fallbackText = fallbackExtractPdf(buffer);
        if (fallbackText && fallbackText.trim().length > 30) {
          logger.info('Successfully extracted resume text using resilient PDF stream extractor', {
            characterCount: fallbackText.length,
          });
          return fallbackText;
        }

        throw new Error('Unable to parse readable text stream from PDF');
      }

      if (
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/msword'
      ) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value || '';
      }

      return buffer.toString('utf8');
    } catch (error) {
      logger.error('Failed to extract raw text from resume document', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new AppError(
        'Failed to read resume document. Please check the file format.',
        422,
        'RESUME_PARSE_FAILED'
      );
    }
  }

  async parseAndStructure(
    rawText: string,
    userId?: string
  ): Promise<{ data: StructuredResume; tokensUsed: number; modelVersion: string }> {
    if (!rawText || rawText.trim().length < 50) {
      throw new AppError(
        'Resume contains insufficient text for analysis',
        422,
        'RESUME_PARSE_FAILED'
      );
    }

    const systemPrompt = `You are JobWise's expert AI Career Agent and Resume Analyst.
Your task is to parse unstructured resume text into a clean, complete, structured JSON schema, and evaluate the resume on ATS parseability, quantifiable impact, and brevity.
Generate constructive, actionable feedback points tailored to the candidate.`;

    const prompt = `Parse resume text and return structured JSON.
Resume text:
"""
${rawText}
"""

Required JSON Schema:
{
  "contactInfo": { "name": string, "email": string, "phone": string, "location": string, "links": string[] },
  "summary": string,
  "experience": [
    { "company": string, "role": string, "location": string, "startDate": string, "endDate": string, "current": boolean, "bullets": string[], "skills": string[] }
  ],
  "education": [
    { "institution": string, "degree": string, "fieldOfStudy": string, "graduationDate": string, "gpa": string }
  ],
  "skills": string[],
  "projects": [
    { "title": string, "description": string, "technologies": string[], "link": string }
  ],
  "score": {
    "overall": number (0-100),
    "impact": number (0-100),
    "brevity": number (0-100),
    "atsParseability": number (0-100),
    "actionableFeedback": string[]
  }
}`;

    return await claudeClient.generateStructuredResponse<StructuredResume>(prompt, systemPrompt, userId);
  }
}

export const resumeParserService = new ResumeParserService();
