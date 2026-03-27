import { Ionicons } from "@expo/vector-icons";
import { RouteProp } from "@react-navigation/native";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FilterPill } from "../components/FilterPill";
import { ProductCard } from "../components/ProductCard";
import { SubcategoryButton } from "../components/SubcategoryButton";
import { useTheme } from "../context/ThemeContext";
import { categories as bagsCategories } from "../data/bagsData";
import { categories as shoesCategories } from "../data/shoesData";
import { categories as watchesCategories } from "../data/watchesData";
import { db } from "../services/firebase";
import { RootStackParamList } from "../navigation/AppNavigator";
import {
  productMatchesAnyKeyword,
  productMatchesSelection,
} from "../utils/productMatching";

type CategoryChip = {
  name: string;
  image: any;
};

type OfferProduct = {
  id: string;
  sellerId?: string;
  title: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  image: string | { uri: string };
  colors: string[];
  hasSale?: boolean;
  description?: string;
  category?: string;
  subcategory?: string;
  gender?: string;
};

type OfferKey = "handbags" | "footwear" | "watches" | "mens-suits";

type Props = {
  navigation: any;
  route: RouteProp<RootStackParamList, "OfferCollection">;
};

const mensSuitCategories: CategoryChip[] = [
  {
    name: "All",
    image: {
      uri: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=300&h=300&fit=crop",
    },
  },
  {
    name: "Suits",
    image: {
      uri: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=300&h=300&fit=crop",
    },
  },
];

const OFFER_CONFIG: Record<
  OfferKey,
  {
    title: string;
    categories: CategoryChip[];
    categoryKeywords: string[];
    emptyMessage: string;
    defaultSubcategory?: string;
    requireMen?: boolean;
  }
> = {
  handbags: {
    title: "Designer Handbags Sale",
    categories: bagsCategories,
    categoryKeywords: ["bag", "bags", "handbag", "handbags"],
    emptyMessage: "No limited-time handbag offers available yet.",
    defaultSubcategory: "Handbags",
  },
  footwear: {
    title: "Summer Footwear",
    categories: shoesCategories,
    categoryKeywords: ["shoe", "shoes", "footwear"],
    emptyMessage: "No limited-time footwear offers available yet.",
  },
  watches: {
    title: "Luxury Watches",
    categories: watchesCategories,
    categoryKeywords: ["watch", "watches"],
    emptyMessage: "No limited-time watch offers available yet.",
    defaultSubcategory: "Luxury",
  },
  "mens-suits": {
    title: "Men's Suits Clearance",
    categories: mensSuitCategories,
    categoryKeywords: ["suit", "suits"],
    emptyMessage: "No limited-time men's suit offers available yet.",
    requireMen: true,
  },
};

const isTrueFlag = (value: unknown): boolean => {
  if (value === true) return true;
  if (typeof value === "string") {
    return value.trim().toLowerCase() === "true";
  }
  if (typeof value === "number") {
    return value === 1;
  }
  return false;
};

const isMenValue = (value: unknown): boolean => {
  if (typeof value !== "string") return false;
  const normalized = value.trim().toLowerCase();
  return (
    normalized === "men" ||
    normalized === "man" ||
    normalized === "male" ||
    normalized === "gents" ||
    normalized === "mens"
  );
};

