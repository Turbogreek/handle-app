import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Toast from "../components/ui/Toast";
import { theme } from "../constants/theme";
import { useAuth } from "../lib/hooks/useAuth";
import { t } from "../lib/i18n";
import { supabase } from "../lib/supabase";

type ProfileRow = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

type ToastState = {
  message: string;
  type: "success" | "error" | "info";
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAdmin, isSupabaseUser, signOut } = useAuth();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    async function loadProfile() {
      if (!user?.id || !isSupabaseUser) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const { data, error } = await (supabase
        .from("profiles") as any)
        .select("id, full_name, avatar_url, created_at, updated_at")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        setToast({
          message: t("profile.loadError"),
          type: "error",
        });
        setLoading(false);
        return;
      }

      if (data) {
        setProfile(data as ProfileRow);
        setFullName(data.full_name ?? "");
      } else {
        setProfile(null);
        setFullName("");
      }

      setLoading(false);
    }

    loadProfile();
  }, [isSupabaseUser, user?.id]);

  const saveProfile = async () => {
    if (!user?.id || !isSupabaseUser) {
      return;
    }

    setSaving(true);

    const payload = {
      id: user.id,
      full_name: fullName.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await (supabase
      .from("profiles") as any)
      .upsert(payload)
      .select("id, full_name, avatar_url, created_at, updated_at")
      .single();

    if (error) {
      setToast({
        message: t("profile.saveError"),
        type: "error",
      });
      setSaving(false);
      return;
    }

    setProfile(data as ProfileRow);
    setFullName(data.full_name ?? "");
    setToast({
      message: t("profile.saved"),
      type: "success",
    });
    setSaving(false);
  };

  return (
    <>
      <Stack.Screen options={{ title: t("profile.title") }} />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={theme.colors.secondary.main} />
            <Text style={styles.loadingText}>{t("profile.loading")}</Text>
          </View>
        ) : isAdmin ? (
          <View style={styles.centerWrap}>
            <View style={styles.blockedCard}>
              <Ionicons
                name="flask-outline"
                size={26}
                color={theme.colors.secondary.dark}
              />
              <Text style={styles.blockedTitle}>{t("profile.adminBlockedTitle")}</Text>
              <Text style={styles.blockedBody}>
                {t("profile.adminBlockedBody")}
              </Text>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.back()}
                activeOpacity={0.9}
              >
                <Text style={styles.primaryButtonText}>{t("common.back")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.heroCard}>
                <View style={styles.avatarCircle}>
                  <Ionicons
                    name="person-outline"
                    size={28}
                    color={theme.colors.secondary.dark}
                  />
                </View>
                <Text style={styles.heroTitle}>
                  {fullName.trim() || user?.email || t("profile.fallbackTitle")}
                </Text>
                <Text style={styles.heroBody}>
                  {t("profile.heroBody")}
                </Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.label}>{t("profile.email")}</Text>
                <View style={styles.readonlyField}>
                  <Text style={styles.readonlyText}>{user?.email ?? "-"}</Text>
                </View>

                <Text style={styles.label}>{t("profile.fullName")}</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t("profile.namePlaceholder")}
                  placeholderTextColor={theme.colors.neutral[400]}
                  style={styles.input}
                />

                <Text style={styles.label}>{t("profile.createdAt")}</Text>
                <View style={styles.readonlyField}>
                  <Text style={styles.readonlyText}>
                    {profile?.created_at
                      ? formatDate(profile.created_at)
                      : t("profile.notSet")}
                  </Text>
                </View>

                <Text style={styles.label}>{t("profile.updatedAt")}</Text>
                <View style={styles.readonlyField}>
                  <Text style={styles.readonlyText}>
                    {profile?.updated_at
                      ? formatDate(profile.updated_at)
                      : t("profile.notSet")}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.primaryButton, saving ? styles.buttonDisabled : null]}
                  onPress={saveProfile}
                  disabled={saving}
                  activeOpacity={0.9}
                >
                  <Text style={styles.primaryButtonText}>
                    {saving ? t("profile.saving") : t("profile.save")}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={async () => {
                    await signOut();
                    router.replace("/login");
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.secondaryButtonText}>{t("recipes.admin.logout")}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}

        {toast ? <Toast message={toast.message} type={toast.type} /> : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral[50],
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing["3xl"],
    gap: theme.spacing.md,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: theme.spacing.md,
  },
  loadingText: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.base,
  },
  centerWrap: {
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.md,
  },
  heroCard: {
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.xl,
    alignItems: "center",
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.xl,
    fontWeight: "800",
    color: theme.colors.neutral[900],
    textAlign: "center",
  },
  heroBody: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    textAlign: "center",
    lineHeight: theme.typography.lineHeights.base,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.lg,
  },
  label: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "700",
  },
  input: {
    minHeight: 52,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    backgroundColor: "#fff",
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[900],
  },
  readonlyField: {
    minHeight: 52,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    backgroundColor: theme.colors.neutral[100],
    paddingHorizontal: theme.spacing.md,
    justifyContent: "center",
  },
  readonlyText: {
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.base,
  },
  blockedCard: {
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.xl,
    alignItems: "center",
  },
  blockedTitle: {
    marginTop: theme.spacing.md,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.lg,
    fontWeight: "700",
    textAlign: "center",
  },
  blockedBody: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.base,
    lineHeight: theme.typography.lineHeights.base,
    textAlign: "center",
  },
  primaryButton: {
    marginTop: theme.spacing.lg,
    minHeight: 52,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary.main,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: theme.typography.sizes.base,
  },
  secondaryButton: {
    marginTop: theme.spacing.sm,
    minHeight: 52,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  secondaryButtonText: {
    color: theme.colors.neutral[800],
    fontWeight: "700",
    fontSize: theme.typography.sizes.base,
  },
});
