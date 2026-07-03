import React, { useState } from "react";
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

type StepItem = RecipeFormData["steps"][number];

type Props = {
  value: StepItem[];
  onChange: (items: StepItem[]) => void;
};

const EMPTY_STEP: StepItem = {
  description: "",
  timer_seconds: undefined,
};

const TIMER_OPTIONS = [0, 5, 10, 15, 30, 45, 60];

export default function StepsEditor({ value, onChange }: Props) {
  const items = value.length > 0 ? value : [EMPTY_STEP];
  const [openTimerIndex, setOpenTimerIndex] = useState<number | null>(null);

  const updateItem = (
    index: number,
    field: keyof StepItem,
    nextValue: string | number | undefined,
  ) => {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: nextValue } : item,
      ),
    );
  };

  const addStep = () => {
    if (items.length >= 30) {
      return;
    }

    onChange([...items, { ...EMPTY_STEP }]);
  };

  const removeStep = (index: number) => {
    setOpenTimerIndex((current) => {
      if (current == null) {
        return null;
      }

      if (current === index) {
        return null;
      }

      return current > index ? current - 1 : current;
    });

    if (items.length === 1) {
      onChange([{ ...EMPTY_STEP }]);
      return;
    }

    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  const setTimer = (index: number, minutes: number) => {
    updateItem(index, "timer_seconds", minutes > 0 ? minutes * 60 : undefined);
    setOpenTimerIndex(null);
  };

  return (
    <View style={styles.wrapper}>
      {items.map((item, index) => {
        const timerMinutes = item.timer_seconds ? item.timer_seconds / 60 : 0;

        return (
          <View key={`step-${index}`} style={styles.card}>
            <View style={styles.row}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{index + 1}</Text>
              </View>

              <View style={styles.textWrap}>
                <TextInput
                  value={item.description}
                  onChangeText={(text) => updateItem(index, "description", text)}
                  placeholder={t("recipes.steps.descriptionPlaceholder")}
                  placeholderTextColor={theme.colors.neutral[400]}
                  multiline
                  style={styles.textArea}
                />

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.timerToggle}
                    onPress={() =>
                      setOpenTimerIndex((current) => (current === index ? null : index))
                    }
                    activeOpacity={0.85}
                  >
                    <Ionicons
                      name="timer-outline"
                      size={16}
                      color={theme.colors.secondary.dark}
                    />
                    <Text style={styles.timerToggleText}>
                      {t("recipes.steps.timer")}
                    </Text>
                  </TouchableOpacity>

                  {timerMinutes > 0 ? (
                    <View style={styles.timerBadge}>
                      <Text style={styles.timerBadgeText}>
                        {t("recipes.steps.timerMinutes", {
                          minutes: timerMinutes,
                        })}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {openTimerIndex === index ? (
                  <View style={styles.timerOptions}>
                    {TIMER_OPTIONS.map((minutes) => {
                      const active = timerMinutes === minutes;
                      return (
                        <TouchableOpacity
                          key={`${index}-${minutes}`}
                          style={[
                            styles.timerOption,
                            active ? styles.timerOptionActive : null,
                          ]}
                          onPress={() => setTimer(index, minutes)}
                          activeOpacity={0.85}
                        >
                          <Text
                            style={[
                              styles.timerOptionText,
                              active ? styles.timerOptionTextActive : null,
                            ]}
                          >
                            {minutes === 0
                              ? t("recipes.steps.noTimer")
                              : t("recipes.steps.timerMinutes", { minutes })}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => removeStep(index)}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={theme.colors.semantic.error.main}
                />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      <TouchableOpacity
        style={[styles.addButton, items.length >= 30 ? styles.addButtonDisabled : null]}
        onPress={addStep}
        activeOpacity={0.85}
        disabled={items.length >= 30}
      >
        <Ionicons name="add" size={18} color={theme.colors.secondary.dark} />
        <Text style={styles.addButtonText}>
          {t("recipes.steps.add")}
        </Text>
      </TouchableOpacity>
      <Text style={styles.helperText}>
        {t("recipes.steps.counter", { count: items.length })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.sm,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    padding: theme.spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[100],
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  stepBadgeText: {
    color: theme.colors.neutral[700],
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  textWrap: {
    flex: 1,
  },
  textArea: {
    minHeight: 90,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.neutral[50],
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.base,
    textAlignVertical: "top",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  timerToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.secondary[100],
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
  },
  timerToggleText: {
    color: theme.colors.secondary.dark,
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  timerBadge: {
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
  },
  timerBadgeText: {
    color: theme.colors.neutral[700],
    fontWeight: "700",
    fontSize: theme.typography.sizes.xs,
  },
  timerOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  timerOption: {
    backgroundColor: theme.colors.neutral[100],
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
  },
  timerOptionActive: {
    backgroundColor: theme.colors.secondary.main,
  },
  timerOptionText: {
    color: theme.colors.neutral[700],
    fontWeight: "600",
    fontSize: theme.typography.sizes.xs,
  },
  timerOptionTextActive: {
    color: "#fff",
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: theme.borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff5f5",
    marginTop: 6,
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