export default function OfferCollectionScreen({ navigation, route }: Props) {
  const { isDark } = useTheme();
  const offerKey = route.params?.offerKey ?? "handbags";
  const config = OFFER_CONFIG[offerKey];

  const theme = {
    bg: isDark ? "#121212" : "#F8FAFC",
    text: isDark ? "#F9FAFB" : "#111827",
    textSecondary: isDark ? "#9CA3AF" : "#6A7282",
    surface: isDark ? "#1E1E1E" : "#fff",
    border: isDark ? "#374151" : "#E5E7EB",
  };

  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [sortOption, setSortOption] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(
    config.defaultSubcategory ?? "All",
  );
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [products, setProducts] = useState<OfferProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedSubcategory(config.defaultSubcategory ?? "All");
  }, [config.defaultSubcategory, offerKey]);

  useEffect(() => {
    const productsQuery = query(
      collection(db, "products"),
      where("status", "==", "live"),
    );

    const unsub = onSnapshot(
      productsQuery,
      (snapshot) => {
        const mapped = snapshot.docs
          .map((doc) => {
            const d = doc.data();
            const createdAt =
              typeof d.createdAt?.toMillis === "function"
                ? d.createdAt.toMillis()
                : 0;

            return {
              id: doc.id,
              sellerId: d.sellerId == null ? "" : String(d.sellerId),
              title: d.title ?? d.name ?? "",
              rating: Number(d.rating) || 0,
              reviews: Number(d.reviews) || 0,
              price: Number(d.price) || 0,
              originalPrice:
                d.originalPrice != null ? Number(d.originalPrice) : undefined,
              image: d.image ? { uri: d.image } : "",
              colors: Array.isArray(d.colors)
                ? d.colors.filter((value: unknown) => typeof value === "string")
                : [],
              hasSale: Boolean(d.hasSale),
              description: d.description == null ? "" : String(d.description),
              category: d.category ?? "",
              subcategory: d.subcategory ?? d.category ?? "",
              gender:
                d.gender ?? d.department ?? d.targetAudience ?? d.sex ?? "",
              limitedtimeoffer:
                d.limitedtimeoffer ?? d.limitedTimeOffer ?? d.limited_offer,
              createdAt,
            };
          })
          .filter((item) => isTrueFlag((item as any).limitedtimeoffer))
          .filter((item) => productMatchesAnyKeyword(item, config.categoryKeywords))
          .filter((item) =>
            config.requireMen ? isMenValue(item.gender) : true,
          )
          .sort((a, b) => (b as any).createdAt - (a as any).createdAt) as OfferProduct[];

        setProducts(mapped);
        setLoading(false);
      },
      () => {
        setProducts([]);
        setLoading(false);
      },
    );

    return () => unsub();
  }, [config]);

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter)
        ? prev.filter((f) => f !== filter)
        : [...prev, filter],
    );
  };

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((item) => {
      if (
        selectedSubcategory !== "All" &&
        !productMatchesSelection(item, selectedSubcategory)
      ) {
        return false;
      }

      if (activeFilters.includes("Highly Rated") && item.rating < 4.5) {
        return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      if (sortOption === "Price: Low to High") return a.price - b.price;
      if (sortOption === "Price: High to Low") return b.price - a.price;
      if (sortOption === "Highest Rated") return b.rating - a.rating;
      return 0;
    });
  }, [activeFilters, products, selectedSubcategory, sortOption]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView>
        <Pressable style={styles.backRow} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={16} color={theme.textSecondary} />
          <Text style={[styles.backText, { color: theme.textSecondary }]}>
            Back to Home
          </Text>
        </Pressable>

        <Text style={[styles.title, { color: theme.text }]}>{config.title}</Text>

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
            {config.categories.map((category) => (
              <SubcategoryButton
                key={category.name}
                {...category}
                selected={selectedSubcategory === category.name}
                onPress={() => setSelectedSubcategory(category.name)}
              />
            ))}
          </View>
        </ScrollView>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#D4AF37"
            style={{ marginTop: 60 }}
          />
        ) : visibleProducts.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {config.emptyMessage}
          </Text>
        ) : (
          <View style={styles.grid}>
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Pressable
          style={styles.bottomButton}
          onPress={() => setShowSort(true)}
        >
          <Text style={[styles.bottomText, { color: theme.text }]}>SORT</Text>
        </Pressable>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <Pressable
          style={styles.bottomButton}
          onPress={() => setShowFilter(true)}
        >
          <Text style={[styles.bottomText, { color: theme.text }]}>FILTER</Text>
        </Pressable>
      </View>

      {showSort ? (
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Sort By
            </Text>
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
                  <Text style={{ color: theme.text }}>{option}</Text>
                </Pressable>
              ),
            )}
            <Pressable onPress={() => setShowSort(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {showFilter ? (
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Filter
            </Text>
            {["Fast Delivery", "Highly Rated"].map((filter) => (
              <Pressable
                key={filter}
                style={styles.modalOption}
                onPress={() => toggleFilter(filter)}
              >
                <Text style={{ color: theme.text }}>{filter}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => setShowFilter(false)}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backRow: { flexDirection: "row", margin: 20, alignItems: "center" },
  backText: { marginLeft: 6 },
  title: { fontSize: 28, fontWeight: "700", marginHorizontal: 20 },
  filterRow: { flexDirection: "row", margin: 20 },
  subRow: { flexDirection: "row", paddingHorizontal: 20 },
  emptyText: {
    textAlign: "center",
    marginTop: 60,
    fontSize: 16,
  },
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
    borderTopWidth: 1,
  },
  bottomButton: { flex: 1, justifyContent: "center", alignItems: "center" },
  bottomText: { fontWeight: "600" },
  divider: { width: 1 },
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
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 15 },
  modalOption: { paddingVertical: 12 },
  closeText: { marginTop: 15, textAlign: "center", color: "red" },
});
