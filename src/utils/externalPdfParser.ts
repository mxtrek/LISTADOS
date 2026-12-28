import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {
  DitecCondensationStatus,
  ExternalReportData,
  ThermReportData,
} from '../types/assembly';

pdfjsLib.GlobalWorkerOptions.workerSrc =
  typeof window !== 'undefined'
    ? new URL(pdfWorkerUrl, typeof document !== 'undefined' ? document.baseURI : window.location.href).href
    : pdfWorkerUrl;

export function createDefaultThermData(): ThermReportData {
  return {
    enabled: false,
    fitCalculatedOnly: true,
    overlayMode: 'split_v',
    splitPct: 50,
    opacityPct: 72,
    scale: 1,
    scaleX: 1,
    scaleY: 1,
    offsetX: 0,
    offsetY: 0,
    flipX: false,
    uValue: null,
    rtValue: null,
    tempMinC: null,
    tempMaxC: null,
  };
}

export function createDefaultExternalReport(defaultTitle = ''): ExternalReportData {
  return {
    title: defaultTitle,
    projectName: '',
    authorNote: '',
    therm: createDefaultThermData(),
    ditec: {
      enabled: false,
      includeAttachment: false,
      selectedPage: 1,
      surfaceStatus: 'auto',
      interstitialStatus: 'auto',
    },
  };
}

export interface ThermParseCandidate {
  value: number;
  label: string;
  context: string;
}

export interface ThermParseResult {
  fileName: string;
  pageCount?: number;
  detectedU: number | null;
  detectedRt: number | null;
  detectedTempMin: number | null;
  detectedTempMax: number | null;
  candidates: ThermParseCandidate[];
  previewImageDataUrl?: string;
  summaryText: string;
  rawTextLength: number;
  isImageOnlyPdf?: boolean;
  errorMessage?: string;
}

export interface DitecParseResult {
  fileName: string;
  pageCount: number;
  previewImageDataUrl?: string;
  snippetImageDataUrl?: string;
  snippetCaption?: string;
  surfaceStatus: DitecCondensationStatus;
  surfaceDetail: string;
  interstitialStatus: DitecCondensationStatus;
  interstitialDetail: string;
  sdTotalText: string;
  referenceHint: string;
  extractedTextSnippet: string;
  rawTextLength: number;
  errorMessage?: string;
}

