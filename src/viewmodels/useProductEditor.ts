import { useState } from "react";
import {
  calculateCosts,
  inputMoney,
  inputNumber,
  parseNumber,
  roundCents,
  validTime,
} from "../models/calculations";
import { captureSnapshot } from "../models/seed";
import type { Filament } from "../models/types";
import { pickLocalPhoto } from "../services/photos";
import { newId, useAppStore } from "./AppProvider";

export function useProductEditor(id?: string) {
  const { data, saveProduct } = useAppStore();
  const existing = data!.products.find((p) => p.id === id);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: existing?.title ?? "",
    photo: existing?.photo,
    grams: existing ? inputNumber(existing.grams) : "",
    printHours: String(existing ? Math.floor(existing.printMinutes / 60) : 0),
    printMinutes: String(existing ? existing.printMinutes % 60 : 0),
    finishHours: String(existing ? Math.floor(existing.finishMinutes / 60) : 0),
    finishMinutes: String(existing ? existing.finishMinutes % 60 : 0),
    additional: inputMoney(existing?.additional ?? data!.settings.additional),
    additionalNote: existing?.additionalNote ?? "",
    salePrice:
      existing?.salePrice === undefined ? "" : inputMoney(existing.salePrice),
  });
  const [snapshot, setSnapshot] = useState(
    () =>
      existing?.snapshot ??
      (data!.filaments[0]
        ? captureSnapshot(data!.filaments[0], data!.settings)
        : undefined),
  );
  const [recalculated, setRecalculated] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const update = (key: keyof typeof form, value: string | undefined) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
  };
  const input = {
    grams: parseNumber(form.grams) ?? 0,
    printMinutes:
      (parseNumber(form.printHours) ?? 0) * 60 +
      (parseNumber(form.printMinutes) ?? 0),
    finishMinutes:
      (parseNumber(form.finishHours) ?? 0) * 60 +
      (parseNumber(form.finishMinutes) ?? 0),
    additional: parseNumber(form.additional) ?? 0,
  };
  const salePrice = parseNumber(form.salePrice);
  const costs = snapshot
    ? calculateCosts(input, snapshot, salePrice)
    : undefined;
  function validate() {
    if (!form.title.trim()) return "Informe o título do produto.";
    if (!snapshot)
      return "Cadastre e selecione um filamento antes de continuar.";
    if (parseNumber(form.grams) === undefined || input.grams <= 0)
      return "Informe uma quantidade de filamento maior que zero.";
    if (!validTime(form.printHours, form.printMinutes, true))
      return "Informe um tempo de impressão maior que zero. Use horas inteiras e minutos de 0 a 59.";
    if (!validTime(form.finishHours, form.finishMinutes))
      return "Use horas inteiras e minutos de 0 a 59 no acabamento.";
    if (parseNumber(form.additional) === undefined)
      return "Informe um custo adicional a partir de zero.";
    return "";
  }
  function next() {
    const message = validate();
    setError(message);
    if (!message) setStep(1);
  }
  function selectFilament(filament: Filament) {
    if (snapshot?.filament.id === filament.id) return;
    setSnapshot((previous) => ({
      filament: { ...filament },
      settings: { ...(previous?.settings ?? data!.settings) },
      capturedAt: new Date().toISOString(),
    }));
    setError("");
  }
  function recalculate() {
    const filament = data!.filaments.find(
      (f) => f.id === snapshot?.filament.id,
    );
    if (!filament) {
      setError("Selecione um filamento cadastrado para recalcular.");
      return;
    }
    setSnapshot(captureSnapshot(filament, data!.settings));
    setRecalculated(true);
    setError("");
  }
  async function choosePhoto() {
    setPhotoBusy(true);
    try {
      const uri = await pickLocalPhoto();
      if (uri) update("photo", uri);
    } catch {
      setError(
        "Não foi possível adicionar a foto. Verifique o acesso à galeria e tente novamente.",
      );
    } finally {
      setPhotoBusy(false);
    }
  }
  async function save() {
    if (busy || photoBusy) return false;
    const message = validate();
    if (message) {
      setStep(0);
      setError(message);
      return false;
    }
    if (
      form.salePrice.trim() &&
      (salePrice === undefined || salePrice < 0.01)
    ) {
      setError(
        "Informe um preço de venda maior ou igual a R$ 0,01, ou deixe em branco.",
      );
      return false;
    }
    setBusy(true);
    try {
      await saveProduct({
        id: existing?.id ?? newId(),
        title: form.title.trim(),
        photo: form.photo,
        filamentId: snapshot!.filament.id,
        ...input,
        additionalNote: form.additionalNote.trim(),
        salePrice:
          salePrice === undefined ? undefined : roundCents(salePrice) / 100,
        snapshot: snapshot!,
        updatedAt: new Date().toISOString(),
      });
      return true;
    } catch {
      setError(
        "Não foi possível salvar. Verifique o armazenamento do aparelho e tente novamente.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    existing,
    step,
    setStep,
    form,
    update,
    snapshot,
    costs,
    error,
    busy,
    photoBusy,
    next,
    save,
    choosePhoto,
    selectFilament,
    recalculate,
    recalculated,
    filaments: data!.filaments,
  };
}
