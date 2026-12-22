import { AnswerLetter, CountryCode, QuestionRow } from '../types';
import { CSV_HEADERS, SAMPLE_QUESTIONS } from '../data/questions';

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeCountry(raw: string): CountryCode | null {
  const v = raw.trim().toLowerCase();
  if (v === 'usa' || v === 'us' || v.includes('united states') || v.includes('america')) return 'USA';
  if (v === 'uk' || v.includes('england') || v.includes('britain') || v.includes('united kingdom')) return 'UK';
  if (v === 'canada' || v === 'ca') return 'Canada';
  return null;
}

function normalizeAnswer(raw: string): AnswerLetter | null {
  const v = raw.trim().toUpperCase();
  if (v === 'A' || v === 'B' || v === 'C' || v === 'D') return v;
  return null;
}

export interface SheetImportResult {
  questions: QuestionRow[];
  skipped: number;
  error?: string;
}

export function parseQuestionSheet(rawText: string): SheetImportResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { questions: [], skipped: 0, error: 'Please paste CSV/TSV rows or select a file.' };
  }

  // Support JSON array imports too
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      if (!Array.isArray(arr)) {
        return { questions: [], skipped: 0, error: 'JSON must be an array of question objects.' };
      }
      const questions: QuestionRow[] = [];
      let skipped = 0;
      arr.forEach((item, idx) => {
        const country = normalizeCountry(String(item.Country || ''));
        const correct = normalizeAnswer(String(item.Correct_Answer || ''));
        if (!country || !correct || !item.Question_Text) {
          skipped++;
          return;
        }
        questions.push({
          id: `custom-json-${Date.now()}-${idx}`,
          Country: country,
          Category: String(item.Category || 'General').trim(),
          Question_Text: String(item.Question_Text).trim(),
          Option_A: String(item.Option_A || '').trim(),
          Option_B: String(item.Option_B || '').trim(),
          Option_C: String(item.Option_C || '').trim(),
          Option_D: String(item.Option_D || '').trim(),
          Correct_Answer: correct,
          Explanation_EN: String(item.Explanation_EN || '').trim(),
          Explanation_GU: String(item.Explanation_GU || item.Explanation_EN || '').trim(),
          Explanation_HI: String(item.Explanation_HI || item.Explanation_EN || '').trim(),
          Explanation_ES: String(item.Explanation_ES || item.Explanation_EN || '').trim(),
          Explanation_AR: String(item.Explanation_AR || item.Explanation_EN || '').trim(),
          MemoryTip: String(item.MemoryTip || '').trim(),
          isCustom: true,
        });
      });
      return { questions, skipped };
    } catch {
      return { questions: [], skipped: 0, error: 'Invalid JSON syntax.' };
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return {
      questions: [],
      skipped: 0,
      error: 'Include a header row and at least one question row.',
    };
  }

  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';
  const headers = parseCsvLine(firstLine, delimiter).map((h) => h.replace(/^\uFEFF/, '').trim());

  const idxOf = (name: string) =>
    headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

  const iCountry = idxOf('Country');
  const iCategory = idxOf('Category');
  const iQ = idxOf('Question_Text');
  const iA = idxOf('Option_A');
  const iB = idxOf('Option_B');
  const iC = idxOf('Option_C');
  const iD = idxOf('Option_D');
  const iCorrect = idxOf('Correct_Answer');

  if (iCountry === -1 || iQ === -1 || iCorrect === -1 || iA === -1 || iB === -1) {
    return {
      questions: [],
      skipped: 0,
      error: 'Missing required headers. Expected Country, Category, Question_Text, Option_A..D, Correct_Answer.',
    };
  }

  const get = (cols: string[], name: string) => {
    const i = idxOf(name);
    return i >= 0 && cols[i] ? cols[i].trim() : '';
  };

  const questions: QuestionRow[] = [];
  let skipped = 0;

  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r], delimiter);
    const country = normalizeCountry(cols[iCountry] || '');
    const correct = normalizeAnswer(cols[iCorrect] || '');
    const qText = (cols[iQ] || '').trim();
    if (!country || !correct || !qText) {
      skipped++;
      continue;
    }
    const en = get(cols, 'Explanation_EN');
    questions.push({
      id: `custom-csv-${Date.now()}-${r}`,
      Country: country,
      Category: iCategory >= 0 && cols[iCategory] ? cols[iCategory].trim() : 'General',
      Question_Text: qText,
      Option_A: cols[iA] || '',
      Option_B: cols[iB] || '',
      Option_C: iC >= 0 ? cols[iC] || '' : '',
      Option_D: iD >= 0 ? cols[iD] || '' : '',
      Correct_Answer: correct,
      Explanation_EN: en,
      Explanation_GU: get(cols, 'Explanation_GU') || en,
      Explanation_HI: get(cols, 'Explanation_HI') || en,
      Explanation_ES: get(cols, 'Explanation_ES') || en,
      Explanation_AR: get(cols, 'Explanation_AR') || en,
      MemoryTip: get(cols, 'MemoryTip'),
      isCustom: true,
    });
  }

  return { questions, skipped };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateSampleCsv(): string {
  const headerLine = CSV_HEADERS.join(',');
  const rows = SAMPLE_QUESTIONS.slice(0, 3).map((q) =>
    [
      q.Country,
      q.Category,
      q.Question_Text,
      q.Option_A,
      q.Option_B,
      q.Option_C,
      q.Option_D,
      q.Correct_Answer,
      q.Explanation_EN,
      q.Explanation_GU,
      q.Explanation_HI,
      q.Explanation_ES,
      q.Explanation_AR,
      q.MemoryTip,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headerLine, ...rows].join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
