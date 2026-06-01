import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '../../constants/theme';
import { useAuth } from '../../lib/hooks/useAuth';
import { useRecipe } from '../../lib/hooks/useRecipes';
import type { RecipeWithDetails } from '../../types';

function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

function roundAmount(value: number) {
  return Math.round(value * 10) / 10;
}

export default function RecipeDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { recipe, loading, error, refetch } = useRecipe(id ?? '');

  const originalServings = recipe?.servings ?? 1;
  const [servings, setServings] = useState<number>(originalServings);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());
  const [activeTimerStepId, setActiveTimerStepId] = useState<string | null>(null);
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

  const servingsLabel = recipe?.servings != null ? `${servings}` : '1';
  const canEdit = recipe?.user_id && user?.id === recipe.user_id;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary.main} />
        <Text style={styles.loadingText}>Indlæser opskrift …</Text>
      </View>
    );
  }

  if (error || !recipe) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Kunne ikke hente opskriften.</Text>
        <TouchableOpacity style={styles.errorButton} onPress={refetch}>
          <Text style={styles.errorButtonText}>Prøv igen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderIngredientAmount = (amount: number | null) => {
    if (amount == null) return '-';
    const scaled = roundAmount(amount * scale);
    return scaled.toFixed(1);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.heroContainer}>
        <ImageBackground
          source={recipe.image_url ? { uri: recipe.image_url } : undefined}
          style={styles.heroImage}
          resizeMode="cover"
        >
          <View style={styles.imageOverlay} />
          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.rightButtons}>
              {canEdit ? (
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => router.push(`/recipes/${recipe.id}/edit`)}
                >
                  <MaterialIcons name="edit" size={22} color="#fff" />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity style={styles.iconButton}>
                <MaterialIcons name="bookmark-border" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{recipe.title}</Text>
          </View>
        </ImageBackground>
      </View>

      <View style={styles.infoRow}>
        {recipe.prep_time_min != null ? (
          <View style={styles.infoChip}>
            <Text style={styles.infoChipText}>{recipe.prep_time_min} min</Text>
          </View>
        ) : null}

        <View style={styles.servingsContainer}>
          <Text style={styles.servingsLabel}>Portioner</Text>
          <View style={styles.servingsControls}>
            <TouchableOpacity
              style={styles.servingsButton}
              onPress={() => setServings((current) => Math.max(1, current - 1))}
            >
              <Text style={styles.servingsButtonText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.servingsCount}>{servingsLabel}</Text>
            <TouchableOpacity
              style={styles.servingsButton}
              onPress={() => setServings((current) => current + 1)}
            >
              <Text style={styles.servingsButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.tagsRow}>
        {recipe.tags.map((tag) => (
          <View key={tag.id} style={styles.tagChip}>
            <Text style={styles.tagChipText}>{tag.tag}</Text>
          </View>
        ))}
      </View>

      {recipe.description ? (
        <Text style={styles.description}>{recipe.description}</Text>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ingredienser</Text>
        {recipe.ingredients.map((ingredient) => {
          const isChecked = checkedIngredients.has(ingredient.id);
          return (
            <TouchableOpacity
              key={ingredient.id}
              style={[styles.ingredientRow, isChecked && styles.rowDone]}
              onPress={() => handleToggleIngredient(ingredient.id)}
            >
              <Text style={[styles.ingredientAmount, isChecked && styles.textDone]}>
                {renderIngredientAmount(ingredient.amount)}
              </Text>
              <Text style={[styles.ingredientUnit, isChecked && styles.textDone]}>
                {ingredient.unit ? `${ingredient.unit}` : ''}
              </Text>
              <Text style={[styles.ingredientName, isChecked && styles.textDone]}>{ingredient.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fremgangsmåde</Text>
        {recipe.steps.map((step, index) => {
          const isDone = completedSteps.has(step.id);
          const isActiveTimer = activeTimerStepId === step.id;
          return (
            <View key={step.id} style={[styles.stepWrapper, isDone && styles.rowDone]}>
              <TouchableOpacity onPress={() => handleToggleStep(step.id)} style={styles.stepMainRow}>
                <View style={[styles.stepIndex, isDone && styles.stepIndexDone]}>
                  <Text style={[styles.stepIndexText, isDone && styles.stepIndexTextDone]}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepText, isDone && styles.textDone]}>{step.description}</Text>
              </TouchableOpacity>
              {step.timer_seconds ? (
                <View style={styles.stepTimerRow}>
                  <TouchableOpacity
                    style={styles.timerButton}
                    onPress={() => handleStartTimer(step.id, step.timer_seconds ?? 0)}
                  >
                    <Text style={styles.timerButtonText}>
                      {isActiveTimer ? `Stopur ${formatTimer(remainingSeconds)}` : 'Start timer'}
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
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  contentContainer: { paddingBottom: theme.spacing['2xl'] },
  heroContainer: { height: 200, backgroundColor: theme.colors.neutral[200] },
  heroImage: { flex: 1, justifyContent: 'space-between' },
  imageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  headerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightButtons: { flexDirection: 'row', gap: theme.spacing.sm },
  titleContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  title: {
    color: '#fff',
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    lineHeight: theme.typography.lineHeights['2xl'],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
  },
  infoChip: {
    backgroundColor: theme.colors.neutral[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  infoChipText: {
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.sm,
  },
  servingsContainer: { alignItems: 'flex-end' },
  servingsLabel: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.xs,
    marginBottom: theme.spacing.xs,
  },
  servingsControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  servingsButton: {
    width: 30,
    height: 30,
    borderRadius: theme.borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.neutral[200],
  },
  servingsButtonText: {
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.lg,
    lineHeight: theme.typography.lineHeights.lg,
  },
  servingsCount: {
    minWidth: 32,
    textAlign: 'center',
    color: theme.colors.neutral[900],
    fontWeight: '700',
    marginHorizontal: theme.spacing.sm,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  tagChip: {
    backgroundColor: theme.colors.neutral[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  tagChipText: {
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.xs,
  },
  description: {
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.md,
    color: theme.colors.neutral[700],
    fontSize: theme.typography.sizes.md,
    lineHeight: theme.typography.lineHeights.md,
  },
  section: {
    marginTop: theme.spacing['2xl'],
    paddingHorizontal: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    marginBottom: theme.spacing.md,
    color: theme.colors.neutral[900],
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.neutral[100],
  },
  ingredientAmount: {
    width: 56,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[900],
    fontWeight: '600',
  },
  ingredientUnit: {
    width: 48,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.neutral[600],
  },
  ingredientName: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[800],
  },
  stepWrapper: {
    marginBottom: theme.spacing.md,
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[50],
  },
  stepMainRow: { flexDirection: 'row', alignItems: 'flex-start' },
  stepIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  stepIndexDone: { backgroundColor: theme.colors.neutral[300] },
  stepIndexText: {
    color: '#fff',
    fontWeight: '700',
  },
  stepIndexTextDone: { color: theme.colors.neutral[700] },
  stepText: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[800],
    lineHeight: theme.typography.lineHeights.md,
  },
  stepTimerRow: { marginTop: theme.spacing.sm, alignItems: 'flex-start' },
  timerButton: {
    backgroundColor: theme.colors.primary.main,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  timerButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    color: theme.colors.neutral[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.semantic.error.main,
    marginBottom: theme.spacing.md,
  },
  errorButton: {
    backgroundColor: theme.colors.primary.main,
    paddingHorizontal: theme.spacing['2xl'],
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  errorButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  textDone: {
    textDecorationLine: 'line-through',
    color: theme.colors.neutral[500],
  },
  rowDone: { opacity: 0.55 },
});
