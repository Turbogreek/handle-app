import React from "react";
import { Stack } from "expo-router";
import { theme } from "../../constants/theme";

export default function RecipesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerShadowVisible: false,
        headerTintColor: theme.colors.neutral[900],
        headerStyle: {
          backgroundColor: "#fff",
        },
        headerTitleStyle: {
          fontWeight: "700",
          color: theme.colors.neutral[900],
        },
        contentStyle: {
          backgroundColor: theme.colors.neutral[50],
        },
      }}
    />
  );
}
