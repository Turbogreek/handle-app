import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';
import type { RecipeWithDetails } from '../../types';
import { MaterialIcons } from '@expo/vector-icons';

type Props = {
  recipe: RecipeWithDetails;
  onPress: () => void;
};

export default function RecipeCard({ recipe, onPress }: Props) {
  const [savedState, setSavedState] = useState(!!recipe.saved);

  const toggleSaved = (e: any) => {
    e.stopPropagation?.();
    setSavedState((s) => !s);
  };

  const placeholder = 'https://via.placeholder.com/600x400?text=MadApp';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <Image
        source={{ uri: recipe.image_url ?? placeholder }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{recipe.prep_time_min ? `${recipe.prep_time_min} min` : ''}</Text>
          <Text style={styles.meta}>{recipe.servings ? `${recipe.servings} pers` : ''}</Text>
        </View>
        <View style={styles.tagRow}>
          {(recipe.tags || []).slice(0, 2).map((t) => (
            <View key={t.id} style={styles.tag}>
              <Text style={styles.tagText}>{t.tag}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.iconRow} pointerEvents="box-none">
        <TouchableOpacity style={styles.iconBtn} onPress={toggleSaved}>
          <MaterialIcons name={savedState ? 'star' : 'star-border'} size={20} color={theme.colors.primary.main} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={toggleSaved}>
          <MaterialIcons name={savedState ? 'push-pin' : 'push-pin'} size={20} color={theme.colors.neutral[700]} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: theme.spacing.lg,
  },
  image: {
    width: '100%',
    height: 160,
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
  },
  content: {
    padding: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.sizes.md,
    fontWeight: '700',
    color: theme.colors.neutral[900],
    marginBottom: theme.spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  meta: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.sm,
    marginRight: theme.spacing.md,
  },
  tagRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  tag: {
    backgroundColor: theme.colors.neutral[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  tagText: {
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.xs,
  },
  iconRow: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  iconBtn: {
    marginLeft: theme.spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 6,
    borderRadius: 8,
  },
});
