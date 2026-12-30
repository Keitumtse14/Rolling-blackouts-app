
import type {
  ApiArea,
  StageStatus,
  StageTheme,
} from "../types";

export const stages: StageTheme[] = [
  {
    name: "Low",
    light: ["#ecfdf5", "#047857", "#a7f3d0"],
    dark: ["#064e3b", "#6ee7b7", "#047857"],
  },
  {
    name: "Moderate",
    light: ["#eff6ff", "#1d4ed8", "#bfdbfe"],
    dark: ["#1e3a8a", "#93c5fd", "#2563eb"],
  },
  {
    name: "Elevated",
    light: ["#fffbeb", "#b45309", "#fde68a"],
    dark: ["#78350f", "#fcd34d", "#b45309"],
  },
  {
    name: "High",
    light: ["#fff7ed", "#c2410c", "#fed7aa"],
    dark: ["#7c2d12", "#fdba74", "#c2410c"],
  },
  {
    name: "Severe",
    light: ["#fff1f2", "#be123c", "#fecdd3"],
    dark: ["#881337", "#fda4af", "#be123c"],
  },
  {
    name: "Critical",
    light: ["#fef2f2", "#b91c1c", "#fecaca"],
    dark: ["#7f1d1d", "#fca5a5", "#dc2626"],
  },
];

export const mockAreas: ApiArea[] = [
  { id: "newtown", name: "Newtown", region: "Johannesburg, Gauteng" },
  { id: "rosebank", name: "Rosebank", region: "Johannesburg, Gauteng" },
  { id: "sandton", name: "Sandton", region: "Johannesburg, Gauteng" },
  { id: "soweto", name: "Soweto", region: "Johannesburg, Gauteng" },
  { id: "pretoria-east", name: "Pretoria East", region: "Pretoria, Gauteng" },
  { id: "centurion", name: "Centurion", region: "Tshwane, Gauteng" },
  {
    id: "durban-central",
    name: "Durban Central",
    region: "eThekwini, KwaZulu-Natal",
  },
  {
    id: "umhlanga",
    name: "Umhlanga",
    region: "eThekwini, KwaZulu-Natal",
  },
  {
    id: "cape-town-cbd",
    name: "Cape Town CBD",
    region: "Cape Town, Western Cape",
  },
  {
    id: "stellenbosch",
    name: "Stellenbosch",
    region: "Cape Winelands, Western Cape",
  },
];

export const mockStatus: StageStatus = {
  stage: 6,
  // Fixed illustrative timestamp to keep server and client output identical.
  stage_updated: "2026-12-28T18:00:00+02:00",
};
