import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Lato_400Regular } from "@expo-google-fonts/lato/400Regular";
import { Lato_700Bold } from "@expo-google-fonts/lato/700Bold";
import { Lato_900Black } from "@expo-google-fonts/lato/900Black";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useAppStore } from "../viewmodels/AppProvider";
import { Button, Notice } from "../views/components/ui";
import { colors, styles as s } from "../views/theme";

function AppContent() {
  const { data, error, reload } = useAppStore();
  if (!data)
    return (
      <View
        style={[
          s.screen,
          {
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            gap: 20,
          },
        ]}
      >
        {error ? (
          <>
            <Notice text={error} error />
            <Button title="Tentar novamente" onPress={reload} />
          </>
        ) : (
          <>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={s.small}>Abrindo seu ateliê…</Text>
          </>
        )}
      </View>
    );
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="produto"
        options={{ presentation: "modal", gestureEnabled: false }}
      />
    </Stack>
  );
}
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Lato_400Regular,
    Lato_700Bold,
    Lato_900Black,
  });
  if (!fontsLoaded && !fontError)
    return (
      <View style={[s.screen, { justifyContent: "center" }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}
