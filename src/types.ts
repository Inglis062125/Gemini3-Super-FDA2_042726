/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SystemLog {
  id: string;
  message: string;
  timestamp: string;
  type: 'info' | 'ai' | 'error' | 'success' | 'warning';
}

export interface MedicalEntity {
  name: string;
  value: string;
  context: string;
}

export interface SaMDStats {
  dscAccuracy: number;
  iccStability: number;
  entityMatch: string;
}

export type ModelOption = 'gemini-3-flash-preview' | 'gemini-3.1-pro-preview' | 'med-path-v4';
export type OutputLanguage = 'Traditional Chinese' | 'English';
export type VisualEffect = 'Neural Glow' | 'Data Stream' | 'Molecular Warp' | 'Particle Flow' | 'Quantum Wave' | 'Matrix Rain';

export interface ChartPoint {
  time: string;
  accuracy: number;
  stability: number;
}

export interface AppState {
  docText: string;
  jsonData: MedicalEntity[];
  jsonPasteText: string;
  templateText: string;
  skillText: string;
  fileName: string | null;
  fileSize: string | null;
  trimRange: string;
  pdfPages: number;
  logs: SystemLog[];
  markdownContent: string;
  stats: SaMDStats;
  currentPrompt: string;
  extractionPrompt: string;
  selectedModel: ModelOption;
  outputLanguage: OutputLanguage;
  selectedEffect: VisualEffect;
  activeTab: 'ingestion' | 'editor' | 'trimmer' | 'report' | 'settings' | 'dashboard';
  uiTheme: 'light' | 'dark';
  uiLanguage: 'Traditional Chinese' | 'English';
  lastUploadedFile: File | null;
  chartData: ChartPoint[];
}
