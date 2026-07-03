import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../constants/theme";
import { t } from "../../lib/i18n";

function TabLabel({
  label,
  focused,
}: {
  label: string;
  focused: boolean;
}) {
  return (
    <Text style={[styles.tabLabel, focused ? styles.tabLabelActive : null]}>
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: theme.colors.secondary.main,
        tabBarInactiveTintColor: theme.colors.neutral[400],
        tabBarStyle: styles.tabBar,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.recipes"),
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "book" : "book-outline"}
                size={22}
                color={color}
              />
              <TabLabel label={t("tabs.recipes")} focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="opdag"
        options={{
          title: t("tabs.discover"),
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "compass" : "compass-outline"}
                size={22}
                color={color}
              />
              <TabLabel label={t("tabs.discover")} focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="lager"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="priser"
        options={{
          title: t("tabs.offers"),
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "pricetags" : "pricetags-outline"}
                size={22}
                color={color}
              />
              <TabLabel label={t("tabs.offers")} focused={focused} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    height: 78,
    borderTopWidth: 0,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: theme.spacing.lg,
    paddingTop: 14,
    paddingBottom: 14,
    ...theme.shadows.lg,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    minWidth: 72,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.colors.neutral[400],
  },
  tabLabelActive: {
    color: theme.colors.secondary.main,
  },
});
