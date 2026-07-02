import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { FlashList } from "@shopify/flash-list";
import debounce from "lodash.debounce";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";
import RecipeCard from "../../components/recipes/RecipeCard";
import { useRecipes } from "../../lib/hooks/useRecipes";
import { t } from "../../lib/i18n";
import { useAuth } from "../../lib/hooks/useAuth";

type SavedFilter = "all" | "mine" | "saved";
type SortBy = "newest" | "oldest" | "name_az" | "shortest_prep";

export default function OpskrifterScreen() {
  const router = useRouter();
  const { isAdmin, isSupabaseUser, signOut } = useAuth();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [tag, setTag] = useState<string | undefined>(undefined);
  const [savedFilter, setSavedFilter] = useState<SavedFilter>("mine");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const { recipes, loading, error, refetch } = useRecipes({
    search,
    tag,
    savedFilter,
    sortBy,
  });

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const debouncedSetSearch = useMemo(
    () => debounce((value: string) => setSearch(value), 300),
    [],
  );

  useEffect(() => {
    return () => {
      debouncedSetSearch.cancel?.();
    };
  }, [debouncedSetSearch]);

  const tags = Array.from(
    new Set(
      (recipes || []).flatMap((recipe) => recipe.tags.map((item) => item.tag)),
    ),
  ).slice(0, 20);

  const allFilterChips: Array<{ key: SavedFilter; label: string }> = [
    { key: "all", label: t("recipes.scopes.all") },
    { key: "mine", label: t("recipes.scopes.mine") },
    { key: "saved", label: t("recipes.scopes.saved") },
  ];

  const filterChips = allFilterChips.filter((chip) => {
    if (isSupabaseUser) {
      return true;
    }

    return chip.key === "all" || chip.key === "mine";
  });

  const sortOptions: Array<{ key: SortBy; label: string }> = [
    { key: "newest", label: t("recipes.sort.newest") },
    { key: "oldest", label: t("recipes.sort.oldest") },
    { key: "name_az", label: t("recipes.sort.nameAz") },
    { key: "shortest_prep", label: t("recipes.sort.shortestPrep") },
  ];

  const emptyMessage =
    savedFilter === "saved"
      ? t("common.no_saved_recipes")
      : search || tag
        ? t("common.no_results_for_search")
        : "Ingen opskrifter endnu";

  useEffect(() => {
    if (
      savedFilter === "saved" && !isSupabaseUser
    ) {
      setSavedFilter("all");
    }
  }, [isSupabaseUser, savedFilter]);

  const isInitialLoading = loading && recipes.length === 0;
  const listData = recipes;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerContent}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandBadge}>
              <Ionicons
                name="restaurant-outline"
                size={20}
                color={theme.colors.secondary.dark}
              />
            </View>
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandTitle}>{t("recipes.header.title")}</Text>
              <Text style={styles.brandSubtitle}>
                {t("recipes.header.subtitle")}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.profileIconButton}
            activeOpacity={0.85}
            onPress={() => setAccountOpen(true)}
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
        </View>

        <View style={styles.searchShell}>
          <Ionicons
            name="search"
            size={18}
            color={theme.colors.neutral[400]}
            style={styles.searchLeadingIcon}
          />
          <TextInput
            placeholder={t("recipes.header.searchPlaceholder")}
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
          {filterChips.map((chip) => {
            const active = savedFilter === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                style={[
                  styles.filterChip,
                  active ? styles.filterChipActive : null,
                ]}
                onPress={() => setSavedFilter(chip.key)}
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

          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setSortOpen(true)}
            activeOpacity={0.85}
          >
            <MaterialIcons
              name="sort"
              size={18}
              color={theme.colors.neutral[700]}
            />
          </TouchableOpacity>
        </ScrollView>

        {isAdmin ? (
          <View style={styles.adminNotice}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={theme.colors.secondary.dark}
            />
            <Text style={styles.adminNoticeText}>
              {t("recipes.admin.notice")}
            </Text>
          </View>
        ) : null}

        {tags.length > 0 ? (
          <View style={styles.tagSection}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tagScroll}
            >
              <TouchableOpacity
                style={[
                  styles.tagButton,
                  !tag ? styles.tagButtonActive : null,
                ]}
                onPress={() => setTag(undefined)}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.tagText,
                    !tag ? styles.tagTextActive : null,
                  ]}
                >
                  {t("recipes.allTags")}
                </Text>
              </TouchableOpacity>
              {tags.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.tagButton,
                    tag === item ? styles.tagButtonActive : null,
                  ]}
                  onPress={() => setTag(item === tag ? undefined : item)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.tagText,
                      tag === item ? styles.tagTextActive : null,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ) : null}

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
            onPress={() => router.push(`/recipes/${item.id}`)}
            showLibraryActions={false}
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
                  <Ionicons
                    name="book-outline"
                    size={28}
                    color={theme.colors.secondary.dark}
                  />
                </View>
                <Text style={styles.emptyTitle}>{emptyMessage}</Text>
                <Text style={styles.emptyBody}>
                  {t("recipes.empty.body")}
                </Text>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={() => router.push("/recipes/create")}
                  activeOpacity={0.9}
                >
                  <Text style={styles.primaryButtonText}>
                    {t("recipes.createFirst")}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )
        }
      />

      <Modal
        visible={sortOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSortOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSortOpen(false)}
        >
          <Pressable style={styles.sortSheet} onPress={() => undefined}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sortTitle}>{t("recipes.sort.title")}</Text>
            {sortOptions.map((option) => {
              const active = sortBy === option.key;
              return (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.sortItem, active ? styles.sortItemActive : null]}
                  onPress={() => {
                    setSortBy(option.key);
                    setSortOpen(false);
                  }}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.sortItemText,
                      active ? styles.sortItemTextActive : null,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {active ? (
                    <Ionicons
                      name="checkmark"
                      size={18}
                      color={theme.colors.secondary.dark}
                    />
                  ) : null}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={styles.sortCancel}
              onPress={() => setSortOpen(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.sortCancelText}>{t("common.cancel")}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={accountOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAccountOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setAccountOpen(false)}
        >
          <Pressable style={styles.sortSheet} onPress={() => undefined}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sortTitle}>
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
                  setAccountOpen(false);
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
                  setAccountOpen(false);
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
              style={styles.sortItem}
              onPress={async () => {
                setAccountOpen(false);
                await signOut();
                router.replace("/login");
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.sortItemText}>{t("recipes.admin.logout")}</Text>
              <Ionicons
                name="log-out-outline"
                size={18}
                color={theme.colors.neutral[700]}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sortCancel}
              onPress={() => setAccountOpen(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.sortCancelText}>{t("common.cancel")}</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral[50],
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
  brandTextWrap: {
    flexShrink: 1,
  },
  brandBadge: {
    width: 38,
    height: 38,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: "800",
    color: theme.colors.neutral[900],
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    marginTop: 2,
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.sm,
  },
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
  sortButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  adminNotice: {
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.secondary[50],
    borderWidth: 1,
    borderColor: theme.colors.secondary[100],
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  adminNoticeText: {
    flex: 1,
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.sm,
    lineHeight: theme.typography.lineHeights.base,
  },
  tagSection: {
    marginBottom: theme.spacing.sm,
  },
  tagScroll: {
    alignItems: "center",
    paddingBottom: 2,
  },
  tagButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 9,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[100],
    marginRight: theme.spacing.sm,
  },
  tagButtonActive: {
    backgroundColor: theme.colors.secondary[100],
  },
  tagText: {
    color: theme.colors.neutral[600],
    fontWeight: "600",
    fontSize: theme.typography.sizes.sm,
  },
  tagTextActive: {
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
  primaryButton: {
    marginTop: theme.spacing.lg,
    minHeight: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary.main,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.42)",
    justifyContent: "flex-end",
  },
  sortSheet: {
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
  sortTitle: {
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
  sortItem: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.neutral[50],
    marginBottom: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sortItemActive: {
    backgroundColor: theme.colors.secondary[100],
  },
  sortItemText: {
    color: theme.colors.neutral[800],
    fontWeight: "600",
  },
  sortItemTextActive: {
    color: theme.colors.secondary.dark,
    fontWeight: "700",
  },
  sortCancel: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginTop: theme.spacing.xs,
  },
  sortCancelText: {
    color: theme.colors.neutral[700],
    fontWeight: "700",
  },
});
