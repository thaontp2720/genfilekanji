import puppeteer from 'puppeteer';
import { PAGE_MARGIN_MM } from './template';

export async function renderHtmlToPdf(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: `${PAGE_MARGIN_MM}mm`,
        bottom: `${PAGE_MARGIN_MM}mm`,
        left: `${PAGE_MARGIN_MM}mm`,
        right: `${PAGE_MARGIN_MM}mm`,
      },
      displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `
        <div style="width:100%; font-size:8px; color:#666; text-align:right; padding-right:12mm;">
          <span class="pageNumber"></span>/<span class="totalPages"></span>
        </div>
      `,
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
