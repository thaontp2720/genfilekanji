import express from 'express';
import path from 'path';
import { validateVocabList } from './pdf/wordBlock';
import { buildHtml } from './pdf/template';
import { renderHtmlToPdf } from './pdf/renderPdf';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Puppeteer tai font qua HTTP tu chinh server nay (xem src/pdf/fonts.ts de biet ly do
// khong nhung base64 truc tiep vao HTML).
app.use('/fonts', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});
app.use('/fonts', express.static(path.join(__dirname, 'fonts')));

app.post('/api/export', async (req, res) => {
  const { items, errors } = validateVocabList(req.body);

  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  try {
    const html = buildHtml(items, `http://127.0.0.1:${PORT}`);
    const pdf = await renderHtmlToPdf(html);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="luyenviet.pdf"');
    res.send(pdf);
  } catch (err) {
    console.error('Export PDF failed:', err);
    res.status(500).json({ errors: [{ index: -1, message: 'Xuất PDF thất bại, vui lòng thử lại.' }] });
  }
});

app.listen(PORT, () => {
  console.log(`genfilekanji server dang chay tai http://localhost:${PORT}`);
});
