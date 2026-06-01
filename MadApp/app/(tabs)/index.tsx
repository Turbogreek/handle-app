import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import debounce from 'lodash.debounce';
import { theme } from '../../constants/theme';
import RecipeCard from '../../components/recipes/RecipeCard';
import { useRecipes } from '../../lib/hooks/useRecipes';
import { MaterialIcons } from '@expo/vector-icons';

export default function OpskrifterScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<string | undefined>(undefined);

  const { recipes, loading, error, refetch } = useRecipes({ search, tag });

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const debouncedSetSearch = useMemo(() => debounce((v: string) => setSearch(v), 300), []);

  const tags = Array.from(new Set((recipes || []).flatMap((r) => r.tags.map((t) => t.tag)))).slice(0, 20);

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Søg opskrifter..."
          style={styles.searchInput}
          onChangeText={(v) => debouncedSetSearch(v)}
        />
      </View>

      <View style={styles.tagScroll}>
        <FlashList
          data={[undefined, ...tags]}
          horizontal
          estimatedItemSize={80}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.tagButton, tag === item ? styles.tagButtonActive : null]}
              onPress={() => setTag(item === tag ? undefined : (item as string))}
            >
              <Text style={[styles.tagText, tag === item ? styles.tagTextActive : null]}>{item ?? 'Alle'}</Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item, idx) => `${item ?? 'all'}-${idx}`}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.skeleton} />
          ))}
        </View>
      ) : ( 
        <FlashList
          data={recipes}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              onPress={() => router.push(`/recipes/${item.id}`)}
            />
          )}
          estimatedItemSize={300}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="menu-book" size={48} color={theme.colors.neutral[400]} />
              <Text style={styles.emptyText}>Ingen opskrifter endnu</Text>
              <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/recipes/create')}>
                <Text style={styles.primaryButtonText}>Opret din første</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/recipes/create')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.md, backgroundColor: '#FFFFFF' },
  searchRow: { marginBottom: theme.spacing.md },
  searchInput: {
    height: 44,
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
  },
  tagScroll: { height: 48, marginBottom: theme.spacing.md },
  tagButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[100],
    marginRight: theme.spacing.sm,
    justifyContent: 'center',
  },
  tagButtonActive: { backgroundColor: theme.colors.primary.main },
  tagText: { color: theme.colors.neutral[700] },
  tagTextActive: { color: '#fff' },
  loadingContainer: { paddingTop: theme.spacing.lg },
  skeleton: {
    height: 220,
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.lg,
  },
  emptyContainer: { alignItems: 'center', marginTop: theme.spacing['2xl'] },
  emptyText: { marginTop: theme.spacing.md, color: theme.colors.neutral[600] },
  primaryButton: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.primary.main,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: 10,
    borderRadius: theme.borderRadius.lg,
  },
  primaryButtonText: { color: '#fff', fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 28 },
});
