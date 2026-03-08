import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";

type Props = {
  text: string;
  activeFilters: string[];
  toggleFilter: (text: string) => void;
};

export const FilterPill: React.FC<Props> = ({ text, activeFilters, toggleFilter }) => {
  const active = activeFilters.includes(text);

  return (
    <Pressable
      onPress={() => toggleFilter(text)}
      style={[styles.pill, active && styles.active]}
    >
      <Text style={[styles.text, active && styles.activeText]}>{text}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginRight: 10,
    backgroundColor: "#fff",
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