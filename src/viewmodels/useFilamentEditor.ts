import { useState } from "react";
import type { Filament } from "../models/types";
import { inputMoney, inputNumber, parseNumber } from "../models/calculations";
import { newId, useAppStore } from "./AppProvider";

export const colorOptions = [
  { name: "Off-white", hex: "#E4D8BD" },
  { name: "Lavanda", hex: "#AC88C5" },
  { name: "Roxo", hex: "#8551AE" },
  { name: "Preto", hex: "#383039" },
  { name: "Branco", hex: "#FFFFFF" },
  { name: "Azul", hex: "#477BC3" },
  { name: "Verde", hex: "#548B65" },
  { name: "Vermelho", hex: "#C85353" },
  { name: "Amarelo", hex: "#E4B73F" },
  { name: "Rosa", hex: "#DC8DB0" },
];
export function useFilamentEditor(existing?: Filament) {
  const { saveFilament } = useAppStore();
  const [form, setForm] = useState({
    type: existing?.type ?? "PLA",
    color: existing?.color ?? "",
    colorHex: existing?.colorHex ?? "#8551AE",
    price: existing ? inputMoney(existing.pricePerKg) : "",
    stock: existing ? inputNumber(existing.stockGrams) : "0",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (key: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
  };
  async function save() {
    if (busy) return false;
    const pricePerKg = parseNumber(form.price),
      stockGrams = parseNumber(form.stock);
    if (!form.type.trim() || !form.color.trim()) {
      setError("Informe o tipo e o nome da cor.");
      return false;
    }
    if (pricePerKg === undefined || stockGrams === undefined) {
      setError(
        "Informe valor por quilo e estoque a partir de zero. Use vírgula para decimais.",
      );
      return false;
    }
    setBusy(true);
    try {
      await saveFilament({
        id: existing?.id ?? newId(),
        type: form.type.trim().toUpperCase(),
        color: form.color.trim(),
        colorHex: form.colorHex,
        pricePerKg,
        stockGrams,
      });
      return true;
    } catch {
      setError("Não foi possível salvar o filamento. Tente novamente.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { form, update, error, busy, save };
}
