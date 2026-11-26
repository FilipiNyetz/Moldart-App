import React from "react";
import { Text, TextInput, View } from "react-native";
import { useSettingsEditor } from "../viewmodels/useSettingsEditor";
import type { Settings } from "../models/types";
import { inputMoney, money, parseNumber } from "../models/calculations";
import {
  BrandHeader,
  Button,
  Content,
  Notice,
  Screen,
  Section,
} from "./components/ui";
import { colors, fonts, styles as s } from "./theme";

export default function SettingsScreen() {
  const vm = useSettingsEditor();
  function row(label: string, key: keyof Settings, unit: string, last = false) {
    return (
      <View
        key={key}
        style={[
          s.between,
          {
            minHeight: 54,
            paddingHorizontal: 13,
            borderBottomWidth: last ? 0 : 1,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[s.text, { flex: 1, fontSize: 14 }]}>{label}</Text>
        <View
          style={[
            s.row,
            {
              gap: 2,
              borderWidth: 1,
              borderColor: "#E5D0F0",
              backgroundColor: "#F5EDF9",
              paddingHorizontal: 8,
              borderRadius: 9,
            },
          ]}
        >
          {unit !== "%" && (
            <Text
              style={{
                color: colors.primary,
                fontFamily: fonts.bold,
                fontSize: 12,
              }}
            >
              R$
            </Text>
          )}
          <TextInput
            accessibilityLabel={label}
            value={vm.form[key]}
            onChangeText={(text) => vm.update(key, text)}
            keyboardType="decimal-pad"
            onBlur={() => {
              const value = parseNumber(vm.form[key]);
              if (key !== "margin" && value !== undefined)
                vm.update(key, inputMoney(value));
            }}
            selectTextOnFocus
            style={{
              color: colors.primary,
              fontFamily: fonts.bold,
              fontSize: 13,
              paddingVertical: 8,
              width: Math.max(30, Math.min(90, vm.form[key].length * 8)),
              maxWidth: 90,
              textAlign: "right",
            }}
          />
          <Text
            style={{
              color: colors.primary,
              fontFamily: fonts.bold,
              fontSize: 12,
            }}
          >
            {unit}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <Screen>
      <Content>
        <BrandHeader />
        <View style={{ gap: 5 }}>
          <Text style={s.title}>Configurações</Text>
          <Text style={s.subtitle}>Parâmetros para calcular seus custos.</Text>
        </View>
        <Section title="Impressora · Kobra X" icon="cpu">
          <View style={s.card}>
            {row("Energia", "energy", "/h")}
            {row("Depreciação", "depreciation", "/h")}
            {row("Manutenção", "maintenance", "/h", true)}
          </View>
          <View style={s.between}>
            <Text style={s.small}>Custo por hora da impressora</Text>
            <Text
              style={[
                s.small,
                { fontFamily: fonts.bold, color: colors.primary },
              ]}
            >
              {money(vm.hourly)}/h
            </Text>
          </View>
        </Section>
        <Section title="Mão de obra e extras" icon="star">
          <View style={s.card}>
            {row("Hora de acabamento", "labor", "/h")}
            {row("Custo adicional padrão", "additional", "", true)}
          </View>
        </Section>
        <Section title="Precificação" icon="dollar-sign">
          <View style={s.card}>
            {row("Margem desejada", "margin", "%", true)}
          </View>
        </Section>
        <Notice text={vm.error} error />
        <Notice text={vm.message} />
        <Button
          title="Salvar configurações"
          icon="check"
          busy={vm.busy}
          onPress={vm.save}
        />
        <Text style={s.small}>
          Os novos parâmetros serão usados nos próximos produtos. Para atualizar
          uma peça cadastrada, abra o produto, toque em recalcular e salve.
        </Text>
      </Content>
    </Screen>
  );
}
