import type { AppData, CostSnapshot, Filament, Settings } from "./types";

export const defaultSettings: Settings = {
  energy: 0.12,
  depreciation: 0.56,
  maintenance: 0.2,
  labor: 18,
  additional: 0,
  margin: 20,
};
export function captureSnapshot(
  filament: Filament,
  settings: Settings,
): CostSnapshot {
  return {
    filament: { ...filament },
    settings: { ...settings },
    capturedAt: new Date().toISOString(),
  };
}
export function createInitialData(): AppData {
  const filaments: Filament[] = [
    {
      id: "pla-offwhite",
      type: "PLA",
      color: "Off-white",
      colorHex: "#E4D8BD",
      pricePerKg: 100,
      stockGrams: 680,
    },
    {
      id: "pla-lavanda",
      type: "PLA",
      color: "Lavanda",
      colorHex: "#AC88C5",
      pricePerKg: 105,
      stockGrams: 420,
    },
    {
      id: "petg-preto",
      type: "PETG",
      color: "Preto",
      colorHex: "#383039",
      pricePerKg: 112,
      stockGrams: 240,
    },
  ];
  return {
    version: 1,
    settings: { ...defaultSettings },
    filaments,
    products: [
      {
        id: "mini-jesus",
        title: "Mini Jesus",
        photo: "asset:mini-jesus",
        filamentId: filaments[0].id,
        grams: 75,
        printMinutes: 290,
        finishMinutes: 20,
        additional: 1.5,
        additionalNote: "Embalagem de papel kraft",
        salePrice: 25,
        snapshot: captureSnapshot(filaments[0], defaultSettings),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "chaveiro-dino",
        title: "Chaveiro Dino",
        photo: "asset:chaveiro-dino",
        filamentId: filaments[1].id,
        grams: 11,
        printMinutes: 28,
        finishMinutes: 0,
        additional: 1.45,
        additionalNote: "Argola e embalagem",
        salePrice: 9,
        snapshot: captureSnapshot(filaments[1], defaultSettings),
        updatedAt: new Date().toISOString(),
      },
    ],
  };
}
