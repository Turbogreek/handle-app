import * as FileSystem from "expo-file-system/legacy";
import type { RecipeFormData } from "./schemas/recipe.schema";
import { supabase } from "./supabase";

const RECIPE_IMAGES_BUCKET = "recipe-images";
const PUBLIC_BUCKET_PATH = `/storage/v1/object/public/${RECIPE_IMAGES_BUCKET}/`;
const AUTH_BUCKET_PATH = `/storage/v1/object/authenticated/${RECIPE_IMAGES_BUCKET}/`;

function getFileExtension(image: NonNullable<RecipeFormData["image"]>) {
  const fileNameExtension = image.fileName?.split(".").pop()?.toLowerCase();
  if (fileNameExtension) {
    return fileNameExtension;
  }

  const mimeExtension = image.mimeType?.split("/").pop()?.toLowerCase();
  if (mimeExtension) {
    return mimeExtension === "jpeg" ? "jpg" : mimeExtension;
  }

  const uriExtension = image.uri.split("?")[0]?.split(".").pop()?.toLowerCase();
  return uriExtension || "jpg";
}

function base64ToArrayBuffer(base64: string) {
  const binaryString = globalThis.atob(base64);
  const bytes = new Uint8Array(binaryString.length);

  for (let index = 0; index < binaryString.length; index += 1) {
    bytes[index] = binaryString.charCodeAt(index);
  }

  return bytes.buffer;
}

export function isRemoteImageUri(uri: string) {
  return /^https?:\/\//i.test(uri);
}

function getRecipeImagePublicPrefixes() {
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

  if (!supabaseUrl) {
    return [];
  }

  return [
    `${supabaseUrl}${PUBLIC_BUCKET_PATH}`,
    `${supabaseUrl}${AUTH_BUCKET_PATH}`,
  ];
}

export function getRecipeImageStoragePath(imageUrl: string) {
  if (!isRemoteImageUri(imageUrl)) {
    return null;
  }

  const normalizedUrl = imageUrl.split("?")[0];

  for (const prefix of getRecipeImagePublicPrefixes()) {
    if (!normalizedUrl.startsWith(prefix)) {
      continue;
    }

    return decodeURIComponent(normalizedUrl.slice(prefix.length));
  }

  return null;
}

export async function removeRecipeImage(imageUrl: string) {
  const storagePath = getRecipeImageStoragePath(imageUrl);

  if (!storagePath) {
    return false;
  }

  const { error } = await supabase.storage
    .from(RECIPE_IMAGES_BUCKET)
    .remove([storagePath]);

  if (error) {
    throw error;
  }

  return true;
}

export async function uploadRecipeImage(
  image: NonNullable<RecipeFormData["image"]>,
  userId: string,
) {
  const base64 = await FileSystem.readAsStringAsync(image.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const extension = getFileExtension(image);
  const filePath = `${userId}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extension}`;

  const { error } = await supabase.storage
    .from(RECIPE_IMAGES_BUCKET)
    .upload(filePath, base64ToArrayBuffer(base64), {
      contentType: image.mimeType ?? `image/${extension}`,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage
    .from(RECIPE_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}
