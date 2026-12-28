export interface ThermalCropResult {
  croppedDataUrl: string;
  wasCropped: boolean;
  removedPct: number;
  originalWidth: number;
  originalHeight: number;
  cropWidth: number;
  cropHeight: number;
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen para recortar.'));
    img.src = dataUrl;
  });
}

/**
 * Automatically detects the colored thermal wall region inside a THERM
 * screenshot, discarding gray/white/black application borders, toolbars,
 * and distant UI icons using connected-component analysis.
 */
export async function autoCropThermalImage(
  dataUrl: string,
  options?: { trimPx?: number; minSaturation?: number; minChroma?: number }
): Promise<ThermalCropResult> {
  const img = await loadImage(dataUrl);
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  const fallback: ThermalCropResult = {
    croppedDataUrl: dataUrl,
    wasCropped: false,
    removedPct: 0,
    originalWidth: origW,
    originalHeight: origH,
    cropWidth: origW,
    cropHeight: origH,
  };

  if (origW < 16 || origH < 16) return fallback;

  // Downsample to a compact grid for fast, noise-resistant component detection
  const maxDim = 220;
  const scale = Math.min(1, maxDim / Math.max(origW, origH));
  const gw = Math.max(16, Math.round(origW * scale));
  const gh = Math.max(16, Math.round(origH * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = gw;
  workCanvas.height = gh;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!workCtx) return fallback;

  workCtx.drawImage(img, 0, 0, gw, gh);
  const imgData = workCtx.getImageData(0, 0, gw, gh).data;

  const minSat = options?.minSaturation ?? 0.22;
  const minChroma = options?.minChroma ?? 28;

  // 1) Raw chromatic mask (captures red/orange/yellow/green/cyan/blue isotherm pixels)
  const rawMask = new Uint8Array(gw * gh);
  for (let i = 0; i < gw * gh; i += 1) {
    const p = i * 4;
    const a = imgData[p + 3];
    if (a < 180) continue;
    const r = imgData[p];
    const g = imgData[p + 1];
    const b = imgData[p + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const chroma = maxC - minC;
    if (chroma < minChroma || maxC < 40) continue;
    const sat = chroma / maxC;
    if (sat >= minSat) {
      rawMask[i] = 1;
    }
  }

  // 2) Small 1px morphological closing (dilate once) to bridge thin black isotherm
  // lines or stud outlines inside the wall without merging far toolbar icons.
  const bridged = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y += 1) {
    const y0 = Math.max(0, y - 1);
    const y1 = Math.min(gh - 1, y + 1);
    for (let x = 0; x < gw; x += 1) {
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(gw - 1, x + 1);
      let hits = 0;
      for (let yy = y0; yy <= y1 && hits === 0; yy += 1) {
        const rowOffset = yy * gw;
        for (let xx = x0; xx <= x1; xx += 1) {
          if (rawMask[rowOffset + xx]) {
            hits = 1;
            break;
          }
        }
      }
      bridged[y * gw + x] = hits;
    }
  }

  // 3) Connected-component flood fill on the bridged mask
  const visited = new Uint8Array(gw * gh);
  interface Comp {
    area: number;
    rawArea: number;
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  }
  const components: Comp[] = [];
  const queue = new Int32Array(gw * gh);

  for (let y = 0; y < gh; y += 1) {
    for (let x = 0; x < gw; x += 1) {
      const startIdx = y * gw + x;
      if (!bridged[startIdx] || visited[startIdx]) continue;
      let head = 0;
      let tail = 0;
      queue[tail++] = startIdx;
      visited[startIdx] = 1;
      let area = 0;
      let rawArea = 0;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;

      while (head < tail) {
        const idx = queue[head++];
        const cx = idx % gw;
        const cy = (idx - cx) / gw;
        area += 1;
        if (rawMask[idx]) {
          rawArea += 1;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
        }
        if (cx > 0) {
          const n = idx - 1;
          if (bridged[n] && !visited[n]) {
            visited[n] = 1;
            queue[tail++] = n;
          }
        }
        if (cx + 1 < gw) {
          const n = idx + 1;
          if (bridged[n] && !visited[n]) {
            visited[n] = 1;
            queue[tail++] = n;
          }
        }
        if (cy > 0) {
          const n = idx - gw;
          if (bridged[n] && !visited[n]) {
            visited[n] = 1;
            queue[tail++] = n;
          }
        }
        if (cy + 1 < gh) {
          const n = idx + gw;
          if (bridged[n] && !visited[n]) {
            visited[n] = 1;
            queue[tail++] = n;
          }
        }
      }

      if (rawArea > 0) {
        components.push({ area, rawArea, minX, minY, maxX, maxY });
      }
    }
  }

  if (components.length === 0) return fallback;

  components.sort((a, b) => b.rawArea - a.rawArea);
  const main = components[0];

  // Reject tiny specks (less than 0.6% of the grid)
  if (main.rawArea < gw * gh * 0.006) return fallback;

  // Include nearby secondary wall bands (in case a thick white/gray gap split
  // an insulation band or masonry cavity into a separate slice)
  let boxMinX = main.minX;
  let boxMaxX = main.maxX;
  let boxMinY = main.minY;
  let boxMaxY = main.maxY;

  const mainW = Math.max(1, main.maxX - main.minX + 1);
  const mainH = Math.max(1, main.maxY - main.minY + 1);
  const padX = Math.max(6, Math.round(mainW * 0.14));
  const padY = Math.max(6, Math.round(mainH * 0.14));

  for (let i = 1; i < components.length; i += 1) {
    const c = components[i];
    if (c.rawArea < main.rawArea * 0.08) continue;
    const nearX = c.maxX >= boxMinX - padX && c.minX <= boxMaxX + padX;
    const nearY = c.maxY >= boxMinY - padY && c.minY <= boxMaxY + padY;
    // Also guard against picking up a thin UI toolbar spanning the top edge
    const cW = c.maxX - c.minX + 1;
    const cH = c.maxY - c.minY + 1;
    const looksLikeToolbar = cH <= 4 && cW > mainW * 1.4;
    if (nearX && nearY && !looksLikeToolbar) {
      if (c.minX < boxMinX) boxMinX = c.minX;
      if (c.maxX > boxMaxX) boxMaxX = c.maxX;
      if (c.minY < boxMinY) boxMinY = c.minY;
      if (c.maxY > boxMaxY) boxMaxY = c.maxY;
    }
  }

  // Convert bounding box back to full-resolution pixels
  const invX = origW / gw;
  const invY = origH / gh;
  let rawX0 = Math.floor(boxMinX * invX);
  let rawY0 = Math.floor(boxMinY * invY);
  let rawX1 = Math.ceil((boxMaxX + 1) * invX);
  let rawY1 = Math.ceil((boxMaxY + 1) * invY);

  // Refine edges strictly on the full-resolution image so there is zero white halo
  const refineCanvas = document.createElement('canvas');
  refineCanvas.width = Math.max(1, rawX1 - rawX0);
  refineCanvas.height = Math.max(1, rawY1 - rawY0);
  const refineCtx = refineCanvas.getContext('2d', { willReadFrequently: true });
  if (refineCtx) {
    const rx0 = Math.max(0, rawX0 - 4);
    const ry0 = Math.max(0, rawY0 - 4);
    const rx1 = Math.min(origW, rawX1 + 4);
    const ry1 = Math.min(origH, rawY1 + 4);
    const rw = rx1 - rx0;
    const rh = ry1 - ry0;
    refineCanvas.width = rw;
    refineCanvas.height = rh;
    refineCtx.drawImage(img, rx0, ry0, rw, rh, 0, 0, rw, rh);
    const rData = refineCtx.getImageData(0, 0, rw, rh).data;

    const isPixColored = (px: number, py: number) => {
      const idx = (py * rw + px) * 4;
      if (rData[idx + 3] < 180) return false;
      const r = rData[idx];
      const g = rData[idx + 1];
      const b = rData[idx + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const chroma = maxC - minC;
      return chroma >= minChroma && maxC >= 40 && chroma / maxC >= minSat;
    };

    // Require at least ~1.5% colored pixels per row/col edge to ignore stray 1px borders
    const minRowHits = Math.max(2, Math.floor(rw * 0.015));
    const minColHits = Math.max(2, Math.floor(rh * 0.015));

    let t = 0;
    while (t < rh - 1) {
      let hits = 0;
      for (let x = 0; x < rw; x += 2) {
        if (isPixColored(x, t)) hits += 2;
      }
      if (hits >= minRowHits) break;
      t += 1;
    }
    let bt = rh - 1;
    while (bt > t) {
      let hits = 0;
      for (let x = 0; x < rw; x += 2) {
        if (isPixColored(x, bt)) hits += 2;
      }
      if (hits >= minRowHits) break;
      bt -= 1;
    }
    let l = 0;
    while (l < rw - 1) {
      let hits = 0;
      for (let y = t; y <= bt; y += 2) {
        if (isPixColored(l, y)) hits += 2;
      }
      if (hits >= minColHits) break;
      l += 1;
    }
    let rr = rw - 1;
    while (rr > l) {
      let hits = 0;
      for (let y = t; y <= bt; y += 2) {
        if (isPixColored(rr, y)) hits += 2;
      }
      if (hits >= minColHits) break;
      rr -= 1;
    }

    rawX0 = rx0 + l;
    rawY0 = ry0 + t;
    rawX1 = rx0 + rr + 1;
    rawY1 = ry0 + bt + 1;
  }

  // Optional user inward trim
  const trim = Math.max(0, Math.min(40, Math.round(options?.trimPx ?? 0)));
  const x0 = Math.max(0, rawX0 + trim);
  const y0 = Math.max(0, rawY0 + trim);
  const x1 = Math.min(origW, rawX1 - trim);
  const y1 = Math.min(origH, rawY1 - trim);
  const cw = x1 - x0;
  const ch = y1 - y0;

  if (cw < 16 || ch < 16) return fallback;

  const removedPct = Math.round((1 - (cw * ch) / (origW * origH)) * 100);
  if (removedPct <= 1 && trim === 0) {
    return {
      croppedDataUrl: dataUrl,
      wasCropped: false,
      removedPct: 0,
      originalWidth: origW,
      originalHeight: origH,
      cropWidth: origW,
      cropHeight: origH,
    };
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cw;
  outCanvas.height = ch;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return fallback;
  outCtx.drawImage(img, x0, y0, cw, ch, 0, 0, cw, ch);

  return {
    croppedDataUrl: outCanvas.toDataURL('image/png'),
    wasCropped: true,
    removedPct: Math.max(0, removedPct),
    originalWidth: origW,
    originalHeight: origH,
    cropWidth: cw,
    cropHeight: ch,
  };
}
