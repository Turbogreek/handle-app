import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import debounce from "lodash.debounce";
import { useRouter } from "expo-router";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import RecipeCard from "../../components/recipes/RecipeCard";
import AccountMenuButton from "../../components/navigation/AccountMenuButton";
import { theme } from "../../constants/theme";
import { useRecipes } from "../../lib/hooks/useRecipes";
import { t } from "../../lib/i18n";

type SortBy = "newest" | "oldest" | "name_az" | "shortest_prep";

const sortChips: Array<{ key: SortBy; label: string }> = [
  { key: "newest", label: t("discover.sort.newest") },
  { key: "name_az", label: t("discover.sort.nameAz") },
  { key: "shortest_prep", label: t("discover.sort.shortestPrep") },
];

export default function DiscoverScreen() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState<string | undefined>(undefined);
  const [sortBy, setSortBy] = useState<SortBy>("newest");

  const { recipes, loading, error, refetch } = useRecipes({
    search,
    tag,
    sortBy,
    publicOnly: true,
    excludeOwn: true,
  });

  const debouncedSetSearch = useMemo(
    () => debounce((value: string) => setSearch(value), 300),
    [],
  );

  useEffect(() => {
    return () => {
      debouncedSetSearch.cancel?.();
    };
  }, [debouncedSetSearch]);

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const tags = Array.from(
    new Set(recipes.flatMap((recipe) => recipe.tags.map((item) => item.tag))),
  ).slice(0, 20);

  const isInitialLoading = loading && recipes.length === 0;
  const listData = recipes;
  const emptyTitle =
    search || tag
      ? t("discover.empty.search")
      : t("discover.empty.default");

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerContent}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandBadge}>
              <Ionicons
                name="compass-outline"
                size={20}
                color={theme.colors.secondary.dark}
              />
            </View>
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandTitle}>{t("discover.title")}</Text>
              <Text style={styles.brandSubtitle}>
                {t("discover.subtitle")}
              </Text>
            </View>
          </View>
          <AccountMenuButton />
        </View>

        <View style={styles.searchShell}>
          <Ionicons
            name="search"
            size={18}
            color={theme.colors.neutral[400]}
            style={styles.searchLeadingIcon}
          />
          <TextInput
            placeholder={t("discover.searchPlaceholder")}
            placeholderTextColor={theme.colors.neutral[400]}
            style={styles.searchInput}
            value={searchInput}
            onChangeText={(value) => {
              setSearchInput(value);
              debouncedSetSearch(value);
            }}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRail}
          contentContainerStyle={styles.filterScroll}
        >
          {sortChips.map((chip) => {
            const active = sortBy === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                style={[
                  styles.filterChip,
                  active ? styles.filterChipActive : null,
                ]}
                onPress={() => setSortBy(chip.key)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active ? styles.filterChipTextActive : null,
                  ]}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          {tags.length > 0 ? (
            <TouchableOpacity
              style={[styles.tagResetChip, !tag ? styles.tagResetChipActive : null]}
              onPress={() => setTag(undefined)}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.tagResetText,
                  !tag ? styles.tagResetTextActive : null,
                ]}
              >
                {t("recipes.allTags")}
              </Text>
            </TouchableOpacity>
          ) : null}

          {tags.map((item) => {
            const active = tag === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.tagChip, active ? styles.tagChipActive : null]}
                onPress={() => setTag(active ? undefined : item)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.tagChipText,
                    active ? styles.tagChipTextActive : null,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {error ? (
          <View style={styles.errorBanner}>
            <View style={styles.errorMessageRow}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={theme.colors.semantic.error.dark}
              />
              <Text style={styles.errorBannerText}>
                {t("common.recipes_load_error")}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.errorRetryButton}
              onPress={refetch}
              activeOpacity={0.85}
            >
              <Text style={styles.errorRetryText}>{t("common.retry")}</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      <FlashList
        data={listData}
        style={styles.list}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            variant="discover"
            onPress={() => router.push(`/recipes/${item.id}`)}
          />
        )}
        contentContainerStyle={[
          styles.listContent,
          listData.length === 0 ? styles.listContentEmpty : null,
        ]}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          isInitialLoading ? (
            <View style={styles.loadingContainer}>
              {[1, 2, 3].map((item) => (
                <View key={item} style={styles.skeletonCard} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyCard}>
                <View style={styles.emptyIconWrap}>
                  <MaterialIcons
                    name="explore"
                    size={28}
                    color={theme.colors.secondary.dark}
                  />
                </View>
                <Text style={styles.emptyTitle}>{emptyTitle}</Text>
                <Text style={styles.emptyBody}>{t("discover.empty.body")}</Text>
              </View>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral[50],
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 132,
    flexGrow: 1,
  },
  listContentEmpty: {
    paddingBottom: 120,
  },
  headerContent: {
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.neutral[50],
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  brandBadge: {
    width: 38,
    height: 38,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  brandTextWrap: {
    flex: 1,
  },
  brandTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: "800",
    color: theme.colors.neutral[900],
  },
  brandSubtitle: {
    marginTop: 2,
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.sm,
  },
  searchShell: {
    minHeight: 54,
    borderRadius: 24,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  searchLeadingIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    minHeight: 54,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.base,
  },
  filterRail: {
    marginBottom: theme.spacing.sm,
  },
  filterScroll: {
    alignItems: "center",
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
    backgroundColor: "#fff",
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  filterChipActive: {
    backgroundColor: theme.colors.secondary.main,
    borderColor: theme.colors.secondary.main,
  },
  filterChipText: {
    color: theme.colors.neutral[700],
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  filterChipTextActive: {
    color: "#fff",
  },
  tagResetChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[100],
    marginRight: theme.spacing.sm,
  },
  tagResetChipActive: {
    backgroundColor: theme.colors.secondary[100],
  },
  tagResetText: {
    color: theme.colors.neutral[600],
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  tagResetTextActive: {
    color: theme.colors.secondary.dark,
  },
  tagChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[100],
    marginRight: theme.spacing.sm,
  },
  tagChipActive: {
    backgroundColor: theme.colors.secondary[100],
  },
  tagChipText: {
    color: theme.colors.neutral[600],
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  tagChipTextActive: {
    color: theme.colors.secondary.dark,
  },
  errorBanner: {
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.semantic.error.light,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
  },
  errorMessageRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
  },
  errorRetryButton: {
    minHeight: 34,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
  },
  errorRetryText: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.sm,
    fontWeight: "800",
  },
  loadingContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  skeletonCard: {
    height: 250,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    marginBottom: theme.spacing.lg,
  },
  emptyContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    borderRadius: theme.borderRadius.xl,
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  emptyIconWrap: {
    width: 58,
    height: 58,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[100],
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.lg,
    fontWeight: "700",
    color: theme.colors.neutral[900],
    textAlign: "center",
  },
  emptyBody: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    textAlign: "center",
    lineHeight: 21,
  },
});
