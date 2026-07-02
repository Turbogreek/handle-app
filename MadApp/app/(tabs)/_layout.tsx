import React from "react";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../constants/theme";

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

function CreateButton({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.createWrap}>
      <Pressable style={styles.createButton} onPress={onPress}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  const router = useRouter();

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
          title: "Opskrifter",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "book" : "book-outline"}
                size={22}
                color={color}
              />
              <TabLabel label="Opskrifter" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="opdag"
        options={{
          title: "Opdag",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "compass" : "compass-outline"}
                size={22}
                color={color}
              />
              <TabLabel label="Opdag" focused={focused} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          tabBarButton: () => (
            <CreateButton onPress={() => router.push("/recipes/create")} />
          ),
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
          title: "Tilbud",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.tabItem}>
              <Ionicons
                name={focused ? "pricetags" : "pricetags-outline"}
                size={22}
                color={color}
              />
              <TabLabel label="Tilbud" focused={focused} />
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
  createWrap: {
    top: -20,
    justifyContent: "center",
    alignItems: "center",
  },
  createButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: theme.colors.secondary.main,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 5,
    borderColor: theme.colors.neutral[50],
    ...theme.shadows.md,
  },
});
