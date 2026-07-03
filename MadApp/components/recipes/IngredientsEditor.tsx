import React, { useEffect, useRef, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";
import { t } from "../../lib/i18n";
import type { RecipeFormData } from "../../lib/schemas/recipe.schema";

type IngredientItem = RecipeFormData["ingredients"][number];

type Props = {
  value: IngredientItem[];
  onChange: (items: IngredientItem[]) => void;
};

const EMPTY_INGREDIENT: IngredientItem = {
  name: "",
  amount: undefined,
  unit: "",
};

function parseAmountInput(value: string) {
  const normalized = value.replace(/[^0-9.,]/g, "").replace(",", ".");

  if (!normalized.trim()) {
    return undefined;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export default function IngredientsEditor({ value, onChange }: Props) {
  const items = value.length > 0 ? value : [EMPTY_INGREDIENT];
  const nameRefs = useRef<Array<TextInput | null>>([]);
  const [pendingFocusIndex, setPendingFocusIndex] = useState<number | null>(null);

  useEffect(() => {
    if (pendingFocusIndex == null) {
      return;
    }

    const input = nameRefs.current[pendingFocusIndex];
    if (input) {
      input.focus();
      setPendingFocusIndex(null);
    }
  }, [items.length, pendingFocusIndex]);

  const updateItem = (
    index: number,
    field: keyof IngredientItem,
    nextValue: string,
  ) => {
    const nextItems = items.map((item, itemIndex) => {
      if (itemIndex !== index) {
        return item;
      }

      if (field === "amount") {
        return {
          ...item,
          amount: parseAmountInput(nextValue),
        };
      }

      return {
        ...item,
        [field]: nextValue,
      };
    });

    onChange(nextItems);
  };

  const addIngredient = () => {
    if (items.length >= 50) {
      return;
    }

    onChange([...items, { ...EMPTY_INGREDIENT }]);
    setPendingFocusIndex(items.length);
  };

  const removeIngredient = (index: number) => {
    if (items.length === 1) {
      return;
    }

    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <View style={styles.wrapper}>
      {items.map((item, index) => (
        <View key={`ingredient-${index}`} style={styles.row}>
          <View style={styles.handle}>
            <Ionicons
              name="reorder-three-outline"
              size={18}
              color={theme.colors.neutral[400]}
            />
          </View>

          <TextInput
            value={item.amount != null ? `${item.amount}` : ""}
            onChangeText={(text) => updateItem(index, "amount", text)}
            placeholder={t("recipes.ingredients.amountPlaceholder")}
            placeholderTextColor={theme.colors.neutral[400]}
            keyboardType="decimal-pad"
            style={[styles.input, styles.amountInput]}
          />

          <TextInput
            value={item.unit ?? ""}
            onChangeText={(text) => updateItem(index, "unit", text)}
            placeholder={t("recipes.ingredients.unitPlaceholder")}
            placeholderTextColor={theme.colors.neutral[400]}
            style={[styles.input, styles.unitInput]}
          />

          <TextInput
            ref={(ref) => {
              nameRefs.current[index] = ref;
            }}
            value={item.name}
            onChangeText={(text) => updateItem(index, "name", text)}
            placeholder={t("recipes.ingredients.namePlaceholder")}
            placeholderTextColor={theme.colors.neutral[400]}
            style={[styles.input, styles.nameInput]}
          />

          {items.length > 1 ? (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => removeIngredient(index)}
              activeOpacity={0.85}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color={theme.colors.semantic.error.main}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.deleteSpacer} />
          )}
        </View>
      ))}

      <TouchableOpacity
        style={[styles.addButton, items.length >= 50 ? styles.addButtonDisabled : null]}
        onPress={addIngredient}
        activeOpacity={0.85}
        disabled={items.length >= 50}
      >
        <Ionicons name="add" size={18} color={theme.colors.secondary.dark} />
        <Text style={styles.addButtonText}>
          {t("recipes.ingredients.add")}
        </Text>
      </TouchableOpacity>
      <Text style={styles.helperText}>
        {t("recipes.ingredients.counter", { count: items.length })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.sm,
  },
  handle: {
    width: 28,
    alignItems: "center",
  },
  input: {
    minHeight: 46,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[50],
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    paddingHorizontal: theme.spacing.sm,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.sm,
  },
  amountInput: {
    width: 82,
  },
  unitInput: {
    width: 92,
  },
  nameInput: {
    flex: 1,
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: theme.borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff5f5",
  },
  deleteSpacer: {
    width: 34,
  },
  addButton: {
    minHeight: 46,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    marginTop: theme.spacing.xs,
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    color: theme.colors.secondary.dark,
    fontWeight: "700",
  },
  helperText: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.xs,
  },
});
