import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";

type Props = {
  message: string;
  type?: "success" | "error" | "info";
};

const toneStyles = {
  success: {
    backgroundColor: theme.colors.secondary.main,
    icon: "checkmark-circle" as const,
    iconColor: "#fff",
  },
  error: {
    backgroundColor: theme.colors.semantic.error.main,
    icon: "alert-circle" as const,
    iconColor: "#fff",
  },
  info: {
    backgroundColor: theme.colors.neutral[900],
    icon: "information-circle" as const,
    iconColor: "#fff",
  },
};

export default function Toast({ message, type = "info" }: Props) {
  const tone = toneStyles[type];

  return (
    <View style={[styles.toast, { backgroundColor: tone.backgroundColor }]}>
      <Ionicons name={tone.icon} size={18} color={tone.iconColor} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: theme.spacing.xl,
    minHeight: 54,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    ...theme.shadows.lg,
  },
  message: {
    flex: 1,
    color: "#fff",
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
  },
});
