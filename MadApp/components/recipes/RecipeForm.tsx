import React, { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AppState,
  type AppStateStatus,
  Image,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { theme } from "../../constants/theme";
import { t } from "../../lib/i18n";
import {
  recipeSchema,
  type RecipeFormData,
} from "../../lib/schemas/recipe.schema";
import IngredientsEditor from "./IngredientsEditor";
import StepsEditor from "./StepsEditor";

type Props = {
  initialData?: RecipeFormData;
  onSubmit: (data: RecipeFormData) => Promise<void>;
  isLoading: boolean;
  submitLabel?: string;
  manualImageUrlEnabled?: boolean;
  manualImageUrlHint?: string;
  imageHelpText?: string;
  modeNotice?: {
    title: string;
    body: string;
  };
};

type SelectedImageValue = NonNullable<RecipeFormData["image"]>;

function createDefaultValues(initialData?: RecipeFormData): RecipeFormData {
  return {
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    image: initialData?.image,
    is_public: initialData?.is_public ?? false,
    prep_time_min: initialData?.prep_time_min,
    servings: initialData?.servings ?? 4,
    ingredients:
      initialData?.ingredients.length
        ? initialData.ingredients
        : [{ name: "", amount: undefined, unit: "" }],
    steps:
      initialData?.steps.length
        ? initialData.steps
        : [{ description: "", timer_seconds: undefined }],
    tags: initialData?.tags ?? [],
  };
}

export default function RecipeForm({
  initialData,
  onSubmit,
  isLoading,
  submitLabel = t("recipes.form.defaultSubmit"),
  manualImageUrlEnabled = false,
  manualImageUrlHint,
  imageHelpText,
  modeNotice,
}: Props) {
  const defaultValues = useMemo(
    () => createDefaultValues(initialData),
    [initialData],
  );

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RecipeFormData>({
    defaultValues,
    resolver: zodResolver(recipeSchema),
  });

  const [tagInput, setTagInput] = useState("");
  const [imageError, setImageError] = useState<string | null>(null);
  const [isPickingImage, setIsPickingImage] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [selectedImage, setSelectedImage] = useState<RecipeFormData["image"]>(
    defaultValues.image,
  );

  const descriptionValue = watch("description") ?? "";
  const tags = watch("tags");
  const imageValue = selectedImage;

  useEffect(() => {
    reset(defaultValues);
    setTagInput("");
    setImageError(null);
    setIsPickingImage(false);
    setManualImageUrl("");
    setSelectedImage(defaultValues.image);
  }, [defaultValues, reset]);

  const applyPickedImage = (
    image: SelectedImageValue | null | undefined,
  ) => {
    if (!image?.uri) {
      return;
    }

    const nextImage = {
      uri: image.uri,
      fileName: image.fileName ?? undefined,
      mimeType: image.mimeType ?? undefined,
    } satisfies SelectedImageValue;

    setImageError(null);
    setSelectedImage(nextImage);
    setValue("image", nextImage, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    let active = true;

    async function restorePendingImageResult() {
      try {
        const pendingResult = await ImagePicker.getPendingResultAsync();

        if (!active || !pendingResult || "code" in pendingResult) {
          return false;
        }

        if (pendingResult.canceled || !pendingResult.assets?.[0]) {
          return false;
        }

        applyPickedImage({
          uri: pendingResult.assets[0].uri,
          fileName: pendingResult.assets[0].fileName ?? undefined,
          mimeType: pendingResult.assets[0].mimeType ?? undefined,
        });
        return true;
      } catch {
        return false;
      }
    }

    restorePendingImageResult();

    const subscription = AppState.addEventListener(
      "change",
      async (nextStatus: AppStateStatus) => {
        if (nextStatus !== "active" || !isPickingImage) {
          return;
        }

        const restored = await restorePendingImageResult();
        if (restored) {
          setIsPickingImage(false);
        }
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, [isPickingImage]);

  const addTag = (rawValue: string) => {
    const cleaned = rawValue.trim().replace(/^#+/, "").trim();
    if (!cleaned) {
      setTagInput("");
      return;
    }

    const alreadyExists = tags.some(
      (tag) => tag.toLowerCase() === cleaned.toLowerCase(),
    );

    if (alreadyExists || tags.length >= 10) {
      setTagInput("");
      return;
    }

    setValue("tags", [...tags, cleaned], { shouldValidate: true });
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setValue(
      "tags",
      tags.filter((tag) => tag !== tagToRemove),
      { shouldValidate: true },
    );
  };

  const handleTagChange = (value: string) => {
    const trimmed = value.trimEnd();
    if ((value.endsWith(" ") || value.endsWith(",")) && trimmed.length > 0) {
      addTag(trimmed.replace(/,$/, ""));
      return;
    }
    setTagInput(value);
  };

  const launchImageLibrary = async (legacy = false) =>
    ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.8,
      ...(Platform.OS === "android" && legacy ? { legacy: true } : {}),
    });

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setImageError(t("recipes.form.imagePermissionError"));
      return;
    }

    setImageError(null);
    setIsPickingImage(true);

    let result: ImagePicker.ImagePickerResult;

    try {
      result = await launchImageLibrary(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const canRetryWithLegacy =
        Platform.OS === "android" &&
        (message.includes("android.provider.action.PICK_IMAGES") ||
          message.includes("ActivityNotFoundException"));

      if (!canRetryWithLegacy) {
        setIsPickingImage(false);
        setImageError(t("recipes.form.imageLibraryError"));
        return;
      }

      try {
        result = await launchImageLibrary(true);
      } catch {
        setIsPickingImage(false);
        setImageError(
          t("recipes.form.imagePickerUnavailable"),
        );
        return;
      }
    }

    if (result.canceled || !result.assets?.[0]) {
      setIsPickingImage(false);
      return;
    }

    applyPickedImage({
      uri: result.assets[0].uri,
      fileName: result.assets[0].fileName ?? undefined,
      mimeType: result.assets[0].mimeType ?? undefined,
    });
    setIsPickingImage(false);
  };

  const removeImage = () => {
    setImageError(null);
    setManualImageUrl("");
    setSelectedImage(undefined);
    setValue("image", undefined, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const applyManualImageUrl = () => {
    const cleaned = manualImageUrl.trim();

    if (!/^https?:\/\//i.test(cleaned)) {
      setImageError(t("recipes.form.invalidManualImageUrl"));
      return;
    }

    applyPickedImage({
      uri: cleaned,
      fileName: undefined,
      mimeType: undefined,
    });
  };

  const submit = handleSubmit(async (data) => {
    const pendingTag = tagInput.trim().replace(/^#+/, "").replace(/,$/, "").trim();
    const tagsWithPending =
      pendingTag &&
      data.tags.length < 10 &&
      !data.tags.some((tag) => tag.toLowerCase() === pendingTag.toLowerCase())
        ? [...data.tags, pendingTag]
        : data.tags;

    if (tagsWithPending !== data.tags) {
      setValue("tags", tagsWithPending, { shouldValidate: true });
      setTagInput("");
    }

    await onSubmit({
      ...data,
      description: data.description?.trim() ? data.description.trim() : undefined,
      tags: tagsWithPending,
      is_public: !!data.is_public,
      ingredients: data.ingredients.filter(
        (item) => item.name.trim() || item.amount != null || item.unit?.trim(),
      ),
      steps: data.steps.filter(
        (item) => item.description.trim() || item.timer_seconds != null,
      ),
    });
  });

  return (
    <View style={styles.form}>
      {modeNotice ? (
        <View style={styles.noticeCard}>
          <View style={styles.noticeIconWrap}>
            <MaterialIcons
              name="info-outline"
              size={18}
              color={theme.colors.secondary.dark}
            />
          </View>
          <View style={styles.noticeTextWrap}>
            <Text style={styles.noticeTitle}>{modeNotice.title}</Text>
            <Text style={styles.noticeBody}>{modeNotice.body}</Text>
          </View>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.imagePicker, imageValue ? styles.imagePickerFilled : null]}
        activeOpacity={0.9}
        onPress={pickImage}
      >
        {imageValue ? (
          <>
            <Image
              key={imageValue.uri}
              source={{ uri: imageValue.uri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
            <View style={styles.previewOverlay}>
              <TouchableOpacity
                style={styles.previewAction}
                onPress={pickImage}
                activeOpacity={0.9}
              >
                <MaterialIcons name="photo-library" size={16} color="#fff" />
                <Text style={styles.previewActionText}>
                  {t("recipes.form.changeImage")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.previewAction, styles.previewActionSecondary]}
                onPress={removeImage}
                activeOpacity={0.9}
              >
                <MaterialIcons name="close" size={16} color="#fff" />
                <Text style={styles.previewActionText}>{t("recipes.form.removeImage")}</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <View style={styles.imageIconWrap}>
              <MaterialIcons
                name="photo-camera"
                size={22}
                color={theme.colors.secondary.dark}
              />
            </View>
            <Text style={styles.imageTitle}>{t("recipes.form.addImageTitle")}</Text>
            <Text style={styles.imageBody}>
              {t("recipes.form.addImageBody")}
            </Text>
          </>
        )}
      </TouchableOpacity>
      {imageError ? <Text style={styles.errorText}>{imageError}</Text> : null}
      {imageHelpText ? (
        <Text style={styles.helperText}>{imageHelpText}</Text>
      ) : null}
      {isPickingImage ? (
        <Text style={styles.helperText}>{t("recipes.form.pickingImage")}</Text>
      ) : imageValue ? (
        <Text style={styles.helperText}>{t("recipes.form.imageReady")}</Text>
      ) : null}
      {manualImageUrlEnabled ? (
        <View style={styles.manualImageCard}>
          <Text style={styles.label}>{t("recipes.form.manualImageLabel")}</Text>
          <TextInput
            value={manualImageUrl}
            onChangeText={setManualImageUrl}
            placeholder="https://..."
            placeholderTextColor={theme.colors.neutral[400]}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <Text style={styles.helperText}>
            {manualImageUrlHint ??
              t("recipes.form.manualImageHint")}
          </Text>
          <TouchableOpacity
            style={styles.secondaryActionButton}
            onPress={applyManualImageUrl}
            activeOpacity={0.9}
          >
            <Text style={styles.secondaryActionButtonText}>
              {t("recipes.form.applyManualImage")}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>{t("recipes.form.titleLabel")}</Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder={t("recipes.form.titlePlaceholder")}
              placeholderTextColor={theme.colors.neutral[400]}
              style={[styles.input, errors.title ? styles.inputError : null]}
            />
          )}
        />
        {errors.title ? <Text style={styles.errorText}>{errors.title.message}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{t("recipes.form.descriptionLabel")}</Text>
          <Text style={styles.helperText}>{descriptionValue.length}/500</Text>
        </View>
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value ?? ""}
              onChangeText={onChange}
              placeholder={t("recipes.form.descriptionPlaceholder")}
              placeholderTextColor={theme.colors.neutral[400]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[
                styles.input,
                styles.textArea,
                errors.description ? styles.inputError : null,
              ]}
            />
          )}
        />
        {errors.description ? (
          <Text style={styles.errorText}>{errors.description.message}</Text>
        ) : null}
      </View>

      <View style={styles.row}>
        <View style={[styles.fieldGroup, styles.rowField]}>
          <Text style={styles.label}>{t("recipes.form.prepTimeLabel")}</Text>
          <Controller
            control={control}
            name="prep_time_min"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value != null ? `${value}` : ""}
                onChangeText={(text) =>
                  onChange(text.trim() ? Number(text.replace(/[^0-9]/g, "")) : undefined)
                }
                placeholder="30"
                placeholderTextColor={theme.colors.neutral[400]}
                keyboardType="number-pad"
                style={[styles.input, errors.prep_time_min ? styles.inputError : null]}
              />
            )}
          />
          <Text style={styles.helperText}>{t("recipes.form.minutesHelper")}</Text>
          {errors.prep_time_min ? (
            <Text style={styles.errorText}>{errors.prep_time_min.message}</Text>
          ) : null}
        </View>

        <View style={[styles.fieldGroup, styles.rowField]}>
          <Text style={styles.label}>{t("recipes.form.servingsLabel")}</Text>
          <Controller
            control={control}
            name="servings"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value != null ? `${value}` : ""}
                onChangeText={(text) =>
                  onChange(text.trim() ? Number(text.replace(/[^0-9]/g, "")) : undefined)
                }
                placeholder="4"
                placeholderTextColor={theme.colors.neutral[400]}
                keyboardType="number-pad"
                style={[styles.input, errors.servings ? styles.inputError : null]}
              />
            )}
          />
          <Text style={styles.helperText}>{t("recipes.form.servingsHelper")}</Text>
          {errors.servings ? (
            <Text style={styles.errorText}>{errors.servings.message}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>{t("recipes.form.tagsLabel")}</Text>
        <TextInput
          value={tagInput}
          onChangeText={handleTagChange}
          onSubmitEditing={() => addTag(tagInput)}
          placeholder={t("recipes.form.tagsPlaceholder")}
          placeholderTextColor={theme.colors.neutral[400]}
          style={[styles.input, errors.tags ? styles.inputError : null]}
        />
        <Text style={styles.helperText}>
          {t("recipes.form.tagsHelper")}
        </Text>
        {tags.length > 0 ? (
          <View style={styles.tagWrap}>
            {tags.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={styles.tagChip}
                onPress={() => removeTag(tag)}
                activeOpacity={0.85}
              >
                <Text style={styles.tagChipText}>{tag}</Text>
                <MaterialIcons
                  name="close"
                  size={14}
                  color={theme.colors.secondary.dark}
                />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
        {errors.tags ? <Text style={styles.errorText}>{errors.tags.message}</Text> : null}
      </View>

      <Controller
        control={control}
        name="is_public"
        render={({ field: { onChange, value } }) => (
          <View style={styles.publishCard}>
            <View style={styles.publishTextWrap}>
              <Text style={styles.publishTitle}>{t("recipes.form.publishTitle")}</Text>
              <Text style={styles.publishBody}>
                {t("recipes.form.publishBody")}
              </Text>
            </View>
            <Switch
              value={!!value}
              onValueChange={onChange}
              trackColor={{
                false: theme.colors.neutral[200],
                true: theme.colors.secondary[200],
              }}
              thumbColor={value ? theme.colors.secondary.main : "#fff"}
            />
          </View>
        )}
      />

      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>{t("recipes.form.ingredientsTitle")}</Text>
      <Controller
        control={control}
        name="ingredients"
        render={({ field: { onChange, value } }) => (
          <IngredientsEditor value={value} onChange={onChange} />
        )}
      />
      {errors.ingredients ? (
        <Text style={styles.errorText}>{errors.ingredients.message as string}</Text>
      ) : null}

      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>{t("recipes.form.stepsTitle")}</Text>
      <Controller
        control={control}
        name="steps"
        render={({ field: { onChange, value } }) => (
          <StepsEditor value={value} onChange={onChange} />
        )}
      />
      {errors.steps ? (
        <Text style={styles.errorText}>{errors.steps.message as string}</Text>
      ) : null}

      <TouchableOpacity
        style={[styles.submitButton, isLoading ? styles.submitButtonDisabled : null]}
        onPress={submit}
        disabled={isLoading}
        activeOpacity={0.9}
      >
        <Text style={styles.submitButtonText}>
          {isLoading ? t("recipes.form.saving") : submitLabel}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.lg,
  },
  noticeCard: {
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.secondary[100],
    padding: theme.spacing.md,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
  },
  noticeIconWrap: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[50],
    alignItems: "center",
    justifyContent: "center",
  },
  noticeTextWrap: {
    flex: 1,
    gap: 4,
  },
  noticeTitle: {
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "700",
  },
  noticeBody: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.sm,
    lineHeight: theme.typography.lineHeights.base,
  },
  imagePicker: {
    height: 180,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.colors.secondary[200],
    backgroundColor: theme.colors.secondary[50],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
    overflow: "hidden",
  },
  imagePickerFilled: {
    borderStyle: "solid",
    borderColor: theme.colors.neutral[200],
    backgroundColor: theme.colors.neutral[200],
  },
  imageIconWrap: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.full,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.md,
  },
  imageTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: "700",
    color: theme.colors.neutral[900],
  },
  imageBody: {
    marginTop: theme.spacing.xs,
    textAlign: "center",
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  previewImage: {
    ...StyleSheet.absoluteFill,
  },
  previewOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(17,24,39,0.28)",
    justifyContent: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  previewAction: {
    minHeight: 38,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: "rgba(17,24,39,0.68)",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewActionSecondary: {
    backgroundColor: "rgba(127,29,29,0.72)",
  },
  previewActionText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: theme.typography.sizes.sm,
  },
  manualImageCard: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
  },
  fieldGroup: {
    gap: theme.spacing.xs,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.md,
  },
  rowField: {
    flex: 1,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: theme.colors.neutral[800],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "700",
  },
  helperText: {
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.xs,
  },
  input: {
    minHeight: 52,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    backgroundColor: "#fff",
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.neutral[900],
  },
  inputError: {
    borderColor: theme.colors.semantic.error.main,
  },
  textArea: {
    minHeight: 112,
    paddingTop: theme.spacing.md,
  },
  errorText: {
    color: theme.colors.semantic.error.main,
    fontSize: theme.typography.sizes.xs,
    lineHeight: theme.typography.lineHeights.xs,
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary[100],
  },
  tagChipText: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.sm,
    fontWeight: "600",
  },
  publishCard: {
    minHeight: 76,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    backgroundColor: "#fff",
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  publishTextWrap: {
    flex: 1,
    gap: 3,
  },
  publishTitle: {
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.sm,
    fontWeight: "800",
  },
  publishBody: {
    color: theme.colors.neutral[600],
    fontSize: theme.typography.sizes.xs,
    lineHeight: theme.typography.lineHeights.xs,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.neutral[200],
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: "700",
    color: theme.colors.neutral[900],
  },
  submitButton: {
    marginTop: theme.spacing.sm,
    minHeight: 54,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.secondary.main,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  secondaryActionButton: {
    minHeight: 44,
    marginTop: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.neutral[900],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.lg,
  },
  secondaryActionButtonText: {
    color: "#fff",
    fontSize: theme.typography.sizes.sm,
    fontWeight: "700",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: theme.typography.sizes.base,
    fontWeight: "700",
  },
});
