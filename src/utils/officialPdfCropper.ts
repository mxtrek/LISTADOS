import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { AcousticSolution, FireSolution } from '../types/assembly';
import { PDF_PATHS } from '../data/catalogOptions';

if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    typeof window !== 'undefined'
      ? new URL(
          pdfWorkerUrl,
          typeof document !== 'undefined' ? document.baseURI : window.location.href
        ).href
      : pdfWorkerUrl;
}

type PdfDocProxy = Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']>;

const docPromiseCache = new Map<string, Promise<PdfDocProxy>>();
const cropDataUrlCache = new Map<string, string>();

async function getPdfDocumentCached(url: string): Promise<PdfDocProxy> {
  const existing = docPromiseCache.get(url);
  if (existing) return existing;

  const task = pdfjsLib.getDocument({ url });
  const promise = task.promise.catch((err) => {
    docPromiseCache.delete(url);
    throw err;
  });
  docPromiseCache.set(url, promise);
  return promise;
}

interface TextRow {
  text: string;
  yPdf: number;
  xMinPdf: number;
  xMaxPdf: number;
  hPdf: number;
}

function buildTextRows(items: readonly unknown[]): TextRow[] {
  interface Chunk {
    str: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }
  const chunks: Chunk[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as {
      str?: string;
      transform?: number[];
      width?: number;
      height?: number;
    };
    const str = item.str ?? '';
    if (!str.trim() || !Array.isArray(item.transform) || item.transform.length < 6) continue;
    const x = Number(item.transform[4]) || 0;
    const y = Number(item.transform[5]) || 0;
    const w = Number(item.width) || str.length * 4.5;
    const h = Number(item.height) || Math.abs(Number(item.transform[3])) || 9;
    chunks.push({ str, x, y, w, h });
  }

  chunks.sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: TextRow[] = [];
  const yTol = 4.2;

  for (const c of chunks) {
    let target = rows.find((r) => Math.abs(r.yPdf - c.y) <= yTol);
    if (!target) {
      target = {
        text: c.str.trim(),
        yPdf: c.y,
        xMinPdf: c.x,
        xMaxPdf: c.x + c.w,
        hPdf: c.h,
      };
      rows.push(target);
    } else {
      target.text = `${target.text} ${c.str.trim()}`.replace(/\s+/g, ' ').trim();
      target.xMinPdf = Math.min(target.xMinPdf, c.x);
      target.xMaxPdf = Math.max(target.xMaxPdf, c.x + c.w);
      target.hPdf = Math.max(target.hPdf, c.h);
    }
  }
  return rows;
}

function trimCanvasWhiteMargins(src: HTMLCanvasElement, paddingPx = 8): string {
  const ctx = src.getContext('2d');
  if (!ctx) return src.toDataURL('image/png');
  const { width, height } = src;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (a > 20 && (r < 246 || g < 246 || b < 246)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return src.toDataURL('image/png');
  }

  const sx = Math.max(0, minX - paddingPx);
  const sy = Math.max(0, minY - paddingPx);
  const ex = Math.min(width, maxX + paddingPx + 1);
  const ey = Math.min(height, maxY + paddingPx + 1);
  const cw = Math.max(20, ex - sx);
  const ch = Math.max(20, ey - sy);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const outCtx = out.getContext('2d');
  if (!outCtx) return src.toDataURL('image/png');
  outCtx.fillStyle = '#ffffff';
  outCtx.fillRect(0, 0, cw, ch);
  outCtx.drawImage(src, sx, sy, cw, ch, 0, 0, cw, ch);
  return out.toDataURL('image/png');
}