function parseLocaleFloat(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer el archivo como imagen.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Error al leer archivo.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Reconstructs readable lines preserving PDF table rows by grouping text items
 * with similar Y coordinates and sorting each row left-to-right by X.
 */
function buildLinesFromTextItems(
  items: readonly unknown[]
): string[] {
  interface PositionedChunk {
    str: string;
    x: number;
    y: number;
  }
  const chunks: PositionedChunk[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== 'object' || !('str' in raw)) continue;
    const str = String((raw as { str: unknown }).str ?? '');
    if (!str.trim()) continue;
    const transform = (raw as { transform?: unknown }).transform;
    const x =
      Array.isArray(transform) && typeof transform[4] === 'number'
        ? transform[4]
        : 0;
    const y =
      Array.isArray(transform) && typeof transform[5] === 'number'
        ? transform[5]
        : 0;
    chunks.push({ str, x, y });
  }

  if (chunks.length === 0) return [];

  // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right
  chunks.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 3.2) return b.y - a.y;
    return a.x - b.x;
  });

  const rows: { y: number; parts: PositionedChunk[] }[] = [];
  for (const c of chunks) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - c.y) <= 3.2) {
      last.parts.push(c);
    } else {
      rows.push({ y: c.y, parts: [c] });
    }
  }

  return rows.map((row) =>
    row.parts
      .sort((a, b) => a.x - b.x)
      .map((p) => p.str.trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * Loads a PDF once and returns both extracted text (row-grouped) and optional
 * rendered page image. Falls back to detailed error text instead of failing silently.
 */
async function loadReadAndRenderPdf(
  file: File,
  options: {
    maxTextPages?: number;
    renderPage?: number;
    maxWidthPx?: number;
  }
): Promise<{
  text: string;
  lines: string[];
  pageCount: number;
  previewImageDataUrl?: string;
  errorMessage?: string;
}> {
  const maxTextPages = options.maxTextPages ?? 12;
  const renderPage = options.renderPage ?? 1;
  const maxWidthPx = options.maxWidthPx ?? 1400;

  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch (err) {
    return {
      text: '',
      lines: [],
      pageCount: 0,
      errorMessage:
        err instanceof Error
          ? `No se pudo leer el archivo PDF: ${err.message}`
          : 'No se pudo leer el archivo PDF.',
    };
  }

  const data = new Uint8Array(buffer);
  let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
  let errorMessage: string | undefined;
  const allLines: string[] = [];
  let pageCount = 0;
  let previewImageDataUrl: string | undefined;

  try {
    loadingTask = pdfjsLib.getDocument({
      data,
      useSystemFonts: true,
    });
    const doc = await loadingTask.promise;
    pageCount = doc.numPages;

    const textLimit = Math.min(pageCount, maxTextPages);
    for (let p = 1; p <= textLimit; p += 1) {
      try {
        const page = await doc.getPage(p);
        const content = await page.getTextContent();
        const pageLines = buildLinesFromTextItems(content.items);
        if (pageLines.length > 0) {
          allLines.push(`--- Pág. ${p} ---`, ...pageLines);
        } else {
          // Fallback: plain join in case transform coordinates were missing
          const plain = content.items
            .map((item) => (item && typeof item === 'object' && 'str' in item ? String(item.str) : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (plain) allLines.push(`--- Pág. ${p} ---`, plain);
        }
      } catch {
        // Continue with remaining pages
      }
    }

    if (pageCount >= 1) {
      try {
        const safePage = Math.max(1, Math.min(pageCount, renderPage));
        const page = await doc.getPage(safePage);
        const baseViewport = page.getViewport({ scale: 1 });
        const targetScale = Math.min(
          2.2,
          Math.max(1.0, maxWidthPx / Math.max(baseViewport.width, 1))
        );
        const viewport = page.getViewport({ scale: targetScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          previewImageDataUrl = canvas.toDataURL('image/png');
        }
      } catch (renderErr) {
        errorMessage =
          renderErr instanceof Error
            ? `Texto leído, pero falló la vista previa: ${renderErr.message}`
            : 'Texto leído, pero falló la vista previa del PDF.';
      }
    }
  } catch (err) {
    console.error('[PDF Parser] Error al leer PDF:', err);
    const msg = err instanceof Error ? err.message : String(err);
    errorMessage = `No se pudo decodificar el PDF (${msg}). Verifica que no esté protegido con contraseña.`;
  } finally {
    if (loadingTask) {
      try {
        await loadingTask.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  return {
    text: allLines.join('\n'),
    lines: allLines,
    pageCount,
    previewImageDataUrl,
    errorMessage,
  };
}

export async function renderPdfPageToDataUrl(
  file: File,
  pageNumber = 1,
  maxWidthPx = 1400
): Promise<{ dataUrl: string; pageCount: number }> {
  const result = await loadReadAndRenderPdf(file, {
    maxTextPages: 0,
    renderPage: pageNumber,
    maxWidthPx,
  });
  if (!result.previewImageDataUrl) {
    throw new Error(result.errorMessage || 'No se pudo renderizar la página del PDF.');
  }
  return { dataUrl: result.previewImageDataUrl, pageCount: result.pageCount };
}

function extractThermMetricsFromText(
  text: string,
  lines: string[] = []
): {
  detectedU: number | null;
  detectedRt: number | null;
  detectedTempMin: number | null;
  detectedTempMax: number | null;
  candidates: ThermParseCandidate[];
} {
  const normalized = text.replace(/\s+/g, ' ');
  const isImperial =
    /btu\s*\/\s*(?:h|hr|hora).*?(?:ft|pie)/i.test(normalized) &&
    !/w\s*\/\s*m[²2]/i.test(normalized);
  const candidates: ThermParseCandidate[] = [];
  const seen = new Set<string>();

  const pushCandidate = (
    rawVal: number,
    label: string,
    context: string,
    fromBtu = false
  ) => {
    const val = fromBtu ? rawVal * 5.678263 : rawVal;
    if (!Number.isFinite(val) || val <= 0.02 || val > 10) return;
    const rounded = Math.round(val * 1000) / 1000;
    const key = `${rounded.toFixed(3)}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({
      value: rounded,
      label: fromBtu ? `${label} (conv. Btu→SI)` : label,
      context: context.slice(0, 95),
    });
  };

  // 1) Direct label + value regexes on full text
  const patterns: { regex: RegExp; label: string; btu?: boolean }[] = [
    {
      regex:
        /(?:total|projected|overall|average|muro|element|system)?\s*u[-_\s]?factor\s*(?:\([^)]{0,24}\))?\s*[:=]?\s*(\d+[.,]\d+)/gi,
      label: 'U-factor',
      btu: isImperial,
    },
    {
      regex:
        /transmitancia(?:\s+t[ée]rmica)?(?:\s*\(?u\)?)?\s*(?:\([^)]{0,24}\))?\s*[:=]?\s*(\d+[.,]\d+)/gi,
      label: 'Transmitancia U',
    },
    {
      regex:
        /\bu[-_\s]?value\s*(?:\([^)]{0,24}\))?\s*[:=]?\s*(\d+[.,]\d+)/gi,
      label: 'U-value',
      btu: isImperial,
    },
    {
      regex:
        /\bu\s*(?:total|efectiv[oa]|therm|muro|global|final)?\s*[:=]\s*(\d+[.,]\d+)\s*(?:w\/?m[²2]|w\/m\^2)?/gi,
      label: 'Valor U',
      btu: isImperial,
    },
    {
      regex: /(\d+[.,]\d+)\s*(?:w\/?\s*\(?m[²2]\)?[\s·-]*k|w\/m\^2[\s·-]*k)/gi,
      label: 'W/m²K',
    },
    {
      regex: /(\d+[.,]\d+)\s*btu\s*\/\s*(?:h|hr)[\s·-]*ft[²2][\s·-]*°?f/gi,
      label: 'U-factor',
      btu: true,
    },
    {
      regex: /<Ufactor[^>]*>(\d+[.,]\d+)<\/Ufactor>/gi,
      label: 'Ufactor XML',
      btu: isImperial,
    },
    {
      regex: /u[-_\s]?factor[^0-9]{0,28}(\d+[.,]\d+)/gi,
      label: 'U-factor',
      btu: isImperial,
    },
  ];

  for (const { regex, label, btu } of patterns) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(normalized)) !== null) {
      const val = parseLocaleFloat(m[1]);
      if (val !== null) {
        pushCandidate(val, label, m[0].trim(), Boolean(btu));
      }
      if (candidates.length >= 10) break;
    }
  }

  // 2) THERM columnar table rows (e.g. "Total 1000.0 0.4123" or "Frame 0.654")
  const sourceLines = lines.length > 0 ? lines : text.split(/\r?\n/);
  for (let i = 0; i < sourceLines.length; i += 1) {
    const line = sourceLines[i];
    if (/\b(?:total|overall|projected|frame|edge|glazing|muro|wall|u-factor)\b/i.test(line)) {
      const nextLine = sourceLines[i + 1] ?? '';
      const combined = `${line} | ${nextLine}`;
      // Find all decimal numbers in this line
      const nums = line.match(/\d+[.,]\d+/g) ?? [];
      if (/\btotal\b|\boverall\b|\bprojected\b|\bu-factor\b/i.test(line)) {
        for (const rawNum of nums) {
          const val = parseLocaleFloat(rawNum);
          // Skip likely lengths like 100.0, 200.0, 1000.0 or percentages > 10
          if (val !== null && val >= 0.03 && val <= 6.5) {
            pushCandidate(
              val,
              /u-factor/i.test(line) ? 'Tabla U-factor' : 'Fila Total',
              line,
              isImperial
            );
          }
        }
      }
      // If header says "U-factor" and current line has no decimals, inspect next line
      if (/u[-_\s]?factor|transmitancia|u[-_\s]?value/i.test(line) && nums.length === 0) {
        const nextNums = nextLine.match(/\d+[.,]\d+/g) ?? [];
        for (const rawNum of nextNums) {
          const val = parseLocaleFloat(rawNum);
          if (val !== null && val >= 0.03 && val <= 6.5) {
            pushCandidate(val, 'Tabla U-factor', combined, isImperial);
          }
        }
      }
    }
    if (candidates.length >= 10) break;
  }

  // 3) Detect Rt / R-value if present
  let detectedRt: number | null = null;
  const rtMatch =
    /(?:resistencia\s+t[ée]rmica|r[-_\s]?total|r[-_\s]?value|\brt\b|\br\s*=)\s*[:=]?\s*(\d+[.,]\d+)/i.exec(
      normalized
    );
  if (rtMatch) {
    const val = parseLocaleFloat(rtMatch[1]);
    if (val !== null && val >= 0.05 && val <= 25) {
      detectedRt = Math.round(val * 1000) / 1000;
      if (candidates.length === 0 && detectedRt > 0) {
        pushCandidate(1 / detectedRt, '1 / R-value', rtMatch[0].trim());
      }
    }
  }

  // 4) Fallback: if text exists but no explicit label matched, surface 2-4 decimal values
  if (candidates.length === 0 && normalized.length > 0) {
    const looseNums = normalized.match(/\b[0-5][.,]\d{2,4}\b/g) ?? [];
    for (const rawNum of looseNums) {
      const val = parseLocaleFloat(rawNum);
      if (val !== null && val >= 0.05 && val <= 5.5) {
        pushCandidate(val, 'Posible U', `Valor detectado: ${rawNum}`, isImperial);
      }
      if (candidates.length >= 6) break;
    }
  }

  const detectedU =
    candidates[0]?.value ??
    (detectedRt ? Math.round((1 / detectedRt) * 1000) / 1000 : null);
  const finalRt =
    detectedRt ??
    (detectedU && detectedU > 0 ? Math.round((1 / detectedU) * 1000) / 1000 : null);

  // Detect optional temperature range
  let detectedTempMin: number | null = null;
  let detectedTempMax: number | null = null;
  const tMinMatch =
    /(?:t\s*min|min\s*temp|minimum\s*temperature|m[íi]n\.?|t\s*ext|interior\s*temp)\s*[:=]?\s*(-?\d+[.,]?\d*)\s*°?\s*c/i.exec(
      normalized
    );
  const tMaxMatch =
    /(?:t\s*max|max\s*temp|maximum\s*temperature|m[áa]x\.?|t\s*int)\s*[:=]?\s*(-?\d+[.,]?\d*)\s*°?\s*c/i.exec(
      normalized
    );
  if (tMinMatch) detectedTempMin = parseLocaleFloat(tMinMatch[1]);
  if (tMaxMatch) detectedTempMax = parseLocaleFloat(tMaxMatch[1]);

  return {
    detectedU,
    detectedRt: finalRt,
    detectedTempMin,
    detectedTempMax,
    candidates,
  };
}

export async function parseThermReportFile(file: File): Promise<ThermParseResult> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const parsed = await loadReadAndRenderPdf(file, {
      maxTextPages: 12,
      renderPage: 1,
      maxWidthPx: 1400,
    });
    const metrics = extractThermMetricsFromText(parsed.text, parsed.lines);
    const rawTextLength = parsed.text.replace(/--- Pág\. \d+ ---/g, '').trim().length;
    const isImageOnlyPdf = !parsed.errorMessage && parsed.pageCount > 0 && rawTextLength === 0;

    return {
      fileName: file.name,
      pageCount: parsed.pageCount || undefined,
      ...metrics,
      previewImageDataUrl: parsed.previewImageDataUrl,
      summaryText: parsed.text.trim().slice(0, 1200),
      rawTextLength,
      isImageOnlyPdf,
      errorMessage: parsed.errorMessage,
    };
  }

  // TXT / HTML / CSV / XML / THM / THMX text-based report
  const text = await file.text();
  const stripped = text.replace(/<[^>]+>/g, ' ');
  const lines = stripped.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const metrics = extractThermMetricsFromText(stripped, lines);
  return {
    fileName: file.name,
    ...metrics,
    summaryText: stripped.replace(/\s+/g, ' ').trim().slice(0, 1200),
    rawTextLength: stripped.trim().length,
  };
}

function normDitec(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface PdfLineBox {
  pageNum: number;
  yPdf: number;
  xMinPdf: number;
  xMaxPdf: number;
  hPdf: number;
  text: string;
}

interface PdfPageMetrics {
  pageNum: number;
  widthPdf: number;
  heightPdf: number;
  lines: PdfLineBox[];
}

function buildPositionedLines(items: readonly unknown[], pageNum: number): PdfLineBox[] {
  interface Chunk {
    str: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }
  const chunks: Chunk[] = [];
  for (const raw of items) {
    if (!raw || typeof raw !== 'object' || !('str' in raw)) continue;
    const obj = raw as { str: unknown; transform?: unknown; width?: unknown; height?: unknown };
    const str = String(obj.str ?? '');
    if (!str.trim()) continue;
    const t = obj.transform;
    const x = Array.isArray(t) && typeof t[4] === 'number' ? t[4] : 0;
    const y = Array.isArray(t) && typeof t[5] === 'number' ? t[5] : 0;
    const h =
      typeof obj.height === 'number' && obj.height > 0
        ? obj.height
        : Array.isArray(t) && typeof t[3] === 'number'
          ? Math.max(6, Math.abs(t[3]))
          : 9;
    const w = typeof obj.width === 'number' && obj.width > 0 ? obj.width : str.length * h * 0.5;
    chunks.push({ str, x, y, w, h });
  }
  if (chunks.length === 0) return [];

  chunks.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 3.5) return b.y - a.y;
    return a.x - b.x;
  });

  const rows: { y: number; parts: Chunk[] }[] = [];
  for (const c of chunks) {
    const last = rows[rows.length - 1];
    if (last && Math.abs(last.y - c.y) <= 3.5) {
      last.parts.push(c);
    } else {
      rows.push({ y: c.y, parts: [c] });
    }
  }

  return rows.map((row) => {
    const sorted = [...row.parts].sort((a, b) => a.x - b.x);
    return {
      pageNum,
      yPdf: row.y,
      xMinPdf: Math.min(...sorted.map((p) => p.x)),
      xMaxPdf: Math.max(...sorted.map((p) => p.x + p.w)),
      hPdf: Math.max(...sorted.map((p) => p.h)),
      text: sorted
        .map((p) => p.str.trim())
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    };
  });
}

function isExplanatoryProse(n: string): boolean {
  return (
    /calculo\s+de\s+(?:riesgo\s+de\s+)?condensacion/.test(n) ||
    /verificacion\s+de\s+condensacion/.test(n) ||
    /analisis\s+de\s+condensacion/.test(n) ||
    /evaluacion\s+de\s+(?:riesgo\s+de\s+)?condensacion/.test(n) ||
    /\ben\s+caso\s+de\b/.test(n) ||
    /\bsi\s+(?:presenta|existe|hay|se\s+produce|ocurre)\b/.test(n) ||
    /\bindica\s+si\b|\bverifica\s+si\b|\bse\s+considera\b|\bleyenda\b|\bcriterio\b|\bnota\s*:/.test(
      n
    ) ||
    /\bcuando\s+(?:existe|presenta|hay|la\s+presion)\b/.test(n)
  );
}

function classifyVerdictChunk(rawText: string): {
  status: DitecCondensationStatus;
  confidence: number;
} {
  const n = normDitec(rawText);
  if (!n) return { status: 'auto', confidence: 0 };

  const hasQuestion = rawText.includes('?') || rawText.includes('¿');
  const endsWithNo = /(?:\?|\s|:|;|-|–|\|)\s*no\.?$/.test(n) && !/\bno\s+cumple\.?$/.test(n);
  const endsWithSi = /(?:\?|\s|:|;|-|–|\|)\s*si\.?$/.test(n);

  // Explicit trailing YES/NO answer in a table row (e.g. "¿Existe condensación superficial? NO")
  if (endsWithNo && /condens|riesgo|moho|superficial|intersticial/.test(n)) {
    return { status: 'no_condensa', confidence: 6 };
  }
  if (endsWithSi && /condens|riesgo|moho|superficial|intersticial/.test(n)) {
    return { status: 'condensa', confidence: 6 };
  }

  // Ignore legend/title/conditional prose unless it ended with an explicit YES/NO answer above
  if (isExplanatoryProse(n)) {
    return { status: 'auto', confidence: 0 };
  }

  if (/\bexento\b|\bexcluido\b|numeral\s*1\.?3|no\s+requiere\s+calculo/.test(n)) {
    return { status: 'exento', confidence: 5 };
  }

  // Check explicit "no cumple" BEFORE general negation ("no ...")
  if (/\bno\s+cumple\b/.test(n)) {
    return { status: 'condensa', confidence: 6 };
  }

  // Check ANY explicit negation (safe / no condensation) FIRST
  const hasNegatedCondensation =
    /\bno\s+(?:se\s+)?(?:presenta|existe|hay|produce|ocurre|registra|tiene|evidencia|observa|detecta|genera)\b/.test(
      n
    ) ||
    /\bno\s+(?:se\s+)?condensa\b/.test(n) ||
    /\bsin\s+(?:riesgo\s+de\s+)?(?:condensacion|moho)\b/.test(n) ||
    /\bsin\s+condensacion\b/.test(n) ||
    /\bausencia\s+de\s+condensacion\b/.test(n) ||
    /\bningun[oa]?\s+(?:riesgo|condensacion|moho|capa|plano|interfaz)\b/.test(n) ||
    /\bcondensacion\s*[:=]?\s*no\b/.test(n) ||
    /\briesgo\s*[:=]?\s*no\b/.test(n) ||
    /\b(?:superficial|intersticial)\s*[:=]?\s*no\b/.test(n) ||
    /\b0(?:[.,]0+)?\s*(?:g\/m|kg\/m|gr\/m)/.test(n);

  if (hasNegatedCondensation) {
    return { status: 'no_condensa', confidence: 6 };
  }

  // Pure standalone "CUMPLE" / "OK" / "SIN RIESGO" / "NO" / "NO PRESENTA" / "NO EXISTE" / "NO HAY"
  if (/^(?:no|no\s+presenta|no\s+existe|no\s+hay|no\s+condensa|cumple|ok|sin\s+riesgo)\.?$/.test(n)) {
    return { status: 'no_condensa', confidence: 5 };
  }
  if (/\bcumple\b|\bsin\s+riesgo\b/.test(n)) {
    return { status: 'no_condensa', confidence: 4 };
  }

  // Do NOT classify unanswered questions as "condensa" or "riesgo_moho"
  if (hasQuestion) {
    return { status: 'auto', confidence: 0 };
  }

  // Check generic negation token anywhere in short verdict chunks to stay safe
  const hasStandaloneNo = /\bno\b/.test(n) || /\bsin\b/.test(n);

  if (
    !hasStandaloneNo &&
    (/\b(?:presenta|existe|hay|se\s+produce|ocurre|registra)\s+(?:riesgo\s+de\s+)?condensacion\b/.test(
      n
    ) ||
      /\bcondensacion\s*[:=]?\s*si\b/.test(n) ||
      /\b(?:superficial|intersticial)\s*[:=]?\s*si\b/.test(n) ||
      /\bsi\s+condensa\b/.test(n) ||
      /^condensa\.?$/.test(n) ||
      /\bsi\s+presenta\b/.test(n) ||
      /\bsi\s+existe\b/.test(n) ||
      /\bsi\s+hay\b/.test(n))
  ) {
    return { status: 'condensa', confidence: 5 };
  }

  if (
    !hasStandaloneNo &&
    (/\b(?:presenta|existe|hay|tiene|con)\s+(?:riesgo\s+de\s+)?moho\b/.test(n) ||
      /\briesgo\s+de\s+moho\b/.test(n))
  ) {
    return { status: 'riesgo_moho', confidence: 4 };
  }

  return { status: 'auto', confidence: 0 };
}

/**
 * When a single PDF row mentions both "superficial" and "intersticial"
 * (e.g. "Superficial: NO | Intersticial: NO"), isolate the relevant slice.
 */
function extractSegmentForKind(lineText: string, kind: 'superficial' | 'intersticial'): string {
  const n = normDitec(lineText);
  const supPos = n.search(/\bsuperficial\b/);
  const intPos = n.search(/\bintersticial\b/);
  if (supPos === -1 || intPos === -1) return lineText;

  // Map normalized slice back safely by splitting on the other keyword (case-insensitive)
  if (kind === 'superficial') {
    if (supPos < intPos) {
      const idx = lineText.search(/intersticial/i);
      const cut = idx > 0 ? lineText.slice(0, idx) : lineText;
      return cut.replace(/condensaci[oó]n\s*$/i, '').trim();
    }
    const idx = lineText.search(/superficial/i);
    return idx >= 0 ? lineText.slice(idx).trim() : lineText;
  } else {
    if (intPos < supPos) {
      const idx = lineText.search(/superficial/i);
      const cut = idx > 0 ? lineText.slice(0, idx) : lineText;
      return cut.replace(/condensaci[oó]n\s*$/i, '').trim();
    }
    const idx = lineText.search(/intersticial/i);
    return idx >= 0 ? lineText.slice(idx).trim() : lineText;
  }
}

interface MatchedVerdict {
  status: DitecCondensationStatus;
  confidence: number;
  pageNum: number;
  lines: PdfLineBox[];
  detailText: string;
}

function findBestCondensationVerdict(
  allPages: PdfPageMetrics[],
  kind: 'superficial' | 'intersticial'
): MatchedVerdict | null {
  let best: MatchedVerdict | null = null;
  const keyword = kind === 'superficial' ? /\bsuperficial\b/ : /\bintersticial\b/;

  for (const page of allPages) {
    const lines = page.lines;
    for (let i = 0; i < lines.length; i += 1) {
      const lineNorm = normDitec(lines[i].text);
      if (!keyword.test(lineNorm)) continue;

      // Skip obvious top title lines like "Cálculo de condensación superficial e intersticial"
      const isBothTitle =
        /\bsuperficial\b/.test(lineNorm) &&
        /\bintersticial\b/.test(lineNorm) &&
        isExplanatoryProse(lineNorm);
      if (isBothTitle) continue;

      // First try checking the isolated segment for this kind on the SAME line
      const sameLineSegment = extractSegmentForKind(lines[i].text, kind);
      let sameLine = classifyVerdictChunk(sameLineSegment);
      // If segment alone had no verdict (e.g. "Condensación superficial e intersticial: NO PRESENTA"),
      // check the full line as well!
      if (sameLine.status === 'auto' && sameLineSegment !== lines[i].text) {
        sameLine = classifyVerdictChunk(lines[i].text);
      }

      if (sameLine.status !== 'auto') {
        const candidate: MatchedVerdict = {
          status: sameLine.status,
          confidence: sameLine.confidence + 2,
          pageNum: page.pageNum,
          lines: [lines[i]],
          detailText: lines[i].text.slice(0, 140),
        };
        if (
          !best ||
          candidate.confidence > best.confidence ||
          (candidate.confidence === best.confidence && page.pageNum >= best.pageNum)
        ) {
          best = candidate;
        }
        continue;
      }

      // Check subsequent 1–3 lines (Excel table layout where verdict sits below header/label)
      for (let offset = 1; offset <= 3 && i + offset < lines.length; offset += 1) {
        const nextLine = lines[i + offset];
        const nextNorm = normDitec(nextLine.text);
        const otherKeyword = kind === 'superficial' ? /\bintersticial\b/ : /\bsuperficial\b/;
        if (otherKeyword.test(nextNorm) && offset >= 2) break;

        let res = classifyVerdictChunk(nextLine.text);
        if (res.status === 'auto' && /^no\.?$/.test(nextNorm)) {
          res = { status: 'no_condensa', confidence: 5 };
        } else if (res.status === 'auto' && /^si\.?$/.test(nextNorm)) {
          res = { status: 'condensa', confidence: 5 };
        }

        if (res.status !== 'auto') {
          const candidate: MatchedVerdict = {
            status: res.status,
            confidence: res.confidence + (offset === 1 ? 1 : 0),
            pageNum: page.pageNum,
            lines: lines.slice(i, i + offset + 1),
            detailText: `${lines[i].text} — ${nextLine.text}`.slice(0, 140),
          };
          if (
            !best ||
            candidate.confidence > best.confidence ||
            (candidate.confidence === best.confidence && page.pageNum >= best.pageNum)
          ) {
            best = candidate;
          }
          break;
        }
      }
    }
  }

  return best;
}

/**
 * Renders only the vertical/horizontal PDF band containing the target lines
 * at crisp resolution, returning a PNG data URL suitable for embedding inside Page 1.
 */
async function renderCroppedBandFromPage(
  doc: Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']>,
  pageMetrics: PdfPageMetrics,
  targetLines: PdfLineBox[]
): Promise<HTMLCanvasElement | null> {
  if (targetLines.length === 0) return null;
  const page = await doc.getPage(pageMetrics.pageNum);
  const scale = Math.min(2.4, Math.max(1.6, 1300 / Math.max(pageMetrics.widthPdf, 1)));
  const viewport = page.getViewport({ scale });

  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = Math.round(viewport.width);
  fullCanvas.height = Math.round(viewport.height);
  const ctx = fullCanvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, fullCanvas.width, fullCanvas.height);
  await page.render({ canvas: fullCanvas, canvasContext: ctx, viewport }).promise;

  // Compute PDF-space bounding box of matched lines + nearby context
  const minYPdf = Math.min(...targetLines.map((l) => l.yPdf));
  const maxYPdf = Math.max(...targetLines.map((l) => l.yPdf + l.hPdf));
  const minXPdf = Math.min(...targetLines.map((l) => l.xMinPdf));
  const maxXPdf = Math.max(...targetLines.map((l) => l.xMaxPdf));

  // Include comfortable padding around the table row/box (top & bottom)
  const padTopPdf = 28;
  const padBottomPdf = 22;
  const padXPdf = 24;

  // Ensure minimum readable width (at least 62% of page width, centered around lines)
  let cropX0Pdf = Math.max(8, minXPdf - padXPdf);
  let cropX1Pdf = Math.min(pageMetrics.widthPdf - 8, maxXPdf + padXPdf);
  const minSpanPdf = pageMetrics.widthPdf * 0.62;
  if (cropX1Pdf - cropX0Pdf < minSpanPdf) {
    const mid = (cropX0Pdf + cropX1Pdf) / 2;
    cropX0Pdf = Math.max(8, mid - minSpanPdf / 2);
    cropX1Pdf = Math.min(pageMetrics.widthPdf - 8, cropX0Pdf + minSpanPdf);
  }

  const cropYBottomPdf = Math.max(8, minYPdf - padBottomPdf);
  const cropYTopPdf = Math.min(pageMetrics.heightPdf - 8, maxYPdf + padTopPdf);

  // Map PDF coordinates (origin bottom-left) to canvas pixels (origin top-left)
  const sx = Math.max(0, Math.floor((cropX0Pdf / pageMetrics.widthPdf) * fullCanvas.width));
  const ex = Math.min(
    fullCanvas.width,
    Math.ceil((cropX1Pdf / pageMetrics.widthPdf) * fullCanvas.width)
  );
  const sy = Math.max(
    0,
    Math.floor(((pageMetrics.heightPdf - cropYTopPdf) / pageMetrics.heightPdf) * fullCanvas.height)
  );
  const ey = Math.min(
    fullCanvas.height,
    Math.ceil(
      ((pageMetrics.heightPdf - cropYBottomPdf) / pageMetrics.heightPdf) * fullCanvas.height
    )
  );

  const cw = Math.max(40, ex - sx);
  const ch = Math.max(28, ey - sy);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cw;
  cropCanvas.height = ch;
  const cCtx = cropCanvas.getContext('2d');
  if (!cCtx) return null;
  cCtx.fillStyle = '#ffffff';
  cCtx.fillRect(0, 0, cw, ch);
  cCtx.drawImage(fullCanvas, sx, sy, cw, ch, 0, 0, cw, ch);
  return cropCanvas;
}

export async function parseDitecPdfFile(
  file: File,
  selectedPage = 1
): Promise<DitecParseResult> {
  let buffer: ArrayBuffer;
  try {
    buffer = await file.arrayBuffer();
  } catch (err) {
    return {
      fileName: file.name,
      pageCount: 1,
      surfaceStatus: 'auto',
      surfaceDetail: '',
      interstitialStatus: 'auto',
      interstitialDetail: '',
      sdTotalText: '',
      referenceHint: 'Planilla DITEC · NCh 1973',
      extractedTextSnippet: '',
      rawTextLength: 0,
      errorMessage:
        err instanceof Error
          ? `No se pudo leer el PDF DITEC: ${err.message}`
          : 'No se pudo leer el PDF DITEC.',
    };
  }

  const data = new Uint8Array(buffer);
  let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null = null;
  let errorMessage: string | undefined;
  let pageCount = 1;
  let previewImageDataUrl: string | undefined;
  let snippetImageDataUrl: string | undefined;
  let snippetCaption: string | undefined;
  const allPages: PdfPageMetrics[] = [];
  const allLinesText: string[] = [];

  try {
    loadingTask = pdfjsLib.getDocument({
      data,
      useSystemFonts: true,
    });
    const doc = await loadingTask.promise;
    pageCount = doc.numPages;

    const scanLimit = Math.min(pageCount, 12);
    for (let p = 1; p <= scanLimit; p += 1) {
      try {
        const page = await doc.getPage(p);
        const vp = page.getViewport({ scale: 1 });
        const content = await page.getTextContent();
        const lines = buildPositionedLines(content.items, p);
        allPages.push({
          pageNum: p,
          widthPdf: vp.width,
          heightPdf: vp.height,
          lines,
        });
        if (lines.length > 0) {
          allLinesText.push(`--- Pág. ${p} ---`, ...lines.map((l) => l.text));
        }
      } catch {
        // Continue with remaining pages
      }
    }

    // Detect superficial & interstitial verdicts across ALL pages/rows
    const supMatch = findBestCondensationVerdict(allPages, 'superficial');
    const intMatch = findBestCondensationVerdict(allPages, 'intersticial');

    // Also include any line containing explicit "no condensa" / "resultado" / "conclusion"
    // if neither keyword matched cleanly
    const extraVerdictLines: PdfLineBox[] = [];
    if (!supMatch && !intMatch) {
      for (const page of allPages) {
        for (const l of page.lines) {
          const r = classifyVerdictChunk(l.text);
          if (r.status !== 'auto') extraVerdictLines.push(l);
        }
        if (extraVerdictLines.length >= 6) break;
      }
    }

    // Build cropped snippet image containing ONLY the result rows from the PDF
    try {
      const cropsByPage = new Map<number, PdfLineBox[]>();
      const addLines = (linesToAdd: PdfLineBox[]) => {
        for (const l of linesToAdd) {
          const list = cropsByPage.get(l.pageNum) ?? [];
          list.push(l);
          cropsByPage.set(l.pageNum, list);
        }
      };

      if (supMatch) addLines(supMatch.lines);
      if (intMatch) addLines(intMatch.lines);
      if (!supMatch && !intMatch && extraVerdictLines.length > 0) {
        addLines(extraVerdictLines.slice(0, 6));
      }

      const canvases: HTMLCanvasElement[] = [];
      const usedPages = Array.from(cropsByPage.keys()).sort((a, b) => a - b);

      for (const pNum of usedPages) {
        const metrics = allPages.find((pm) => pm.pageNum === pNum);
        const pageTargetLines = cropsByPage.get(pNum) ?? [];
        if (!metrics || pageTargetLines.length === 0) continue;

        // Sort vertically top-to-bottom; if two hits on the same page are very far apart
        // (>42% of page height), crop them separately and stack cleanly
        const sortedByY = [...pageTargetLines].sort((a, b) => b.yPdf - a.yPdf);
        const groups: PdfLineBox[][] = [];
        for (const line of sortedByY) {
          const lastGroup = groups[groups.length - 1];
          if (
            lastGroup &&
            Math.abs(lastGroup[lastGroup.length - 1].yPdf - line.yPdf) <=
              metrics.heightPdf * 0.42
          ) {
            lastGroup.push(line);
          } else {
            groups.push([line]);
          }
        }

        for (const g of groups) {
          const c = await renderCroppedBandFromPage(doc, metrics, g);
          if (c) canvases.push(c);
        }
      }

      if (canvases.length === 1) {
        snippetImageDataUrl = canvases[0].toDataURL('image/png');
        snippetCaption = `Recorte PDF DITEC · Pág. ${usedPages[0]}`;
      } else if (canvases.length > 1) {
        const maxW = Math.max(...canvases.map((c) => c.width));
        const gap = 8;
        const totalH = canvases.reduce((sum, c) => sum + c.height, 0) + gap * (canvases.length - 1);
        const combined = document.createElement('canvas');
        combined.width = maxW;
        combined.height = totalH;
        const cCtx = combined.getContext('2d');
        if (cCtx) {
          cCtx.fillStyle = '#ffffff';
          cCtx.fillRect(0, 0, maxW, totalH);
          let cursorY = 0;
          canvases.forEach((c, idx) => {
            const dx = Math.round((maxW - c.width) / 2);
            cCtx.drawImage(c, dx, cursorY);
            cursorY += c.height;
            if (idx < canvases.length - 1) {
              cCtx.strokeStyle = '#cbd5e1';
              cCtx.setLineDash([6, 4]);
              cCtx.beginPath();
              cCtx.moveTo(0, cursorY + gap / 2);
              cCtx.lineTo(maxW, cursorY + gap / 2);
              cCtx.stroke();
              cCtx.setLineDash([]);
              cursorY += gap;
            }
          });
          snippetImageDataUrl = combined.toDataURL('image/png');
          snippetCaption = `Recorte PDF DITEC · Pág. ${usedPages.join(', ')}`;
        }
      }
    } catch {
      // Keep running even if snippet crop fails
    }

    // Render selected full page only for optional preview/annex
    try {
      const safePage = Math.max(1, Math.min(pageCount, selectedPage));
      const page = await doc.getPage(safePage);
      const baseViewport = page.getViewport({ scale: 1 });
      const targetScale = Math.min(2.0, Math.max(1.0, 1200 / Math.max(baseViewport.width, 1)));
      const viewport = page.getViewport({ scale: targetScale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        previewImageDataUrl = canvas.toDataURL('image/png');
      }
    } catch {
      // Optional preview failure shouldn't block text/snippet results
    }

    const fullText = allLinesText.join('\n');
    const normalized = fullText.replace(/\s+/g, ' ');
    const rawTextLength = fullText.replace(/--- Pág\. \d+ ---/g, '').trim().length;

    const tsiMatch = /\btsi\s*[:=]?\s*(-?\d+[.,]\d+)\s*°?\s*c?/i.exec(normalized);
    const hrsiMatch = /\b(?:hrsi|φsi|phi\s*si|hr\s*si)\s*[:=]?\s*(\d+[.,]?\d*)\s*%?/i.exec(
      normalized
    );
    const frsiMatch = /\bfrsi\s*[:=]?\s*(\d+[.,]\d+)/i.exec(normalized);
    const sdMatch = /\bsd\s*(?:total)?\s*[:=]?\s*(\d+[.,]\d+)\s*m\b/i.exec(normalized);

    const surfaceParts: string[] = [];
    if (tsiMatch) surfaceParts.push(`Tsi ${tsiMatch[1]}°C`);
    if (hrsiMatch) surfaceParts.push(`HRsi ${hrsiMatch[1]}%`);
    if (frsiMatch) surfaceParts.push(`fRsi ${frsiMatch[1]}`);

    const sdTotalText = sdMatch ? `${sdMatch[1]} m` : '';

    let referenceHint = 'Planilla DITEC · NCh 1973';
    if (/1\.?802/.test(normalized)) {
      referenceHint = 'Planilla DITEC · Res. Ex. 1802 / NCh 1973';
    }

    return {
      fileName: file.name,
      pageCount,
      previewImageDataUrl,
      snippetImageDataUrl,
      snippetCaption,
      surfaceStatus: supMatch?.status ?? 'auto',
      surfaceDetail: surfaceParts.join(' · ') || supMatch?.detailText || '',
      interstitialStatus: intMatch?.status ?? 'auto',
      interstitialDetail: intMatch?.detailText || '',
      sdTotalText,
      referenceHint,
      extractedTextSnippet: fullText.slice(0, 1400),
      rawTextLength,
      errorMessage,
    };
  } catch (err) {
    console.error('[DITEC PDF Parser] Error:', err);
    const msg = err instanceof Error ? err.message : String(err);
    return {
      fileName: file.name,
      pageCount,
      previewImageDataUrl,
      snippetImageDataUrl,
      snippetCaption,
      surfaceStatus: 'auto',
      surfaceDetail: '',
      interstitialStatus: 'auto',
      interstitialDetail: '',
      sdTotalText: '',
      referenceHint: 'Planilla DITEC · NCh 1973',
      extractedTextSnippet: '',
      rawTextLength: 0,
      errorMessage: `No se pudo decodificar el PDF DITEC (${msg}).`,
    };
  } finally {
    if (loadingTask) {
      try {
        await loadingTask.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}
