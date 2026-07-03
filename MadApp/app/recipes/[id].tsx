import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";
import { useAuth } from "../../lib/hooks/useAuth";
import { useRecipe } from "../../lib/hooks/useRecipes";
import { useSavedRecipe } from "../../lib/hooks/useSavedRecipe";
import { t } from "../../lib/i18n";

function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
}

function roundAmount(value: number) {
  return Math.round(value * 10) / 10;
}

export default function RecipeDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const { recipe, loading, error, refetch } = useRecipe(id ?? "");
  const {
    isSaved,
    isPinned,
    isStarred,
    canManageSavedRecipes,
    isMutating,
    toggleSave,
    togglePin,
    toggleStar,
  } = useSavedRecipe(recipe?.id ?? "", {
    isSaved: !!recipe?.saved?.is_saved,
    isPinned: !!recipe?.saved?.is_pinned,
    isStarred: !!recipe?.saved?.is_starred,
  });

  const originalServings = recipe?.servings ?? 1;
  const [servings, setServings] = useState<number>(originalServings);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(
    new Set(),
  );
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [activeTimerStepId, setActiveTimerStepId] = useState<string | null>(
    null,
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  useEffect(() => {
    setServings(originalServings);
    setCheckedIngredients(new Set());
    setCompletedSteps(new Set());
    setActiveTimerStepId(null);
    setRemainingSeconds(0);
  }, [originalServings, id]);

  useEffect(() => {
    if (!activeTimerStepId || remainingSeconds <= 0) {
      return undefined;
    }

    const interval = setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          setActiveTimerStepId(null);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTimerStepId, remainingSeconds]);

  const scale = useMemo(() => {
    if (!recipe || originalServings === 0) return 1;
    return servings / originalServings;
  }, [recipe, originalServings, servings]);

  const handleToggleIngredient = (ingredientId: string) => {
    setCheckedIngredients((current) => {
      const next = new Set(current);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  };

  const handleToggleStep = (stepId: string) => {
    setCompletedSteps((current) => {
      const next = new Set(current);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  const handleStartTimer = (stepId: string, timerSeconds: number) => {
    setActiveTimerStepId(stepId);
    setRemainingSeconds(timerSeconds);
  };

  const servingsLabel = recipe?.servings != null ? `${servings}` : "1";
  const canEdit = recipe?.user_id && user?.id === recipe.user_id;
  const placeholder = "https://via.placeholder.com/1200x800?text=MadApp";

  if (loading) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.loadingContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.loadingHero} />
        <View style={styles.loadingCard} />
        <View style={styles.loadingSection}>
          <View style={styles.loadingLineWide} />
          <View style={styles.loadingLine} />
          <View style={styles.loadingLine} />
        </View>
        <View style={styles.loadingSection}>
          <View style={styles.loadingLineWide} />
          <View style={styles.loadingLine} />
          <View style={styles.loadingLine} />
          <View style={styles.loadingLineShort} />
        </View>
      </ScrollView>
    );
  }

  if (error || !recipe) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t("recipes.detail.loadError")}</Text>
        <TouchableOpacity style={styles.errorButton} onPress={refetch}>
          <Text style={styles.errorButtonText}>{t("common.retry")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderIngredientAmount = (amount: number | null) => {
    if (amount == null) return "-";
    const scaled = roundAmount(amount * scale);
    return Number.isInteger(scaled) ? `${scaled}` : scaled.toFixed(1);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroContainer}>
        <ImageBackground
          source={{ uri: recipe.image_url ?? placeholder }}
          style={styles.heroImage}
          resizeMode="cover"
        >
          <View style={styles.imageOverlay} />
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.back()}
              activeOpacity={0.85}
            >
              <MaterialIcons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
            <View style={styles.rightButtons}>
              {canEdit ? (
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => router.push(`/recipes/${recipe.id}/edit`)}
                  activeOpacity={0.85}
                >
                  <MaterialIcons name="edit" size={20} color="#fff" />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.eyebrow}>{t("recipes.card.fallbackTag")}</Text>
            <Text style={styles.title}>{recipe.title}</Text>
          </View>
        </ImageBackground>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryTopRow}>
          <View style={styles.metaRow}>
            {recipe.prep_time_min != null ? (
              <View style={styles.metaChip}>
                <MaterialIcons
                  name="schedule"
                  size={16}
                  color={theme.colors.neutral[700]}
                />
                <Text style={styles.metaChipText}>
                  {t("recipes.card.prepTime", { minutes: recipe.prep_time_min })}
                </Text>
              </View>
            ) : null}
            <View style={styles.metaChip}>
              <MaterialIcons
                name="restaurant"
                size={16}
                color={theme.colors.neutral[700]}
              />
              <Text style={styles.metaChipText}>
                {t("recipes.card.servings", { count: servingsLabel })}
              </Text>
            </View>
          </View>
          {canManageSavedRecipes ? (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  isSaved && styles.actionButtonActive,
                  isMutating ? styles.actionButtonDisabled : null,
                ]}
                onPress={() => toggleSave()}
                disabled={isMutating}
                activeOpacity={0.9}
              >
                <MaterialIcons
                  name={isSaved ? "bookmark" : "bookmark-border"}
                  size={18}
                  color={
                    isSaved ? "#fff" : theme.colors.neutral[700]
                  }
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  isPinned && styles.actionButtonActive,
                  isMutating ? styles.actionButtonDisabled : null,
                ]}
                onPress={() => togglePin()}
                disabled={isMutating}
                activeOpacity={0.9}
              >
                <MaterialIcons
                  name="push-pin"
                  size={18}
                  color={
                    isPinned ? "#fff" : theme.colors.neutral[700]
                  }
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  isStarred && styles.actionButtonActive,
                  isMutating ? styles.actionButtonDisabled : null,
                ]}
                onPress={() => toggleStar()}
                disabled={isMutating}
                activeOpacity={0.9}
              >
                <MaterialIcons
                  name={isStarred ? "favorite" : "favorite-border"}
                  size={18}
                  color={
                    isStarred ? "#fff" : theme.colors.neutral[700]
                  }
                />
              </TouchableOpacity>
            </View>
          ) : isAdmin ? (
            <Text style={styles.adminHint}>
              {t("recipes.detail.adminSaveHint")}
            </Text>
          ) : null}
        </View>

        <View style={styles.servingsSection}>
          <Text style={styles.servingsLabel}>{t("recipes.detail.adjustServings")}</Text>
          <View style={styles.servingsControls}>
            <TouchableOpacity
              style={styles.servingsButton}
              onPress={() => setServings((current) => Math.max(1, current - 1))}
              activeOpacity={0.85}
            >
              <Text style={styles.servingsButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.servingsCount}>{servingsLabel}</Text>
            <TouchableOpacity
              style={styles.servingsButton}
              onPress={() => setServings((current) => current + 1)}
              activeOpacity={0.85}
            >
              <Text style={styles.servingsButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {recipe.tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {recipe.tags.map((tag) => (
              <View key={tag.id} style={styles.tagChip}>
                <Text style={styles.tagChipText}>{tag.tag}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {recipe.description ? (
          <Text style={styles.description}>{recipe.description}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("recipes.detail.ingredientsTitle")}</Text>
        <Text style={styles.sectionHint}>
          {t("recipes.detail.ingredientsHint")}
        </Text>
        {recipe.ingredients.map((ingredient) => {
          const isChecked = checkedIngredients.has(ingredient.id);
          return (
            <TouchableOpacity
              key={ingredient.id}
              style={[
                styles.ingredientRow,
                isChecked && styles.ingredientRowChecked,
              ]}
              onPress={() => handleToggleIngredient(ingredient.id)}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.checkCircle,
                  isChecked && styles.checkCircleActive,
                ]}
              >
                {isChecked ? (
                  <MaterialIcons name="check" size={14} color="#fff" />
                ) : null}
              </View>
              <View style={styles.ingredientTextWrap}>
                <Text style={[styles.ingredientName, isChecked && styles.textDone]}>
                  {ingredient.name}
                </Text>
                <Text style={[styles.ingredientMeta, isChecked && styles.textDone]}>
                  {renderIngredientAmount(ingredient.amount)}
                  {ingredient.unit ? ` ${ingredient.unit}` : ""}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t("recipes.detail.stepsTitle")}</Text>
        <Text style={styles.sectionHint}>
          {t("recipes.detail.stepsHint")}
        </Text>
        {recipe.steps.map((step, index) => {
          const isDone = completedSteps.has(step.id);
          const isActiveTimer = activeTimerStepId === step.id;

          return (
            <View key={step.id} style={[styles.stepCard, isDone && styles.stepCardDone]}>
              <TouchableOpacity
                onPress={() => handleToggleStep(step.id)}
                style={styles.stepMainRow}
                activeOpacity={0.85}
              >
                <View style={[styles.stepIndex, isDone && styles.stepIndexDone]}>
                  <Text
                    style={[
                      styles.stepIndexText,
                      isDone && styles.stepIndexTextDone,
                    ]}
                  >
                    {index + 1}
                  </Text>
                </View>
                <Text style={[styles.stepText, isDone && styles.textDone]}>
                  {step.description}
                </Text>
              </TouchableOpacity>

              {step.timer_seconds ? (
                <View style={styles.stepTimerRow}>
                  <TouchableOpacity
                    style={[
                      styles.timerButton,
                      isActiveTimer && styles.timerButtonActive,
                    ]}
                    onPress={() => handleStartTimer(step.id, step.timer_seconds ?? 0)}
                    activeOpacity={0.9}
                  >
                    <MaterialIcons
                      name="timer"
                      size={16}
                      color={
                        isActiveTimer
                          ? "#fff"
                          : theme.colors.primary.dark
                      }
                    />
                    <Text
                      style={[
                        styles.timerButtonText,
                        isActiveTimer && styles.timerButtonTextActive,
                      ]}
                    >
                      {isActiveTimer
                        ? t("recipes.detail.timerRunning", {
                            time: formatTimer(remainingSeconds),
                          })
                        : t("recipes.detail.startTimer")}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral[50],
  },
  contentContainer: {
    paddingBottom: theme.spacing["3xl"],
  },
  heroContainer: {
    height: 250,
    backgroundColor: theme.colors.neutral[200],
  },
  heroImage: {
    flex: 1,
    justifyContent: "space-between",
  },
  imageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(17,24,39,0.28)",
  },
  headerButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    backgroundColor: "rgba(17,24,39,0.34)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  rightButtons: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  titleContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  eyebrow: {
    color: "rgba(255,255,255,0.82)",
    fontSize: theme.typography.sizes.sm,
    marginBottom: theme.spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  title: {
    color: "#fff",
    fontSize: theme.typography.sizes["2xl"],
    fontWeight: "700",
    lineHeight: theme.typography.lineHeights["2xl"],
  },
  summaryCard: {
    marginTop: -theme.spacing.xl,
    marginHorizontal: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    ...theme.shadows.md,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: theme.spacing.md,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    flex: 1,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.full,
  },
  metaChipText: {
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginLeft: theme.spacing.sm,
  },
  adminHint: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.xs,
    lineHeight: theme.typography.lineHeights.xs,
    maxWidth: 116,
    textAlign: "right",
    marginLeft: theme.spacing.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.neutral[100],
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  actionButtonActive: {
    backgroundColor: theme.colors.primary.main,
    borderColor: theme.colors.primary.main,
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  servingsSection: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.neutral[200],
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  servingsLabel: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
  },
  servingsControls: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
  },
  servingsButton: {
    width: 34,
    height: 34,
    borderRadius: theme.borderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  servingsButtonText: {
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.xl,
    lineHeight: theme.typography.lineHeights.xl,
  },
  servingsCount: {
    minWidth: 40,
    textAlign: "center",
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.base,
    fontWeight: "700",
    marginHorizontal: theme.spacing.sm,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.lg,
  },
  tagChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 7,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[50],
  },
  tagChipText: {
    color: theme.colors.primary.dark,
    fontSize: theme.typography.sizes.xs,
    fontWeight: "700",
  },
  description: {
    marginTop: theme.spacing.lg,
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.md,
    lineHeight: theme.typography.lineHeights.md,
  },
  section: {
    marginTop: theme.spacing.xl,
    marginHorizontal: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
    color: theme.colors.neutral[900],
  },
  sectionHint: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.sm,
    lineHeight: theme.typography.lineHeights.sm,
    marginBottom: theme.spacing.md,
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.neutral[100],
  },
  ingredientRowChecked: {
    opacity: 0.62,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.neutral[300],
    alignItems: "center",
    justifyContent: "center",
    marginRight: theme.spacing.md,
    backgroundColor: "#fff",
  },
  checkCircleActive: {
    backgroundColor: theme.colors.secondary.main,
    borderColor: theme.colors.secondary.main,
  },
  ingredientTextWrap: {
    flex: 1,
  },
  ingredientName: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[900],
    fontWeight: "600",
  },
  ingredientMeta: {
    marginTop: 2,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral[600],
  },
  stepCard: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.neutral[50],
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  stepCardDone: {
    opacity: 0.68,
  },
  stepMainRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIndex: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.primary.main,
    justifyContent: "center",
    alignItems: "center",
    marginRight: theme.spacing.sm,
  },
  stepIndexDone: {
    backgroundColor: theme.colors.neutral[300],
  },
  stepIndexText: {
    color: "#fff",
    fontWeight: "700",
  },
  stepIndexTextDone: {
    color: theme.colors.neutral[700],
  },
  stepText: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[800],
    lineHeight: theme.typography.lineHeights.md,
  },
  stepTimerRow: {
    marginTop: theme.spacing.md,
    alignItems: "flex-start",
    paddingLeft: 42,
  },
  timerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
  },
  timerButtonActive: {
    backgroundColor: theme.colors.primary.main,
  },
  timerButtonText: {
    color: theme.colors.primary.dark,
    fontWeight: "700",
  },
  timerButtonTextActive: {
    color: "#fff",
  },
  loadingContent: {
    paddingBottom: theme.spacing["3xl"],
  },
  loadingHero: {
    height: 250,
    backgroundColor: theme.colors.neutral[200],
  },
  loadingCard: {
    height: 160,
    marginTop: -theme.spacing.xl,
    marginHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  loadingSection: {
    marginTop: theme.spacing.xl,
    marginHorizontal: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  loadingLineWide: {
    height: 20,
    width: "48%",
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.neutral[100],
    marginBottom: theme.spacing.md,
  },
  loadingLine: {
    height: 14,
    width: "100%",
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.neutral[100],
    marginBottom: theme.spacing.sm,
  },
  loadingLineShort: {
    height: 14,
    width: "72%",
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.neutral[100],
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: theme.spacing.lg,
    backgroundColor: "#fff",
  },
  errorText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.semantic.error.main,
    marginBottom: theme.spacing.md,
  },
  errorButton: {
    backgroundColor: theme.colors.primary.main,
    paddingHorizontal: theme.spacing["2xl"],
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  errorButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  textDone: {
    textDecorationLine: "line-through",
    color: theme.colors.neutral[500],
  },
});
