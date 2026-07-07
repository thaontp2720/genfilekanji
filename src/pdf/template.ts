import fs from 'fs';
import path from 'path';
import {
  VocabItem,
  containsKanji,
  buildTraceCells,
  cellSizeForWord,
  cellCountForWidth,
  KANJI_CELL_SIZE_MM,
  KANA_CELL_SIZE_MM,
} from './wordBlock';
import { buildFontFaceCss } from './fonts';

export const PAGE_WIDTH_MM = 210;
export const PAGE_MARGIN_MM = 12;
export const CONTENT_WIDTH_MM = PAGE_WIDTH_MM - PAGE_MARGIN_MM * 2;

const templateCssPath = path.join(__dirname, 'template.css');

// Duong vien dashed cua o + dau thap chia 4 duoc ve bang SVG nen (xem ghi chu trong
// template.css). viewBox dat theo dung kich thuoc mm de stroke-width la gia tri mm
// tuyet doi, khong bi ty le lai theo background-size:100% 100%.
function buildGridCellSvg(sizeMm: number): string {
  return (
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${sizeMm} ${sizeMm}'>` +
    `<rect x='0.1' y='0.1' width='${sizeMm - 0.2}' height='${sizeMm - 0.2}' fill='none' stroke='%23999999' stroke-width='0.15' stroke-dasharray='1.5 1'/>` +
    `<line x1='${sizeMm / 2}' y1='0' x2='${sizeMm / 2}' y2='${sizeMm}' stroke='%23cccccc' stroke-width='0.12' stroke-dasharray='1.5 1'/>` +
    `<line x1='0' y1='${sizeMm / 2}' x2='${sizeMm}' y2='${sizeMm / 2}' stroke='%23cccccc' stroke-width='0.12' stroke-dasharray='1.5 1'/>` +
    '</svg>'
  );
}

const GRID_CELL_BG_CSS = `
:root {
  --grid-cell-bg-kanji: url("data:image/svg+xml,${buildGridCellSvg(KANJI_CELL_SIZE_MM)}");
  --grid-cell-bg-kana: url("data:image/svg+xml,${buildGridCellSvg(KANA_CELL_SIZE_MM)}");
}`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderHeaderLeft(item: VocabItem): string {
  const word = escapeHtml(item.word);

  if (containsKanji(item.word)) {
    const reading = item.reading.trim() ? `（${escapeHtml(item.reading)}）` : '';
    const hanviet = escapeHtml(item.hanviet.trim().toUpperCase());
    const meaning = escapeHtml(item.meaning);
    const subLine = hanviet ? `${hanviet} - ${meaning}` : meaning;
    return `
      <div class="word-main">${word}${reading}</div>
      <div class="word-sub">${subLine}</div>
    `;
  }

  return `
    <div class="word-main">${word}</div>
    <div class="word-sub word-sub--kana">${escapeHtml(item.meaning)}</div>
  `;
}

function renderHeaderRight(item: VocabItem): string {
  return `
    <div class="example-jp">${escapeHtml(item.example)}</div>
    <div class="example-vi">${escapeHtml(item.exampleVi)}</div>
  `;
}

function renderGridRow(item: VocabItem): string {
  const cellSizeMm = cellSizeForWord(item.word);
  const cellCount = cellCountForWidth(CONTENT_WIDTH_MM, cellSizeMm);
  const cells = buildTraceCells(item.word, cellCount);
  const fontSizeMm = (cellSizeMm * 0.6).toFixed(2);
  const sizeClass = containsKanji(item.word) ? 'grid-cell--kanji' : 'grid-cell--kana';

  const cellsHtml = cells
    .map(
      (cell) => `
      <div class="grid-cell ${sizeClass}" style="width:${cellSizeMm}mm;height:${cellSizeMm}mm;">
        <span class="grid-cell__char" style="opacity:${cell.opacity};font-size:${fontSizeMm}mm;">${escapeHtml(
          cell.char
        )}</span>
      </div>`
    )
    .join('');

  return `<div class="grid-row">${cellsHtml}</div>`;
}

function renderBlock(item: VocabItem): string {
  return `
    <section class="vocab-block">
      <div class="block-header">
        <div class="block-header__left">${renderHeaderLeft(item)}</div>
        <div class="block-header__right">${renderHeaderRight(item)}</div>
      </div>
      ${renderGridRow(item)}
    </section>
  `;
}

export function buildHtml(items: VocabItem[], fontBaseUrl: string): string {
  const templateCss = fs.readFileSync(templateCssPath, 'utf8');
  const fontFaceCss = buildFontFaceCss(fontBaseUrl);
  const blocksHtml = items.map(renderBlock).join('\n');

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<style>
${fontFaceCss}
${templateCss}
${GRID_CELL_BG_CSS}
</style>
</head>
<body>
  <main class="page">
    ${blocksHtml}
  </main>
</body>
</html>`;
}
