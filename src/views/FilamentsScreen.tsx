import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../viewmodels/AppProvider";
import {
  colorOptions,
  useFilamentEditor,
} from "../viewmodels/useFilamentEditor";
import type { Filament } from "../models/types";
import { decimal, money } from "../models/calculations";
import {
  BrandHeader,
  Button,
  Content,
  Field,
  Icon,
  Notice,
  Screen,
} from "./components/ui";
import { colors, styles as s } from "./theme";

export function Spool({ color }: { color: string }) {
  return (
    <View
      style={{
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 4,
        borderColor: colors.dark,
        backgroundColor: color,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderWidth: 1,
          borderColor: colors.muted,
          borderRadius: 20,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: 21,
            height: 21,
            backgroundColor: colors.paper,
            borderRadius: 15,
            borderWidth: 5,
            borderColor: colors.dark,
          }}
        />
      </View>
    </View>
  );
}
function FilamentSheet({
  filament,
  onClose,
}: {
  filament?: Filament;
  onClose(): void;
}) {
  const vm = useFilamentEditor(filament);
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!vm.busy) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={local.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel="Fechar cadastro de filamento"
          onPress={() => !vm.busy && onClose()}
        />
        <View
          style={[local.sheet, { paddingBottom: Math.max(insets.bottom, 20) }]}
        >
          <View style={local.handle} />
          <View
            style={[s.between, { paddingHorizontal: 22, marginBottom: 16 }]}
          >
            <Text style={[s.title, { fontSize: 27 }]}>
              {filament ? "Editar filamento" : "Novo filamento"}
            </Text>
            <Pressable
              disabled={vm.busy}
              accessibilityRole="button"
              accessibilityLabel="Fechar"
              onPress={onClose}
              style={[s.iconButton, s.card]}
            >
              <Icon name="x" color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 22,
              gap: 12,
              paddingBottom: 20,
            }}
          >
            <Field
              label="Tipo de filamento"
              value={vm.form.type}
              onChangeText={(text) => vm.update("type", text)}
              placeholder="Ex.: PLA, PETG, ABS"
              autoCapitalize="characters"
              maxLength={40}
            />
            <Field
              label="Cor"
              value={vm.form.color}
              onChangeText={(text) => vm.update("color", text)}
              placeholder="Nome da cor"
              maxLength={50}
            />
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {colorOptions.map((color) => (
                <Pressable
                  key={color.name}
                  accessibilityRole="button"
                  accessibilityLabel={`Cor ${color.name}`}
                  accessibilityState={{
                    selected: vm.form.colorHex === color.hex,
                  }}
                  onPress={() => {
                    vm.update("colorHex", color.hex);
                    vm.update("color", color.name);
                  }}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    borderWidth: vm.form.colorHex === color.hex ? 2 : 1,
                    borderColor:
                      vm.form.colorHex === color.hex
                        ? colors.primary
                        : colors.border,
                    padding: 4,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      borderRadius: 20,
                      backgroundColor: color.hex,
                    }}
                  />
                </Pressable>
              ))}
            </View>
            <View style={s.row}>
              <Field
                label="Valor por quilo"
                prefix="R$"
                value={vm.form.price}
                onChangeText={(text) => vm.update("price", text)}
                keyboardType="decimal-pad"
                placeholder="0,00"
              />
              <Field
                label="Quantidade atual"
                suffix="g"
                value={vm.form.stock}
                onChangeText={(text) => vm.update("stock", text)}
                keyboardType="decimal-pad"
              />
            </View>
            <Text style={s.small}>
              O estoque é ajustado manualmente. Orçar ou recalcular produtos não
              altera esse saldo.
            </Text>
            <Notice text={vm.error} error />
            <Button
              title="Salvar filamento"
              icon="check"
              busy={vm.busy}
              onPress={async () => {
                if (await vm.save()) onClose();
              }}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export default function FilamentsScreen() {
  const { data } = useAppStore();
  const [editor, setEditor] = useState<{ filament?: Filament }>();
  return (
    <Screen>
      <Content>
        <BrandHeader action="Novo filamento" onAction={() => setEditor({})} />
        <View style={{ gap: 5 }}>
          <Text style={s.title}>Filamentos</Text>
          <Text style={s.subtitle}>Estoque e preço por quilo.</Text>
        </View>
        <View style={{ gap: 12, marginTop: 8 }}>
          {data!.filaments.map((filament) => (
            <Pressable
              key={filament.id}
              accessibilityRole="button"
              accessibilityLabel={`Editar ${filament.type} ${filament.color}`}
              onPress={() => setEditor({ filament })}
              style={({ pressed }) => [
                s.card,
                s.row,
                { padding: 17, gap: 15, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Spool color={filament.colorHex} />
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={s.section}>
                  {filament.type} · {filament.color}
                </Text>
                <Text style={s.small}>{money(filament.pricePerKg)}/kg</Text>
                <Text style={[s.text, { fontSize: 13 }]}>
                  {decimal(
                    filament.stockGrams,
                    filament.stockGrams % 1 ? 1 : 0,
                  )}{" "}
                  g em estoque
                </Text>
              </View>
              <Icon name="chevron-right" size={17} />
            </Pressable>
          ))}
          {!data!.filaments.length && (
            <Notice text="Cadastre seu primeiro filamento para começar a calcular produtos." />
          )}
        </View>
      </Content>
      {editor && (
        <FilamentSheet
          filament={editor.filament}
          onClose={() => setEditor(undefined)}
        />
      )}
    </Screen>
  );
}
const local = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#211A2266",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.background,
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 3,
    backgroundColor: "#D4C2DC",
    alignSelf: "center",
    marginVertical: 10,
  },
});
