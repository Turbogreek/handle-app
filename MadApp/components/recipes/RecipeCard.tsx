import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";
import type { RecipeWithDetails } from "../../types";
import { useSavedRecipe } from "../../lib/hooks/useSavedRecipe";
import { useAuth } from "../../lib/hooks/useAuth";
import { t } from "../../lib/i18n";

type Props = {
  recipe: RecipeWithDetails;
  onPress: () => void;
  variant?: "library" | "discover";
  showLibraryActions?: boolean;
};

export default function RecipeCard({
  recipe,
  onPress,
  variant = "library",
  showLibraryActions = true,
}: Props) {
  const { isAdmin } = useAuth();
  const {
    isSaved,
    isPinned,
    isStarred,
    canManageSavedRecipes,
    isMutating,
    toggleSave,
    togglePin,
    toggleStar,
  } = useSavedRecipe(recipe.id, {
    isSaved: !!recipe.saved?.is_saved,
    isPinned: !!recipe.saved?.is_pinned,
    isStarred: !!recipe.saved?.is_starred,
  });

  const placeholder = "https://via.placeholder.com/600x400?text=MadApp";
  const primaryTag = recipe.tags[0]?.tag ?? t("recipes.card.fallbackTag");
  const secondaryMeta = recipe.servings
    ? t("recipes.card.servings", { count: recipe.servings })
    : t("recipes.card.readyToSave");
  const isDiscover = variant === "discover";
  const authorLabel = recipe.author_name?.trim() || t("recipes.card.unknownAuthor");
  const wasStarred = !!recipe.saved?.is_starred;
  const likeCount = Math.max(
    0,
    (recipe.like_count ?? 0) +
      (isStarred && !wasStarred ? 1 : 0) -
      (!isStarred && wasStarred ? 1 : 0),
  );

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: recipe.image_url ?? placeholder }}
          style={styles.image}
          resizeMode="cover"
        />
        {canManageSavedRecipes ? (
          <TouchableOpacity
            style={[styles.saveButton, isMutating ? styles.actionDisabled : null]}
            onPress={(event) => {
              event.stopPropagation();
              toggleSave();
            }}
            disabled={isMutating}
            activeOpacity={0.85}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={18}
              color={isSaved ? theme.colors.secondary.dark : theme.colors.neutral[700]}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.content}>
        <View style={styles.titleBlock}>
          <View style={styles.metaTopRow}>
            <Text style={styles.kicker}>{primaryTag}</Text>
            <Text style={styles.metaHint}>
              {isDiscover ? authorLabel : secondaryMeta}
            </Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {recipe.title}
          </Text>
          {recipe.description ? (
            <Text style={styles.description} numberOfLines={2}>
              {recipe.description}
            </Text>
          ) : null}
        </View>

        <View style={styles.footer}>
          <View style={styles.infoPill}>
            <Ionicons
              name="time-outline"
              size={14}
              color={theme.colors.secondary.dark}
            />
            <Text style={styles.infoPillText}>
              {recipe.prep_time_min
                ? t("recipes.card.prepTime", { minutes: recipe.prep_time_min })
                : t("recipes.card.noPrepTime")}
            </Text>
          </View>

          {canManageSavedRecipes && !isDiscover && showLibraryActions ? (
            <View style={styles.inlineActions}>
              <TouchableOpacity
                style={[
                  styles.smallAction,
                  isPinned ? styles.smallActionActive : null,
                  isMutating ? styles.actionDisabled : null,
                ]}
                onPress={(event) => {
                  event.stopPropagation();
                  togglePin();
                }}
                disabled={isMutating}
                activeOpacity={0.85}
              >
                <MaterialIcons
                  name="push-pin"
                  size={16}
                  color={isPinned ? "#fff" : theme.colors.neutral[600]}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.smallAction,
                  isStarred ? styles.smallActionActive : null,
                  isMutating ? styles.actionDisabled : null,
                ]}
                onPress={(event) => {
                  event.stopPropagation();
                  toggleStar();
                }}
                disabled={isMutating}
                activeOpacity={0.85}
              >
                <Ionicons
                  name={isStarred ? "heart" : "heart-outline"}
                  size={16}
                  color={isStarred ? "#fff" : theme.colors.neutral[600]}
                />
              </TouchableOpacity>
            </View>
          ) : canManageSavedRecipes && isDiscover ? (
            <TouchableOpacity
              style={[
                styles.likeButton,
                isStarred ? styles.likeButtonActive : null,
                isMutating ? styles.actionDisabled : null,
              ]}
              onPress={(event) => {
                event.stopPropagation();
                toggleStar();
              }}
              disabled={isMutating}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isStarred ? "heart" : "heart-outline"}
                size={16}
                color={isStarred ? "#fff" : theme.colors.neutral[700]}
              />
              <Text
                style={[
                  styles.likeButtonText,
                  isStarred ? styles.likeButtonTextActive : null,
                ]}
              >
                {likeCount}
              </Text>
            </TouchableOpacity>
          ) : isAdmin ? (
            <Text style={styles.adminHint}>
              {t("recipes.card.adminSaveHint")}
            </Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    ...theme.shadows.md,
  },
  imageWrap: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 188,
  },
  saveButton: {
    position: "absolute",
    top: theme.spacing.md,
    right: theme.spacing.md,
    width: 38,
    height: 38,
    borderRadius: theme.borderRadius.full,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: theme.spacing.lg,
  },
  titleBlock: {
    gap: 6,
  },
  metaTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  kicker: {
    color: theme.colors.secondary.dark,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  metaHint: {
    color: theme.colors.neutral[400],
    fontSize: theme.typography.sizes.xs,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    lineHeight: theme.typography.lineHeights.lg,
    fontWeight: "800",
    color: theme.colors.neutral[900],
  },
  description: {
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  footer: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.neutral[100],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  infoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[50],
  },
  infoPillText: {
    color: theme.colors.secondary.dark,
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  inlineActions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  likeButton: {
    minHeight: 34,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: theme.colors.neutral[100],
  },
  likeButtonActive: {
    backgroundColor: theme.colors.secondary.main,
  },
  likeButtonText: {
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "800",
  },
  likeButtonTextActive: {
    color: "#fff",
  },
  adminHint: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.xs,
    fontWeight: "600",
  },
  smallAction: {
    width: 34,
    height: 34,
    borderRadius: theme.borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.neutral[100],
  },
  smallActionActive: {
    backgroundColor: theme.colors.secondary.main,
  },
  actionDisabled: {
    opacity: 0.55,
  },
});
