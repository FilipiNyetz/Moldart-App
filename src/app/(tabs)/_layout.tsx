import React from "react";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { Icon, type IconName } from "../../views/components/ui";
import { colors, fonts } from "../../views/theme";

export default function TabLayout() {
  const tabIcon = (name: IconName, focused: boolean) => (
    <View
      style={{
        width: 48,
        height: 29,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: focused ? colors.pale : "transparent",
      }}
    >
      <Icon
        name={name}
        color={focused ? colors.primary : colors.muted}
        size={20}
      />
    </View>
  );
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.border,
          minHeight: 72,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.regular,
          fontSize: 11,
          marginTop: 3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Produtos",
          tabBarAccessibilityLabel: "Produtos",
          tabBarIcon: ({ focused }) => tabIcon("box", focused),
        }}
      />
      <Tabs.Screen
        name="filamentos"
        options={{
          title: "Filamentos",
          tabBarAccessibilityLabel: "Filamentos",
          tabBarIcon: ({ focused }) => tabIcon("disc", focused),
        }}
      />
      <Tabs.Screen
        name="configuracoes"
        options={{
          title: "Configurações",
          tabBarAccessibilityLabel: "Configurações",
          tabBarIcon: ({ focused }) => tabIcon("settings", focused),
        }}
      />
    </Tabs>
  );
}
