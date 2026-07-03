import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import RecipeForm from "../../components/recipes/RecipeForm";
import Toast from "../../components/ui/Toast";
import { theme } from "../../constants/theme";
import { useAuth } from "../../lib/hooks/useAuth";
import { createRecipe } from "../../lib/hooks/useRecipeMutations";
import { t } from "../../lib/i18n";
import type { RecipeFormData } from "../../lib/schemas/recipe.schema";

type ToastState = {
  message: string;
  type: "success" | "error" | "info";
};

export default function CreateRecipe() {
  const router = useRouter();
  const { user, isAdmin, isSupabaseUser } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  const [toast, setToast] = React.useState<ToastState | null>(null);

  const modeNotice = isAdmin
    ? {
        title: t("recipes.create.adminNoticeTitle"),
        body: t("recipes.create.adminNoticeBody"),
      }
    : isSupabaseUser
      ? {
          title: t("recipes.create.accountNoticeTitle"),
          body: t("recipes.create.accountNoticeBody"),
        }
      : undefined;

  React.useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  const handleSubmit = async (data: RecipeFormData) => {
    if (!user) {
      setToast({
        message: t("recipes.create.loginRequired"),
        type: "error",
      });
      return;
    }

    setIsLoading(true);

    try {
      const recipeId = await createRecipe(data, user.id);
      router.replace(`/recipes/${recipeId}`);
    } catch {
      setToast({
        message: t("recipes.create.saveError"),
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: t("recipes.create.title") }} />
      <View style={styles.container}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <RecipeForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              submitLabel={t("recipes.create.submit")}
              manualImageUrlEnabled={isAdmin}
              manualImageUrlHint={t("recipes.create.manualImageHint")}
              modeNotice={modeNotice}
            />
          </ScrollView>
        </KeyboardAvoidingView>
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
  },
});
