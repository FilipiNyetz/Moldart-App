import React from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { colors, fonts, styles as s } from "../theme";
import { inputMoney, parseNumber } from "../../models/calculations";
import { photoSource } from "../../services/photos";

export type IconName = React.ComponentProps<typeof Feather>["name"];
export function Icon({
  name,
  color = colors.primary,
  size = 18,
}: {
  name: IconName;
  color?: string;
  size?: number;
}) {
  return (
    <Feather
      name={name}
      size={size}
      color={color}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
export function Button({
  title,
  onPress,
  icon,
  secondary,
  busy,
  disabled,
  compact,
}: {
  title: string;
  onPress(): void;
  icon?: IconName;
  secondary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        secondary && ui.secondary,
        compact && { minHeight: 42, paddingHorizontal: 13 },
        (pressed || disabled || busy) && { opacity: 0.65 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? colors.primary : "#FFFFFF"} />
      ) : icon ? (
        <Icon
          name={icon}
          color={secondary ? colors.primary : "#FFFFFF"}
          size={16}
        />
      ) : null}
      <Text
        style={[
          ui.buttonText,
          secondary && { color: colors.primary },
          compact && { fontSize: 13 },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  suffix,
  prefix,
  ...props
}: TextInputProps & { label: string; suffix?: string; prefix?: string }) {
  return (
    <View style={[ui.field, props.multiline && { minHeight: 78 }]}>
      <Text style={ui.label}>{label}</Text>
      <View style={s.row}>
        {prefix && <Text style={s.text}>{prefix}</Text>}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          selectTextOnFocus
          {...props}
          onBlur={(event) => {
            props.onBlur?.(event);
            const value = parseNumber(String(props.value ?? ""));
            if (prefix === "R$" && value !== undefined)
              props.onChangeText?.(inputMoney(value));
          }}
          style={[ui.input, props.style]}
        />
        {suffix && <Text style={s.small}>{suffix}</Text>}
      </View>
    </View>
  );
}
export function Section({
  title,
  icon,
  children,
}: React.PropsWithChildren<{ title: string; icon?: IconName }>) {
  return (
    <View style={{ gap: 12 }}>
      <View style={s.row}>
        {icon && <Icon name={icon} />}
        <Text style={s.section}>{title}</Text>
      </View>
      {children}
    </View>
  );
}
export function Notice({
  text,
  error = false,
}: {
  text?: string;
  error?: boolean;
}) {
  if (!text) return null;
  return (
    <View
      accessibilityRole={error ? "alert" : "text"}
      accessibilityLiveRegion="polite"
      style={[ui.notice, error && { backgroundColor: colors.dangerPale }]}
    >
      <Icon
        name={error ? "alert-circle" : "info"}
        color={error ? colors.danger : colors.primary}
        size={16}
      />
      <Text
        style={[
          s.small,
          { flex: 1, color: error ? colors.danger : colors.primary },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}
export function Photo({ photo, size = 64 }: { photo?: string; size?: number }) {
  const source = photoSource(photo);
  const [failedPhoto, setFailedPhoto] = React.useState<string>();
  return source && failedPhoto !== photo ? (
    <Image
      source={source}
      accessibilityLabel="Foto do produto"
      onError={() => setFailedPhoto(photo)}
      style={{ width: size, height: size, borderRadius: 12 }}
    />
  ) : (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        backgroundColor: colors.pale,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name="box" size={28} />
    </View>
  );
}
export function BrandHeader({
  action,
  onAction,
}: {
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.between}>
      <View style={s.row}>
        <Image
          source={require("../../../assets/images/moldart-logo.png")}
          accessibilityLabel="Moldart"
          style={{ width: 58, height: 40 }}
          resizeMode="contain"
        />
        <View
          style={{ width: 1, height: 22, backgroundColor: colors.border }}
        />
        <Text style={[s.small, { fontSize: 11 }]}>Custos 3D</Text>
      </View>
      {action && onAction && (
        <Button compact title={action} icon="plus" onPress={onAction} />
      )}
    </View>
  );
}
export function Screen({
  children,
  footer,
  editor = false,
}: React.PropsWithChildren<{ footer?: React.ReactNode; editor?: boolean }>) {
  return (
    <SafeAreaView style={s.screen} edges={editor ? ["top", "bottom"] : ["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {children}
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Content({ children }: React.PropsWithChildren) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.content}
    >
      {children}
    </ScrollView>
  );
}
const ui = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 13,
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  secondary: { backgroundColor: colors.pale },
  buttonText: { color: "#FFFFFF", fontFamily: fonts.bold, fontSize: 15 },
  field: {
    flex: 1,
    minHeight: 64,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 9,
    justifyContent: "center",
    gap: 3,
  },
  label: { fontFamily: fonts.regular, color: colors.muted, fontSize: 11 },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.regular,
    color: colors.ink,
    fontSize: 15,
    paddingVertical: 3,
    paddingHorizontal: 0,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.pale,
  },
});
