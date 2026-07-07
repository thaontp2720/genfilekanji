interface FontSpec {
  family: string;
  weight: 400 | 700;
  file: string;
}

const FONT_SPECS: FontSpec[] = [
  { family: 'Noto Sans JP', weight: 400, file: 'NotoSansJP-Regular.ttf' },
  { family: 'Noto Sans JP', weight: 700, file: 'NotoSansJP-Bold.ttf' },
  { family: 'Noto Sans', weight: 400, file: 'NotoSans-Regular.ttf' },
  { family: 'Noto Sans', weight: 700, file: 'NotoSans-Bold.ttf' },
];

// Fonts duoc Express serve qua HTTP (khong nhung base64 vao <style>):
// nhung inline vai MB base64 lam Chromium's print-to-PDF pipeline
// bi loi ngam, cat cut noi dung sau vai phan tu dau tien.
export function buildFontFaceCss(baseUrl: string): string {
  return FONT_SPECS.map(
    (spec) => `
@font-face {
  font-family: '${spec.family}';
  font-style: normal;
  font-weight: ${spec.weight};
  src: url('${baseUrl}/fonts/${spec.file}') format('truetype');
}`
  ).join('\n');
}
