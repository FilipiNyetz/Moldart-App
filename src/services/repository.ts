import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppData } from "../models/types";
import { createInitialData } from "../models/seed";

export const STORAGE_KEY = "@moldart/data/v1";
export interface DataRepository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
}
export const repository: DataRepository = {
  async load() {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = createInitialData();
      await this.save(initial);
      return initial;
    }
    const data: AppData = JSON.parse(raw);
    if (
      data.version !== 1 ||
      !Array.isArray(data.products) ||
      !Array.isArray(data.filaments) ||
      !data.settings
    ) {
      throw new Error(
        "Os dados locais não puderam ser lidos. Nenhum dado foi substituído.",
      );
    }
    return data;
  },
  async save(data) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
};
