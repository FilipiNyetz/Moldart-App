import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { AppData, Filament, Product, Settings } from "../models/types";
import { repository } from "../services/repository";

interface Store {
  data?: AppData;
  error?: string;
  reload(): void;
  saveProduct(product: Product): Promise<void>;
  saveFilament(filament: Filament): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
}
const Context = createContext<Store | null>(null);
export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function AppProvider({ children }: React.PropsWithChildren) {
  const [data, setData] = useState<AppData>();
  const [error, setError] = useState<string>();
  const current = useRef<AppData | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const reload = useCallback(() => {
    repository
      .load()
      .then((next) => {
        current.current = next;
        setData(next);
      })
      .catch(() =>
        setError(
          "Não foi possível abrir os dados locais. Tente novamente. Seus dados foram preservados.",
        ),
      );
  }, []);
  useEffect(reload, [reload]);
  const commit = useCallback((change: (previous: AppData) => AppData) => {
    const task = queue.current
      .catch(() => {})
      .then(async () => {
        if (!current.current)
          throw new Error("Os dados ainda não foram carregados.");
        const next = change(current.current);
        await repository.save(next);
        current.current = next;
        setData(next);
      });
    queue.current = task;
    return task;
  }, []);
  const saveProduct = useCallback(
    (product: Product) =>
      commit((previous) => ({
        ...previous,
        products: previous.products.some((p) => p.id === product.id)
          ? previous.products.map((p) => (p.id === product.id ? product : p))
          : [...previous.products, product],
      })),
    [commit],
  );
  const saveFilament = useCallback(
    (filament: Filament) =>
      commit((previous) => ({
        ...previous,
        filaments: previous.filaments.some((f) => f.id === filament.id)
          ? previous.filaments.map((f) => (f.id === filament.id ? filament : f))
          : [...previous.filaments, filament],
      })),
    [commit],
  );
  const saveSettings = useCallback(
    (settings: Settings) => commit((previous) => ({ ...previous, settings })),
    [commit],
  );
  return (
    <Context.Provider
      value={{ data, error, reload, saveProduct, saveFilament, saveSettings }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAppStore() {
  const store = useContext(Context);
  if (!store) throw new Error("AppProvider ausente");
  return store;
}
