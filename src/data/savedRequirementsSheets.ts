import type { HousingAcousticCase } from './ogucAcousticRules';

export interface SavedRequirementSheet {
  id: string;
  title: string;
  projectNote?: string;
  savedAt: string;
  // Snapshot of all general inputs
  destinoId: string;
  cityId: string;
  floors: number;
  paramInput: string;
  manualBracketIdx: number;
  hasFuelStudy: boolean;
  mediaInput: string;
  puntualInput: string;
  applyArt435N14: boolean;
  housingCase: HousingAcousticCase;
  // Quick summary metadata for display in the saved list
  summary: {
    destinoName: string;
    cityLabel: string;
    zoneLabel: string;
    buildingType: string;
    isPpdaAysen: boolean;
  };
}

const REQ_SHEETS_STORAGE_KEY = 'escantillon_saved_req_sheets_v1';

export function loadSavedRequirementSheets(): SavedRequirementSheet[] {
  try {
    const raw = window.localStorage.getItem(REQ_SHEETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedRequirementSheets(sheets: SavedRequirementSheet[]): boolean {
  try {
    window.localStorage.setItem(REQ_SHEETS_STORAGE_KEY, JSON.stringify(sheets));
    return true;
  } catch {
    return false;
  }
}

export function downloadRequirementSheetJson(sheet: SavedRequirementSheet): void {
  const safeName = sheet.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const blob = new Blob([JSON.stringify(sheet, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ficha-requisitos-${safeName || 'oguc'}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
