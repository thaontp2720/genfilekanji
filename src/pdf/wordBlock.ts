export interface VocabItem {
  word: string;
  reading: string;
  hanviet: string;
  meaning: string;
  example: string;
  exampleVi: string;
}

export interface ValidationError {
  index: number;
  message: string;
}

const HAN_REGEX = /\p{Script=Han}/u;

export function containsKanji(word: string): boolean {
  return HAN_REGEX.test(word);
}

const REQUIRED_STRING_FIELDS = ['word', 'meaning', 'example', 'exampleVi'] as const;

export function validateVocabList(input: unknown): { items: VocabItem[]; errors: ValidationError[] } {
  if (!Array.isArray(input)) {
    return { items: [], errors: [{ index: -1, message: 'JSON phải là một mảng (array) các từ vựng.' }] };
  }
  if (input.length === 0) {
    return { items: [], errors: [{ index: -1, message: 'Danh sách từ vựng đang rỗng.' }] };
  }

  const errors: ValidationError[] = [];
  const items: VocabItem[] = [];

  input.forEach((raw, index) => {
    if (typeof raw !== 'object' || raw === null) {
      errors.push({ index, message: `Phần tử thứ ${index + 1} không phải là object.` });
      return;
    }
    const obj = raw as Record<string, unknown>;

    for (const field of REQUIRED_STRING_FIELDS) {
      if (typeof obj[field] !== 'string' || (obj[field] as string).trim() === '') {
        errors.push({ index, message: `Phần tử thứ ${index + 1} thiếu hoặc sai kiểu trường bắt buộc "${field}".` });
      }
    }
    if (obj.reading !== undefined && typeof obj.reading !== 'string') {
      errors.push({ index, message: `Phần tử thứ ${index + 1}: trường "reading" phải là string.` });
    }
    if (obj.hanviet !== undefined && typeof obj.hanviet !== 'string') {
      errors.push({ index, message: `Phần tử thứ ${index + 1}: trường "hanviet" phải là string.` });
    }

    items.push({
      word: typeof obj.word === 'string' ? obj.word : '',
      reading: typeof obj.reading === 'string' ? obj.reading : '',
      hanviet: typeof obj.hanviet === 'string' ? obj.hanviet : '',
      meaning: typeof obj.meaning === 'string' ? obj.meaning : '',
      example: typeof obj.example === 'string' ? obj.example : '',
      exampleVi: typeof obj.exampleVi === 'string' ? obj.exampleVi : '',
    });
  });

  return { items, errors };
}

export interface TraceCell {
  char: string;
  opacity: number;
}

// Vài ô đầu fade dần độ mờ, các ô còn lại trong hàng để trắng hoàn toàn (xem CLAUDE.md muc 5)
const TRACE_OPACITIES = [0.3, 0.2, 0.1];

export function buildTraceCells(word: string, cellCount: number): TraceCell[] {
  const chars = Array.from(word);
  if (chars.length === 0) return [];
  const cells: TraceCell[] = [];
  for (let i = 0; i < cellCount; i++) {
    cells.push({
      char: chars[i % chars.length],
      opacity: i < TRACE_OPACITIES.length ? TRACE_OPACITIES[i] : 0,
    });
  }
  return cells;
}

// Kanji can nhieu net hon nen o to hon; hiragana/tu ngan dung o nho hon (xem CLAUDE.md muc 3.3)
export const KANJI_CELL_SIZE_MM = 30;
export const KANA_CELL_SIZE_MM = 18;

export function cellSizeForWord(word: string): number {
  return containsKanji(word) ? KANJI_CELL_SIZE_MM : KANA_CELL_SIZE_MM;
}

export function cellCountForWidth(availableWidthMm: number, cellSizeMm: number): number {
  return Math.max(1, Math.floor(availableWidthMm / cellSizeMm));
}
