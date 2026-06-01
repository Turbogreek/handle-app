import React from 'react';
import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

export default function RecipesLayout() {
  return <Stack screenOptions={{ headerShown: true }} />;
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: theme.colors.primary.main,
  },
});
