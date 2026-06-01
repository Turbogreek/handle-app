import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

export default function CreateRecipe() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Opret opskrift (placeholder)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: theme.typography.sizes.lg, fontWeight: '700' },
});
