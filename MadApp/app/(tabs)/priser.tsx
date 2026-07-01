import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../constants/theme";

const offers = [
  {
    title: "Tomater på dåse",
    store: "Netto",
    price: "8,95 kr",
    note: "God til supper, saucer og gryderetter",
  },
  {
    title: "Frisk pasta",
    store: "Føtex",
    price: "19,00 kr",
    note: "Passer godt til hurtige hverdagsretter",
  },
  {
    title: "Kyllingebryst",
    store: "Bilka",
    price: "42,50 kr",
    note: "Ugens proteinvalg til meal prep",
  },
];

export default function TilbudScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.badge}>
          <Ionicons
            name="pricetags-outline"
            size={20}
            color={theme.colors.secondary.dark}
          />
        </View>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Tilbud</Text>
          <Text style={styles.subtitle}>
            Et hurtigt overblik over varer du kan bygge retter ud fra
          </Text>
        </View>
      </View>

      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>På vej</Text>
        <Text style={styles.heroTitle}>Tilbudsflowet bliver næste store spor</Text>
        <Text style={styles.heroBody}>
          Her samler vi snart tilbud, kæder og inspiration side om side med
          opskrifterne. Indtil da har du en enkel visning til styling og test.
        </Text>
      </View>

      {offers.map((offer) => (
        <View key={`${offer.store}-${offer.title}`} style={styles.offerCard}>
          <View style={styles.offerTop}>
            <View>
              <Text style={styles.offerStore}>{offer.store}</Text>
              <Text style={styles.offerTitle}>{offer.title}</Text>
            </View>
            <Text style={styles.offerPrice}>{offer.price}</Text>
          </View>
          <Text style={styles.offerNote}>{offer.note}</Text>
          <TouchableOpacity style={styles.offerButton} activeOpacity={0.9}>
            <Text style={styles.offerButtonText}>Brug i opskrift</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.neutral[50],
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: 120,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.secondary[100],
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: "800",
    color: theme.colors.neutral[900],
  },
  subtitle: {
    marginTop: 2,
    color: theme.colors.neutral[500],
    fontSize: theme.typography.sizes.sm,
  },
  heroCard: {
    padding: theme.spacing.xl,
    borderRadius: 24,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    marginBottom: theme.spacing.lg,
  },
  heroEyebrow: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.xs,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  heroTitle: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.sizes.xl,
    lineHeight: theme.typography.lineHeights.xl,
    fontWeight: "800",
    color: theme.colors.neutral[900],
  },
  heroBody: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  offerCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.neutral[200],
    marginBottom: theme.spacing.md,
  },
  offerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  offerStore: {
    color: theme.colors.secondary.dark,
    fontSize: theme.typography.sizes.xs,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.9,
  },
  offerTitle: {
    marginTop: 4,
    color: theme.colors.neutral[900],
    fontSize: theme.typography.sizes.lg,
    fontWeight: "700",
  },
  offerPrice: {
    color: theme.colors.secondary.main,
    fontSize: theme.typography.sizes.lg,
    fontWeight: "800",
  },
  offerNote: {
    marginTop: theme.spacing.sm,
    color: theme.colors.neutral[600],
    lineHeight: theme.typography.lineHeights.base,
  },
  offerButton: {
    alignSelf: "flex-start",
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.secondary[100],
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
  },
  offerButtonText: {
    color: theme.colors.secondary.dark,
    fontWeight: "700",
  },
});
