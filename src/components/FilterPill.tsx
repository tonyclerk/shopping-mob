import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

type Props = {
  text: string;
  activeFilters: string[];
  toggleFilter: (text: string) => void;
};

export const FilterPill: React.FC<Props> = ({ text, activeFilters, toggleFilter }) => {
  const { isDark } = useTheme();
  const active = activeFilters.includes(text);
  const theme = {
    border: isDark ? "#374151" : "#E5E7EB",
    bg: isDark ? "#1F2937" : "#fff",
    text: isDark ? "#D1D5DB" : "#4A5565",
  };

  return (
    <Pressable
      onPress={() => toggleFilter(text)}
      style={[
        styles.pill,
        { borderColor: theme.border, backgroundColor: theme.bg },
        active && styles.active,
      ]}
    >
      <Text style={[styles.text, { color: theme.text }, active && styles.activeText]}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
  },
  active: {
    backgroundColor: "#D4AF37",
    borderColor: "#D4AF37",
  },
  text: {
    fontSize: 12,
    color: "#4A5565",
  },
  activeText: {
    color: "#000",
    fontWeight: "600",
  },
});
