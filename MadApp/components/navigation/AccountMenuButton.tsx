import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";
import { useAuth } from "../../lib/hooks/useAuth";
import { t } from "../../lib/i18n";

export default function AccountMenuButton() {
  const router = useRouter();
  const { isAdmin, isSupabaseUser, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        style={styles.profileIconButton}
        activeOpacity={0.85}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t("recipes.admin.accountTitle")}
      >
        <View style={styles.profileIconWrap}>
          <Ionicons
            name="person-circle-outline"
            size={22}
            color={theme.colors.neutral[700]}
          />
          {isAdmin ? <View style={styles.profileBadge} /> : null}
        </View>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>
              {isAdmin ? t("recipes.admin.title") : t("recipes.admin.accountTitle")}
            </Text>
            <Text style={styles.accountBody}>
              {isAdmin
                ? t("recipes.admin.localBody")
                : t("recipes.admin.realBody")}
            </Text>

            {isSupabaseUser ? (
              <TouchableOpacity
                style={styles.accountPrimaryButton}
                onPress={() => {
                  setOpen(false);
                  router.push("/profile");
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.accountPrimaryButtonText}>
                  {t("recipes.admin.profile")}
                </Text>
              </TouchableOpacity>
            ) : null}

            {isAdmin ? (
              <TouchableOpacity
                style={styles.accountPrimaryButton}
                onPress={async () => {
                  setOpen(false);
                  await signOut();
                  router.replace("/login");
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.accountPrimaryButtonText}>
                  {t("recipes.admin.switchAccount")}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              style={styles.sheetItem}
              onPress={async () => {
                setOpen(false);
                await signOut();
                router.replace("/login");
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.sheetItemText}>{t("recipes.admin.logout")}</Text>
              <Ionicons
                name="log-out-outline"
                size={18}
                color={theme.colors.neutral[700]}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setOpen(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.cancelText}>{t("common.cancel")}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  profileIconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  profileIconWrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  profileBadge: {
    position: "absolute",
    top: 1,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary.main,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.42)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[200],
    alignSelf: "center",
    marginBottom: theme.spacing.md,
  },
  sheetTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: "800",
    color: theme.colors.neutral[900],
    marginBottom: theme.spacing.md,
  },
  accountBody: {
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
    marginBottom: theme.spacing.md,
  },
  accountPrimaryButton: {
    minHeight: 50,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary.main,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
  },
  accountPrimaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  sheetItem: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.neutral[50],
    marginBottom: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetItemText: {
    color: theme.colors.neutral[800],
    fontWeight: "600",
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginTop: theme.spacing.xs,
  },
  cancelText: {
    color: theme.colors.neutral[700],
    fontWeight: "700",
  },
});
