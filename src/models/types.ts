export interface Settings {
  energy: number;
  depreciation: number;
  maintenance: number;
  labor: number;
  additional: number;
  margin: number;
}

export interface Filament {
  id: string;
  type: string;
  color: string;
  colorHex: string;
  pricePerKg: number;
  stockGrams: number;
}

export interface CostSnapshot {
  filament: Filament;
  settings: Settings;
  capturedAt: string;
}

export interface Product {
  id: string;
  title: string;
  photo?: string;
  filamentId: string;
  grams: number;
  printMinutes: number;
  finishMinutes: number;
  additional: number;
  additionalNote: string;
  salePrice?: number;
  snapshot: CostSnapshot;
  updatedAt: string;
}

export interface AppData {
  version: 1;
  products: Product[];
  filaments: Filament[];
  settings: Settings;
}
