import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { decimal, duration, money } from "../models/calculations";
import { useProductEditor } from "../viewmodels/useProductEditor";
import {
  Button,
  Content,
  Field,
  Icon,
  Notice,
  Photo,
  Screen,
  Section,
} from "./components/ui";
import { colors, fonts, styles as s } from "./theme";

export default function ProductEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const vm = useProductEditor(id);
  const [selecting, setSelecting] = useState(false);
  const c = vm.costs;
  const loss = c?.profit !== undefined && c.profit < 0;
  const timeFields = (kind: "print" | "finish") => (
    <>
      <Field
        label="Horas"
        accessibilityLabel={
          kind === "print" ? "Horas de impressão" : "Horas de acabamento"
        }
        suffix="h"
        keyboardType="number-pad"
        value={vm.form[`${kind}Hours`]}
        onChangeText={(v) => vm.update(`${kind}Hours`, v)}
      />
      <Field
        label="Minutos"
        accessibilityLabel={
          kind === "print" ? "Minutos de impressão" : "Minutos de acabamento"
        }
        suffix="min"
        keyboardType="number-pad"
        value={vm.form[`${kind}Minutes`]}
        onChangeText={(v) => vm.update(`${kind}Minutes`, v)}
      />
    </>
  );
  const footer = (
    <View style={s.footer}>
      {vm.step === 0 && (
        <View style={s.between}>
          <Text style={s.small}>Custo estimado por peça</Text>
          <Text style={[s.section, { fontFamily: fonts.heavy }]}>
            {money(c?.total ?? 0)}
          </Text>
        </View>
      )}
      <Button
        title={vm.step === 0 ? "Continuar" : "Salvar produto"}
        icon={vm.step === 0 ? "chevron-right" : "check"}
        busy={vm.busy}
        disabled={vm.photoBusy}
        onPress={async () => {
          if (vm.step === 0) vm.next();
          else if (await vm.save()) router.back();
        }}
      />
    </View>
  );
  return (
    <Screen editor footer={footer}>
      <View style={s.pageHeader}>
        <Pressable
          disabled={vm.busy}
          accessibilityRole="button"
          accessibilityLabel={
            vm.step === 1 ? "Voltar aos custos" : "Voltar aos produtos"
          }
          style={s.iconButton}
          onPress={() => (vm.step === 1 ? vm.setStep(0) : router.back())}
        >
          <Icon name="chevron-left" color={colors.ink} size={24} />
        </Pressable>
        <Text style={s.section}>
          {vm.existing ? "Editar produto" : "Novo produto"}
        </Text>
        <View style={{ width: 44 }} />
      </View>
      <View
        style={{
          flexDirection: "row",
          paddingHorizontal: 22,
          gap: 6,
          marginBottom: 4,
        }}
      >
        {["Custos", "Preço e lucro"].map((label, i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: vm.step === i }}
            onPress={() => (i === 0 ? vm.setStep(0) : vm.next())}
            style={{ flex: 1, paddingBottom: 10, gap: 6 }}
          >
            <View
              style={{
                height: 4,
                borderRadius: 3,
                backgroundColor: vm.step === i ? colors.primary : "#E3D5E9",
              }}
            />
            <Text
              style={[
                s.small,
                { color: vm.step === i ? colors.primary : colors.muted },
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Content>
        {vm.step === 0 ? (
          <>
            <View style={s.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  vm.form.photo ? "Substituir foto" : "Adicionar foto"
                }
                disabled={vm.photoBusy}
                onPress={vm.choosePhoto}
              >
                <Photo photo={vm.form.photo} size={76} />
                <View style={local.camera}>
                  <Icon name="camera" size={16} />
                </View>
              </Pressable>
              <Field
                label="Título do produto"
                placeholder="Ex.: Mini Jesus"
                value={vm.form.title}
                onChangeText={(v) => vm.update("title", v)}
                maxLength={100}
              />
            </View>
            <Text style={[s.small, { marginTop: -12 }]}>
              {vm.photoBusy
                ? "Copiando foto…"
                : "Toque na foto para adicionar ou substituir."}
            </Text>
            <Section title="Impressão" icon="cpu">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Selecionar filamento"
                accessibilityState={{ expanded: selecting }}
                onPress={() => setSelecting(!selecting)}
                style={[s.card, { padding: 12, gap: 5 }]}
              >
                <Text style={s.small}>Filamento</Text>
                <View style={s.between}>
                  <View style={[s.row, { flex: 1 }]}>
                    {vm.snapshot && (
                      <View
                        style={[
                          local.dot,
                          { backgroundColor: vm.snapshot.filament.colorHex },
                        ]}
                      />
                    )}
                    <Text style={[s.text, { flex: 1 }]}>
                      {vm.snapshot
                        ? `${vm.snapshot.filament.type} · ${vm.snapshot.filament.color}`
                        : "Selecione um filamento"}
                    </Text>
                  </View>
                  <Icon
                    name={selecting ? "chevron-up" : "chevron-down"}
                    size={16}
                  />
                </View>
              </Pressable>
              {selecting && (
                <View style={s.card}>
                  <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled>
                    {vm.filaments.map((f) => (
                      <Pressable
                        key={f.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Selecionar ${f.type} ${f.color}`}
                        onPress={() => {
                          vm.selectFilament(f);
                          setSelecting(false);
                        }}
                        style={[s.between, { padding: 14 }]}
                      >
                        <View style={s.row}>
                          <View
                            style={[local.dot, { backgroundColor: f.colorHex }]}
                          />
                          <Text style={s.text}>
                            {f.type} · {f.color}
                          </Text>
                        </View>
                        <Text style={s.small}>{money(f.pricePerKg)}/kg</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
              {!vm.filaments.length && (
                <Button
                  title="Cadastrar filamento"
                  secondary
                  onPress={() => router.replace("/filamentos")}
                />
              )}
              <View style={s.row}>
                {timeFields("print")}
                <Field
                  label="Filamento usado"
                  suffix="g"
                  keyboardType="decimal-pad"
                  placeholder="0"
                  value={vm.form.grams}
                  onChangeText={(v) => vm.update("grams", v)}
                />
              </View>
            </Section>
            <View style={s.divider} />
            <Section title="Acabamento e extras" icon="star">
              <View style={s.row}>
                {timeFields("finish")}
                <Field
                  label="Custo adicional"
                  prefix="R$"
                  value={vm.form.additional}
                  onChangeText={(v) => vm.update("additional", v)}
                  keyboardType="decimal-pad"
                />
              </View>
              <Field
                label="Observação do custo adicional"
                placeholder="Ex.: Embalagem de papel kraft"
                value={vm.form.additionalNote}
                onChangeText={(v) => vm.update("additionalNote", v)}
                multiline
                maxLength={500}
              />
            </Section>
            {vm.existing && (
              <View style={{ gap: 10 }}>
                <Notice
                  text={
                    vm.recalculated
                      ? "Custos atualizados com os parâmetros atuais. Salve o produto para confirmar."
                      : "Este produto usa os custos salvos no cadastro. Você pode recalcular com os valores atuais."
                  }
                />
                <Button
                  title="Recalcular com valores atuais"
                  icon="refresh-cw"
                  secondary
                  onPress={vm.recalculate}
                />
              </View>
            )}
          </>
        ) : (
          <>
            <View style={s.row}>
              <Photo photo={vm.form.photo} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[s.title, { fontSize: 25 }]}>{vm.form.title}</Text>
                <Text style={s.small}>
                  {duration(
                    (Number(vm.form.printHours) || 0) * 60 +
                      (Number(vm.form.printMinutes) || 0),
                  )}{" "}
                  · {vm.form.grams} g de {vm.snapshot?.filament.type}
                </Text>
              </View>
            </View>
            <View style={[s.card, { padding: 16, gap: 15 }]}>
              <Text style={s.section}>Composição do custo</Text>
              {[
                ["Filamento", c?.filament],
                ["Uso da impressora", c?.printing],
                ["Acabamento", c?.finishing],
                ["Custo adicional", c?.additional],
              ].map(([label, value]) => (
                <View key={String(label)} style={s.between}>
                  <Text style={s.subtitle}>{label}</Text>
                  <Text style={s.text}>{money(Number(value ?? 0))}</Text>
                </View>
              ))}
              <View style={s.divider} />
              <View style={s.between}>
                <Text
                  style={[s.bold, { fontFamily: fonts.bold, fontSize: 14 }]}
                >
                  Custo total por peça
                </Text>
                <Text style={[s.section, { color: colors.primary }]}>
                  {money(c?.total ?? 0)}
                </Text>
              </View>
            </View>
            <Field
              label="Preço de venda"
              prefix="R$"
              value={vm.form.salePrice}
              onChangeText={(v) => vm.update("salePrice", v)}
              keyboardType="decimal-pad"
              placeholder="Opcional"
            />
            <View style={[s.between, { alignItems: "flex-start" }]}>
              <Text style={[s.small, { flex: 1 }]}>
                Preço sugerido para margem de{" "}
                {decimal(
                  vm.snapshot?.settings.margin ?? 0,
                  (vm.snapshot?.settings.margin ?? 0) % 1 ? 1 : 0,
                )}
                %
              </Text>
              <Text
                style={[
                  s.small,
                  { color: colors.primary, fontFamily: fonts.bold },
                ]}
              >
                {money(c?.suggested ?? 0)}
              </Text>
            </View>
            <View
              style={[
                local.profitPanel,
                loss && { backgroundColor: "#702F3A" },
              ]}
            >
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={local.profitLabel}>
                  {loss ? "Prejuízo por peça" : "Lucro por peça"}
                </Text>
                <Text style={local.profitValue}>
                  {c?.profit === undefined ? "—" : money(Math.abs(c.profit))}
                </Text>
              </View>
              <View style={{ width: 1, backgroundColor: "#FFFFFF40" }} />
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={local.profitLabel}>Margem de lucro</Text>
                <Text style={local.profitValue}>
                  {c?.margin === undefined ? "—" : `${decimal(c.margin, 1)}%`}
                </Text>
              </View>
            </View>
            {loss && (
              <Notice
                error
                text="O preço de venda está abaixo do custo. Esta peça terá prejuízo."
              />
            )}
            <Text style={s.small}>
              O preço sugerido é uma referência. Escolha seu preço ou deixe em
              branco para salvar apenas o orçamento. O estoque permanece igual.
            </Text>
          </>
        )}
        <Notice text={vm.error} error />
      </Content>
    </Screen>
  );
}
const local = StyleSheet.create({
  camera: {
    position: "absolute",
    right: -2,
    bottom: -2,
    padding: 6,
    borderRadius: 10,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#BFAFC3",
  },
  profitPanel: {
    backgroundColor: colors.dark,
    borderRadius: 15,
    padding: 18,
    flexDirection: "row",
    gap: 15,
  },
  profitLabel: { fontFamily: fonts.regular, color: "#DACCE1", fontSize: 12 },
  profitValue: { fontFamily: fonts.heavy, color: colors.paper, fontSize: 26 },
});