async function renderPdfRegionToPng(
  doc: PdfDocProxy,
  pageNum: number,
  cropBoxPdf: { x0: number; x1: number; yBottom: number; yTop: number },
  renderScale = 2.0
): Promise<string> {
  const safePage = Math.max(1, Math.min(doc.numPages, pageNum));
  const page = await doc.getPage(safePage);
  const viewport = page.getViewport({ scale: renderScale });
  const pageW = viewport.width / renderScale;
  const pageH = viewport.height / renderScale;

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = Math.round(viewport.width);
  fullCanvas.height = Math.round(viewport.height);
  const ctx = fullCanvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, fullCanvas.width, fullCanvas.height);
  await page.render({ canvas: fullCanvas, canvasContext: ctx, viewport }).promise;

  const x0 = Math.max(0, Math.min(pageW - 10, cropBoxPdf.x0));
  const x1 = Math.max(x0 + 10, Math.min(pageW, cropBoxPdf.x1));
  const yBottom = Math.max(0, Math.min(pageH - 10, cropBoxPdf.yBottom));
  const yTop = Math.max(yBottom + 10, Math.min(pageH, cropBoxPdf.yTop));

  const sx = Math.max(0, Math.floor((x0 / pageW) * fullCanvas.width));
  const ex = Math.min(fullCanvas.width, Math.ceil((x1 / pageW) * fullCanvas.width));
  const sy = Math.max(0, Math.floor(((pageH - yTop) / pageH) * fullCanvas.height));
  const ey = Math.min(fullCanvas.height, Math.ceil(((pageH - yBottom) / pageH) * fullCanvas.height));

  const cw = Math.max(24, ex - sx);
  const ch = Math.max(24, ey - sy);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cw;
  cropCanvas.height = ch;
  const cCtx = cropCanvas.getContext('2d');
  if (!cCtx) throw new Error('Canvas no disponible');
  cCtx.fillStyle = '#ffffff';
  cCtx.fillRect(0, 0, cw, ch);
  cCtx.drawImage(fullCanvas, sx, sy, cw, ch, 0, 0, cw, ch);

  return trimCanvasWhiteMargins(cropCanvas, 10);
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function extractFireSolutionCrop(sol: FireSolution): Promise<string> {
  const cacheKey = `fire:${sol.code}:${sol.pdfPage}`;
  const cached = cropDataUrlCache.get(cacheKey);
  if (cached) return cached;

  const doc = await getPdfDocumentCached(PDF_PATHS.fire);
  const safePage = Math.max(1, Math.min(doc.numPages, sol.pdfPage));
  const page = await doc.getPage(safePage);
  const vp1 = page.getViewport({ scale: 1 });
  const textContent = await page.getTextContent();
  const rows = buildTextRows(textContent.items);

  const baseCode = sol.code.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const exactRegex = new RegExp(`(?:^|\\s)${escapeRegExp(baseCode)}(?:\\s|$)`, 'i');

  const startRow =
    rows.find((r) => exactRegex.test(r.text) && r.xMinPdf < 160) ??
    rows.find((r) => r.text.toUpperCase().includes(baseCode.toUpperCase()));

  let yTop: number;
  let yBottom: number;

  if (startRow) {
    // Include ASIMILACIÓN header line if it sits just above ASIM.x.x.x
    const aboveAsim = rows.find(
      (r) =>
        r.yPdf >= startRow.yPdf - 2 &&
        r.yPdf <= startRow.yPdf + 24 &&
        /ASIMILACI[OÓ]N/i.test(r.text)
    );
    yTop = (aboveAsim ? Math.max(aboveAsim.yPdf, startRow.yPdf) : startRow.yPdf) + startRow.hPdf + 12;
    yTop = Math.min(vp1.height - 92, yTop);

    const nextCodePattern = /^(?:[A-Z]\.\d+\.\d+\.\d+\.\d+|ASIM\.\d+\.\d+(?:\.\d+)?|A\.1\.\d+|D\.1\.\d+|F\.1\.\d+|G\.1\.\d+)\b/i;
    const nextRow = rows.find(
      (r) =>
        r.yPdf < startRow.yPdf - 14 &&
        r.xMinPdf < 130 &&
        nextCodePattern.test(r.text)
    );

    if (nextRow) {
      const nextIsAsim = /^ASIM\./i.test(nextRow.text);
      const nextAboveAsim = nextIsAsim
        ? rows.find(
            (r) =>
              r.yPdf >= nextRow.yPdf - 2 &&
              r.yPdf <= nextRow.yPdf + 24 &&
              /ASIMILACI[OÓ]N/i.test(r.text)
          )
        : undefined;
      const boundaryY = nextAboveAsim ? Math.max(nextAboveAsim.yPdf, nextRow.yPdf) : nextRow.yPdf;
      yBottom = boundaryY + nextRow.hPdf + 10;
    } else {
      const bodyRows = rows.filter(
        (r) =>
          r.yPdf < startRow.yPdf &&
          r.yPdf > 88 &&
          !/^\d{1,3}$/.test(r.text.trim())
      );
      const minBodyY =
        bodyRows.length > 0 ? Math.min(...bodyRows.map((r) => r.yPdf)) : Math.max(92, startRow.yPdf - 230);
      yBottom = Math.max(88, minBodyY - 14);
    }

    if (yTop - yBottom < 40) {
      yBottom = Math.max(88, yTop - 220);
    }
  } else {
    yTop = vp1.height - 92;
    yBottom = 88;
  }

  const dataUrl = await renderPdfRegionToPng(
    doc,
    safePage,
    { x0: 48, x1: vp1.width - 42, yBottom, yTop },
    2.0
  );
  cropDataUrlCache.set(cacheKey, dataUrl);
  return dataUrl;
}

export async function extractAcousticSolutionCrop(sol: AcousticSolution): Promise<string> {
  const cacheKey = `acoustic:${sol.code}:${sol.pdfPage}`;
  const cached = cropDataUrlCache.get(cacheKey);
  if (cached) return cached;

  const doc = await getPdfDocumentCached(PDF_PATHS.acoustic);
  const safePage = Math.max(1, Math.min(doc.numPages, sol.pdfPage));
  const page = await doc.getPage(safePage);
  const vp1 = page.getViewport({ scale: 1 });
  const textContent = await page.getTextContent();
  const rows = buildTextRows(textContent.items);

  const codeHeaderRow =
    rows.find((r) => /C[ÓO]DIGO/i.test(r.text) && r.yPdf > vp1.height * 0.75) ??
    rows.find((r) => r.text.toUpperCase().includes(sol.code.toUpperCase()));

  const yTop = codeHeaderRow
    ? Math.min(vp1.height - 62, codeHeaderRow.yPdf + codeHeaderRow.hPdf + 18)
    : vp1.height - 78;

  const bodyRows = rows.filter((r) => r.yPdf > 40 && r.yPdf < yTop);
  const minBodyY = bodyRows.length > 0 ? Math.min(...bodyRows.map((r) => r.yPdf)) : 120;
  const yBottom = Math.max(42, minBodyY - 22);

  const dataUrl = await renderPdfRegionToPng(
    doc,
    safePage,
    { x0: 26, x1: vp1.width - 26, yBottom, yTop },
    1.85
  );
  cropDataUrlCache.set(cacheKey, dataUrl);
  return dataUrl;
}
