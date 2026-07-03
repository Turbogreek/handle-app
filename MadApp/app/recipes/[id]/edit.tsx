import React, { useMemo } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import RecipeForm from "../../../components/recipes/RecipeForm";
import Toast from "../../../components/ui/Toast";
import { theme } from "../../../constants/theme";
import { useAuth } from "../../../lib/hooks/useAuth";
import {
  deleteRecipe,
  updateRecipe,
} from "../../../lib/hooks/useRecipeMutations";
import { useRecipe } from "../../../lib/hooks/useRecipes";
import { t } from "../../../lib/i18n";
import type { RecipeFormData } from "../../../lib/schemas/recipe.schema";

type ToastState = {
  message: string;
  type: "success" | "error" | "info";
};

export default function EditRecipeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isAdmin, isSupabaseUser } = useAuth();
  const { recipe, loading } = useRecipe(id ?? "");
  const [isLoading, setIsLoading] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const canEditRecipe = !!recipe && !!user && recipe.user_id === user.id;

  const modeNotice = isAdmin
    ? {
        title: t("recipes.edit.adminNoticeTitle"),
        body: t("recipes.edit.adminNoticeBody"),
      }
    : isSupabaseUser
      ? {
          title: t("recipes.edit.accountNoticeTitle"),
          body: t("recipes.edit.accountNoticeBody"),
        }
      : undefined;

  const initialData = useMemo<RecipeFormData | undefined>(() => {
    if (!recipe) {
      return undefined;
    }

    return {
      title: recipe.title,
      description: recipe.description ?? undefined,
      image: recipe.image_url
        ? {
            uri: recipe.image_url,
          }
        : undefined,
      is_public: recipe.is_public,
      prep_time_min: recipe.prep_time_min ?? undefined,
      servings: recipe.servings ?? 1,
      ingredients: recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        amount: ingredient.amount ?? undefined,
        unit: ingredient.unit ?? undefined,
      })),
      steps: recipe.steps.map((step) => ({
        description: step.description,
        timer_seconds: step.timer_seconds ?? undefined,
      })),
      tags: recipe.tags.map((tag) => tag.tag),
    };
  }, [recipe]);

  React.useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  const handleSubmit = async (data: RecipeFormData) => {
    if (!id) {
      return;
    }

    if (!user) {
      setToast({
        message: t("recipes.edit.loginRequiredSave"),
        type: "error",
      });
      return;
    }

    setIsLoading(true);

    try {
      await updateRecipe(id, data, user.id);
      router.back();
    } catch {
      setToast({
        message: t("recipes.edit.saveError"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) {
      return;
    }

    if (!user) {
      setToast({
        message: t("recipes.edit.loginRequiredDelete"),
        type: "error",
      });
      return;
    }

    setIsLoading(true);

    try {
      await deleteRecipe(id, user.id);
      router.replace("/");
    } catch {
      setToast({
        message: t("recipes.edit.deleteError"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t("recipes.edit.title"),
          headerRight: () =>
            canEditRecipe ? (
              <TouchableOpacity
                onPress={() => setDeleteConfirmOpen(true)}
                disabled={isLoading}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={theme.colors.semantic.error.main}
                />
              </TouchableOpacity>
            ) : null,
        }}
      />
      <View style={styles.container}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {loading || !recipe ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={theme.colors.primary.main} />
              <Text style={styles.loadingText}>{t("recipes.edit.loading")}</Text>
            </View>
          ) : !canEditRecipe ? (
            <View style={styles.blockedWrap}>
              <View style={styles.blockedCard}>
                <Ionicons
                  name="lock-closed-outline"
                  size={24}
                  color={theme.colors.secondary.dark}
                />
                <Text style={styles.blockedTitle}>
                  {t("recipes.edit.blockedTitle")}
                </Text>
                <Text style={styles.blockedBody}>
                  {t("recipes.edit.blockedBody")}
                </Text>
                <TouchableOpacity
                  style={styles.blockedButton}
                  onPress={() => router.back()}
                  activeOpacity={0.9}
                >
                  <Text style={styles.blockedButtonText}>{t("common.back")}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <RecipeForm
                initialData={initialData}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                submitLabel={t("recipes.edit.submit")}
                manualImageUrlEnabled={isAdmin}
                manualImageUrlHint={t("recipes.edit.manualImageHint")}
                imageHelpText={
                  recipe.image_url ? t("recipes.edit.imageHelp") : undefined
                }
                modeNotice={modeNotice}
              />
            </ScrollView>
          )}
        </KeyboardAvoidingView>

        {toast ? <Toast message={toast.message} type={toast.type} /> : null}

        <Modal
          visible={deleteConfirmOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setDeleteConfirmOpen(false)}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setDeleteConfirmOpen(false)}
          >
            <Pressable style={styles.confirmCard} onPress={() => undefined}>
              <Text style={styles.confirmTitle}>{t("recipes.edit.deleteTitle")}</Text>
              <Text style={styles.confirmBody}>{t("recipes.edit.deleteBody")}</Text>

              <TouchableOpacity
                style={[
                  styles.confirmDeleteButton,
                  isLoading ? styles.confirmButtonDisabled : null,
                ]}
                onPress={async () => {
                  setDeleteConfirmOpen(false);
                  await handleDelete();
                }}
                disabled={isLoading}
                activeOpacity={0.9}
              >
                <Text style={styles.confirmDeleteButtonText}>
                  {isLoading
                    ? t("recipes.edit.deleting")
                    : t("recipes.edit.confirmDelete")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmCancelButton}
                onPress={() => setDeleteConfirmOpen(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.confirmCancelButtonText}>
                  {t("common.cancel")}
                </Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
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
  blockedWrap: {
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.md,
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
  blockedButton: {
    marginTop: theme.spacing.lg,
    minHeight: 48,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary.main,
    alignItems: "center",
    justifyContent: "center",
  },
  blockedButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.42)",
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  confirmCard: {
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.xl,
  },
  confirmTitle: {
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.lg,
    fontWeight: "800",
  },
  confirmBody: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  confirmDeleteButton: {
    marginTop: theme.spacing.lg,
    minHeight: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.semantic.error.main,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmDeleteButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  confirmCancelButton: {
    marginTop: theme.spacing.sm,
    minHeight: 46,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: "#fff",
  },
  confirmCancelButtonText: {
    color: theme.colors.neutral[800],
    fontWeight: "700",
  },
});
