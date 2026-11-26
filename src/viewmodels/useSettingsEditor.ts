import { useState } from "react";
import {
  inputMoney,
  inputNumber,
  parseNumber,
  printerHourly,
  validSettings,
} from "../models/calculations";
import type { Settings } from "../models/types";
import { useAppStore } from "./AppProvider";

export function useSettingsEditor() {
  const { data, saveSettings } = useAppStore();
  const [form, setForm] = useState(
    () =>
      Object.fromEntries(
        Object.entries(data!.settings).map(([key, value]) => [
          key,
          key === "margin" ? inputNumber(value) : inputMoney(value),
        ]),
      ) as Record<keyof Settings, string>,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const settings = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      parseNumber(value) ?? NaN,
    ]),
  ) as unknown as Settings;
  function update(key: keyof Settings, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
    setMessage("");
  }
  async function save() {
    if (busy) return;
    if (!validSettings(settings)) {
      setError(
        "Preencha todos os custos a partir de zero e a margem de 0% até menos de 100%.",
      );
      return;
    }
    setBusy(true);
    try {
      await saveSettings(settings);
      setMessage(
        "Configurações salvas. Produtos existentes mantêm seus custos até você recalcular e salvar.",
      );
    } catch {
      setError("Não foi possível salvar as configurações. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return {
    form,
    update,
    hourly: Number.isFinite(printerHourly(settings))
      ? printerHourly(settings)
      : 0,
    error,
    message,
    busy,
    save,
  };
}
