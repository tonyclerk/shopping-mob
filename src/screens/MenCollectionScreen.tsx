import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { FilterPill } from "../components/FilterPill";
import { ProductCard } from "../components/ProductCard";
import { SubcategoryButton } from "../components/SubcategoryButton";
import { categories, products } from "../data/womenData";

const MenCollectionScreen = ({ navigation }: any) => {
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [sortOption, setSortOption] = useState<string | null>(null);

  console.log("MenCollectionScreen imports:", {
    FilterPill,
    ProductCard,
    SubcategoryButton,
    categories,
    products,
    Ionicons,
  });

  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Pressable style={styles.backRow} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={16} color="#6A7282" />
          <Text style={styles.backText}>Back to Home</Text>
        </Pressable>

        <Text style={styles.title}>Men Collection</Text>

        <View style={styles.filterRow}>
          <FilterPill
            text="Fast Delivery"
            activeFilters={activeFilters}
            toggleFilter={toggleFilter}
          />
          <FilterPill
            text="Highly Rated"
            activeFilters={activeFilters}
            toggleFilter={toggleFilter}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.subRow}>
            {categories.map((c) => (
              <SubcategoryButton
                key={c.name}
                {...c}
                selected={selectedSubcategory === c.name}
                onPress={() => setSelectedSubcategory(c.name)}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.grid}>
          {products.map((p, i) => (
            <ProductCard key={i} product={p} />
          ))}
        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <Pressable style={styles.bottomButton} onPress={() => setShowSort(true)}>
          <Text style={styles.bottomText}>SORT</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable
          style={styles.bottomButton}
          onPress={() => setShowFilter(true)}
        >
          <Text style={styles.bottomText}>FILTER</Text>
        </Pressable>
      </View>

      {showSort && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Sort By</Text>

            {["Price: Low to High", "Price: High to Low", "Highest Rated"].map(
              (option) => (
                <Pressable
                  key={option}
                  style={styles.modalOption}
                  onPress={() => {
                    setSortOption(option);
                    setShowSort(false);
                  }}
                >
                  <Text>{option}</Text>
                </Pressable>
              )
            )}

            <Pressable onPress={() => setShowSort(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      )}

      {showFilter && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Filter</Text>

            {["Fast Delivery", "Highly Rated"].map((filter) => (
              <Pressable
                key={filter}
                style={styles.modalOption}
                onPress={() => toggleFilter(filter)}
              >
                <Text>{filter}</Text>
              </Pressable>
            ))}

            <Pressable onPress={() => setShowFilter(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default MenCollectionScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  backRow: { flexDirection: "row", margin: 20, alignItems: "center" },
  backText: { marginLeft: 6, color: "#6A7282" },
  title: { fontSize: 28, fontWeight: "700", marginHorizontal: 20 },
  filterRow: { flexDirection: "row", margin: 20 },
  subRow: { flexDirection: "row", paddingHorizontal: 20 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 20,
    paddingBottom: 100,
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
  },

  bottomButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  bottomText: {
    fontWeight: "600",
  },

  divider: {
    width: 1,
    backgroundColor: "#E5E7EB",
  },

  modalOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  modal: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 15,
  },

  modalOption: {
    paddingVertical: 12,
  },

  closeText: {
    marginTop: 15,
    textAlign: "center",
    color: "red",
  },
});
