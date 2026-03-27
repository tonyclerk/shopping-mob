import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { addToCart } from "../services/cartService";
import { getProducts } from "../services/productService";

interface TrendingItem {
  rank: string;
  title: string;
  searches: string;
}

interface SearchProduct {
  id: string;
  sellerId?: string;
  title: string;
  description?: string;
  brand: string;
  category?: string;
  image: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  discount?: string;
  stock?: string | null;
}

const INITIAL_RECENT_SEARCHES = [
  "Designer Handbags",
  "Silk Scarf",
  "Gold Necklace",
  "Summer Dress",
  "Leather Jacket",
];

const TRENDING_ITEMS: TrendingItem[] = [
  { rank: "01", title: "Luxury Watches", searches: "2.5k searches" },
  { rank: "02", title: "Evening Dresses", searches: "1.8k searches" },
  { rank: "03", title: "Designer Shoes", searches: "1.5k searches" },
  { rank: "04", title: "Leather Bags", searches: "1.2k searches" },
  { rank: "05", title: "Gold Jewelry", searches: "980 searches" },
];

const FALLBACK_BRANDS = [
  "Gucci",
  "Prada",
  "Louis Vuitton",
  "Chanel",
  "Dior",
  "Versace",
  "Burberry",
];

const CATEGORIES = ["Women", "Men", "Accessories", "Shoes", "Bags"];

export function SearchScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>(
    INITIAL_RECENT_SEARCHES,
  );
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(
          (data as any[]).map((item) => ({
            id: String(item.id ?? ""),
            sellerId:
              item.sellerId == null ? undefined : String(item.sellerId ?? ""),
            title: String(item.title ?? item.name ?? ""),
            description:
              item.description == null ? undefined : String(item.description),
            brand: String(item.brand ?? ""),
            category:
              item.category == null ? undefined : String(item.category ?? ""),
            image: String(item.image ?? ""),
            rating: Number(item.rating ?? 0),
            reviews: Number(item.reviews ?? 0),
            price: Number(item.price ?? 0),
            originalPrice:
              item.originalPrice == null
                ? undefined
                : Number(item.originalPrice),
            discount:
              item.discount == null ? undefined : String(item.discount ?? ""),
            stock: item.stock == null ? null : String(item.stock),
          })),
        );
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const normalizedQuery = searchText.trim().toLowerCase();
  const showResults = normalizedQuery.length > 0 || selectedCategory !== null;

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        !selectedCategory ||
        (product.category ?? "").trim().toLowerCase() ===
          selectedCategory.toLowerCase();

      const searchPool = [
        product.title,
        product.brand,
        product.category ?? "",
        product.description ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        normalizedQuery.length === 0 || searchPool.includes(normalizedQuery);

      return matchesCategory && matchesSearch;
    });
  }, [normalizedQuery, products, selectedCategory]);

  const popularBrands = useMemo(() => {
    const dynamicBrands = Array.from(
      new Set(
        products
          .map((product) => product.brand.trim())
          .filter((brand) => brand.length > 0),
      ),
    );

    return dynamicBrands.length > 0 ? dynamicBrands : FALLBACK_BRANDS;
  }, [products]);

  const handleRemoveSearch = (item: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== item));
  };

  const handleClearAll = () => {
    setRecentSearches([]);
  };

  const commitSearch = (value: string) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return;
    }

    setSearchText(trimmedValue);
    setRecentSearches((prev) =>
      [trimmedValue, ...prev.filter((item) => item.toLowerCase() !== trimmedValue.toLowerCase())].slice(
        0,
        6,
      ),
    );
  };

  const openProduct = (item: SearchProduct) => {
    navigation.navigate("ProductDetail", {
      product: item,
      id: item.id,
      sellerId: item.sellerId,
      title: item.title,
      description: item.description,
      brand: item.brand,
      image: item.image,
      price: item.price,
      category: item.category,
      rating: item.rating,
      reviews: item.reviews,
    });
  };

  const renderResultCard = (item: SearchProduct) => {
    const hasImage = Boolean(item.image && item.image.trim().length > 0);

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.resultCard,
          {
            backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
            borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
          },
        ]}
        activeOpacity={0.9}
        onPress={() => openProduct(item)}
      >
        <View
          style={[
            styles.resultImageBox,
            { backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB" },
          ]}
        >
          {hasImage ? (
            <Image source={{ uri: item.image }} style={styles.resultImage} />
          ) : (
            <Text style={{ color: "#99A1AF", fontSize: sw(12) }}>No Image</Text>
          )}
        </View>

        <View style={styles.resultContent}>
          <Text
            style={[
              styles.resultBrand,
              { color: isDark ? "#D1D5DB" : "#6A7282" },
            ]}
            numberOfLines={1}
          >
            {item.brand || "Unknown Brand"}
          </Text>
          <Text
            style={[
              styles.resultTitle,
              { color: isDark ? "#FFFFFF" : "#101828" },
            ]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text
            style={[
              styles.resultMeta,
              { color: isDark ? "#9CA3AF" : "#6A7282" },
            ]}
            numberOfLines={1}
          >
            {(item.category || "Uncategorized").trim()} • {item.rating.toFixed(1)} ({item.reviews})
          </Text>

          <View style={styles.resultFooter}>
            <View style={styles.resultPriceRow}>
              <Text style={styles.resultPrice}>${item.price}</Text>
              {item.originalPrice ? (
                <Text
                  style={[
                    styles.resultOriginalPrice,
                    { color: isDark ? "#6B7280" : "#9CA3AF" },
                  ]}
                >
                  ${item.originalPrice}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.resultButton}
              activeOpacity={0.85}
              onPress={async () => {
                try {
                  await addToCart(item);
                  alert("Added to cart");
                } catch (error) {
                  console.log(error);
                }
              }}
            >
              <Text style={styles.resultButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#F8FAFC" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      <View
        style={[
          styles.decorCircle,
          {
            width: sw(499.99),
            height: sh(499.99),
            borderRadius: sw(499.99) / 2,
            left: sw(189.46),
            top: -sh(250),
          },
        ]}
        pointerEvents="none"
      />

      <View
        style={[
          styles.headerWrapper,
          {
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#2A2A2A" : "#F3F4F6",
            paddingBottom: sh(1.1),
          },
        ]}
      >
        <SafeAreaView>
          <View
            style={[
              styles.searchRow,
              {
                height: sh(71.97),
                paddingHorizontal: sw(15.99),
                paddingVertical: sh(15.99),
              },
            ]}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[
                styles.backButton,
                {
                  width: sw(39.99),
                  height: sw(39.99),
                  borderRadius: sw(39.99) / 2,
                  backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                },
              ]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text
                style={{
                  fontSize: sw(18),
                  color: isDark ? "#FFFFFF" : "#101828",
                }}
              >
                ←
              </Text>
            </TouchableOpacity>

            <View style={{ width: sw(12) }} />

            <View
              style={[
                styles.searchBox,
                {
                  height: sh(48),
                  borderRadius: sw(14),
                  backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                },
              ]}
            >
              <View style={[styles.searchIconWrapper, { left: sw(15.99) }]}>
                <Text style={{ fontSize: sw(14), color: "#99A1AF" }}>🔍</Text>
              </View>

              <TextInput
                style={[
                  styles.searchInput,
                  {
                    fontSize: sw(16),
                    paddingLeft: sw(44),
                    paddingRight: sw(48),
                    color: isDark ? "#FFFFFF" : "#101828",
                  },
                ]}
                value={searchText}
                onChangeText={setSearchText}
                onSubmitEditing={() => commitSearch(searchText)}
                placeholder="Search for products..."
                placeholderTextColor="#99A1AF"
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View
            style={{
              height: sh(50),
              paddingLeft: sw(15.99),
              paddingTop: sh(8),
              paddingBottom: sh(8),
            }}
          >
            <FlatList
              horizontal
              data={CATEGORIES}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              ItemSeparatorComponent={() => (
                <View style={{ width: sw(7.99) }} />
              )}
              renderItem={({ item: cat }) => {
                const isSelected = selectedCategory === cat;

                return (
                  <TouchableOpacity
                    style={[
                      styles.categoryChip,
                      {
                        paddingHorizontal: sw(17),
                        paddingVertical: sh(9),
                        borderRadius: 1000,
                        backgroundColor: isSelected
                          ? "#D4AF37"
                          : isDark
                            ? "#2A2A2A"
                            : "#FFFFFF",
                        borderColor: isSelected
                          ? "#D4AF37"
                          : isDark
                            ? "#404040"
                            : "#F3F4F6",
                        ...(isDark
                          ? {}
                          : {
                              shadowColor: "#000",
                              shadowOpacity: 0.1,
                              shadowRadius: 3,
                              shadowOffset: { width: 0, height: 1 },
                              elevation: 1,
                            }),
                      },
                    ]}
                    activeOpacity={0.75}
                    onPress={() =>
                      setSelectedCategory((prev) => (prev === cat ? null : cat))
                    }
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        {
                          fontSize: sw(12),
                          color: isSelected
                            ? "#FFFFFF"
                            : isDark
                              ? "#FFFFFF"
                              : "#101828",
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </SafeAreaView>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(31.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#D4AF37" />
          </View>
        ) : showResults ? (
          <View>
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#101828" },
                ]}
              >
                Search Results
              </Text>
              <Text
                style={[
                  styles.resultCount,
                  { color: isDark ? "#9CA3AF" : "#6A7282" },
                ]}
              >
                {filteredProducts.length} item
                {filteredProducts.length === 1 ? "" : "s"}
              </Text>
            </View>

            <View style={{ height: sh(15.99) }} />

            {filteredProducts.length > 0 ? (
              filteredProducts.map((item) => (
                <View key={item.id} style={{ marginBottom: sh(12) }}>
                  {renderResultCard(item)}
                </View>
              ))
            ) : (
              <View
                style={[
                  styles.emptyState,
                  {
                    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                    borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.emptyStateTitle,
                    { color: isDark ? "#FFFFFF" : "#101828" },
                  ]}
                >
                  No products found
                </Text>
                <Text
                  style={[
                    styles.emptyStateText,
                    { color: isDark ? "#9CA3AF" : "#6A7282" },
                  ]}
                >
                  Try a different keyword, brand, or category filter.
                </Text>
              </View>
            )}
          </View>
        ) : (
          <>
            <View>
              <View style={styles.sectionHeader}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#101828" },
                  ]}
                >
                  Recent Searches
                </Text>
                <TouchableOpacity
                  onPress={handleClearAll}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <Text style={[styles.clearAllText, { fontSize: sw(12) }]}>
                    CLEAR ALL
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: sh(15.99) }} />

              {recentSearches.map((item, index) => (
                <View key={item}>
                  <TouchableOpacity
                    style={[
                      styles.recentItem,
                      {
                        height: sh(43.99),
                        paddingHorizontal: sw(11.99),
                        borderRadius: sw(14),
                      },
                    ]}
                    activeOpacity={0.7}
                    onPress={() => commitSearch(item)}
                  >
                    <View style={styles.recentItemLeft}>
                      <Text style={{ fontSize: sw(14), color: "#99A1AF" }}>🕐</Text>
                      <View style={{ width: sw(11.99) }} />
                      <Text
                        style={[
                          styles.recentItemText,
                          {
                            fontSize: sw(14),
                            color: isDark ? "#D1D5DB" : "#4A5565",
                          },
                        ]}
                      >
                        {item}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveSearch(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text
                        style={{
                          fontSize: sw(14),
                          color: isDark ? "#D1D5DB" : "#4A5565",
                        }}
                      >
                        ✕
                      </Text>
                    </TouchableOpacity>
                  </TouchableOpacity>
                  {index < recentSearches.length - 1 && (
                    <View style={{ height: sh(3.99) }} />
                  )}
                </View>
              ))}
            </View>

            <View style={{ height: sh(31.99) }} />

            <View>
              <View style={styles.trendingHeader}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#101828" },
                  ]}
                >
                  Trending Now
                </Text>
                <View style={{ width: sw(8) }} />
                <Text style={{ fontSize: sw(14), color: "#D4AF37" }}>🔥</Text>
              </View>

              <View style={{ height: sh(15.99) }} />

              {TRENDING_ITEMS.map((item, index) => (
                <View key={item.rank}>
                  <TouchableOpacity
                    style={[
                      styles.trendingItem,
                      {
                        height: sh(73.17),
                        paddingHorizontal: sw(15.99),
                        borderRadius: sw(16),
                        backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                        borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
                        ...(isDark
                          ? {}
                          : {
                              shadowColor: "#000",
                              shadowOpacity: 0.1,
                              shadowRadius: 3,
                              shadowOffset: { width: 0, height: 1 },
                              elevation: 2,
                            }),
                      },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => commitSearch(item.title)}
                  >
                    <View style={styles.trendingLeft}>
                      <Text
                        style={[
                          styles.trendingRank,
                          {
                            fontSize: sw(20),
                            color: isDark ? "#404040" : "#E5E7EB",
                          },
                        ]}
                      >
                        {item.rank}
                      </Text>
                      <View style={{ width: sw(15.99) }} />
                      <View>
                        <Text
                          style={[
                            styles.trendingTitle,
                            {
                              fontSize: sw(16),
                              color: isDark ? "#FFFFFF" : "#101828",
                            },
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[styles.trendingSearches, { fontSize: sw(10) }]}
                        >
                          {item.searches}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.arrowCircle,
                        {
                          width: sw(31.99),
                          height: sw(31.99),
                          borderRadius: sw(31.99) / 2,
                          backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                        },
                      ]}
                    >
                      <Text style={{ fontSize: sw(12), color: "#99A1AF" }}>›</Text>
                    </View>
                  </TouchableOpacity>
                  {index < TRENDING_ITEMS.length - 1 && (
                    <View style={{ height: sh(12) }} />
                  )}
                </View>
              ))}
            </View>

            <View style={{ height: sh(31.99) }} />

            <View>
              <Text
                style={[
                  styles.sectionTitle,
                  { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#101828" },
                ]}
              >
                Popular Brands
              </Text>

              <View style={{ height: sh(15.99) }} />

              <View style={[styles.brandsWrap, { gap: sw(8) }]}>
                {popularBrands.map((brand) => (
                  <TouchableOpacity
                    key={brand}
                    style={[
                      styles.brandChip,
                      {
                        paddingHorizontal: sw(21.1),
                        paddingVertical: sh(11.2),
                        borderRadius: 1000,
                        backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                        borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
                        ...(isDark
                          ? {}
                          : {
                              shadowColor: "#000",
                              shadowOpacity: 0.1,
                              shadowRadius: 3,
                              shadowOffset: { width: 0, height: 1 },
                              elevation: 1,
                            }),
                      },
                    ]}
                    activeOpacity={0.75}
                    onPress={() => commitSearch(brand)}
                  >
                    <Text
                      style={[
                        styles.brandChipText,
                        {
                          fontSize: sw(14),
                          color: isDark ? "#FFFFFF" : "#4A5565",
                        },
                      ]}
                    >
                      {brand}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  decorCircle: {
    position: "absolute",
    backgroundColor: "rgba(212,175,55,0.05)",
    zIndex: 0,
  },
  headerWrapper: {
    borderBottomWidth: 1.1,
    zIndex: 10,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  searchBox: {
    flex: 1,
    justifyContent: "center",
    overflow: "hidden",
  },
  searchIconWrapper: {
    position: "absolute",
    top: 0,
    bottom: 0,
    justifyContent: "center",
    zIndex: 1,
  },
  searchInput: {
    fontFamily: "Outfit",
    fontWeight: "400",
    lineHeight: 20,
    padding: 0,
  },
  categoryChip: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryChipText: {
    fontFamily: "Outfit",
    fontWeight: "600",
    lineHeight: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontFamily: "Playfair Display",
    fontWeight: "700",
    lineHeight: 28,
  },
  clearAllText: {
    fontFamily: "Arial",
    fontWeight: "400",
    color: "#D4AF37",
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recentItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  recentItemText: {
    fontFamily: "Outfit",
    fontWeight: "400",
    lineHeight: 20,
  },
  trendingHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  trendingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.1,
  },
  trendingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  trendingRank: {
    fontFamily: "Playfair Display",
    fontWeight: "900",
    lineHeight: 28,
  },
  trendingTitle: {
    fontFamily: "Outfit",
    fontWeight: "600",
    lineHeight: 24,
  },
  trendingSearches: {
    fontFamily: "Arial",
    fontWeight: "400",
    color: "#99A1AF",
    lineHeight: 15,
    letterSpacing: 0.5,
  },
  arrowCircle: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  brandsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  brandChip: {
    borderWidth: 1.1,
  },
  brandChipText: {
    fontFamily: "Outfit",
    fontWeight: "500",
    lineHeight: 20,
  },
  loadingState: {
    paddingVertical: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  resultCount: {
    fontFamily: "Outfit",
    fontSize: 13,
    fontWeight: "500",
  },
  resultCard: {
    flexDirection: "row",
    borderWidth: 1.1,
    borderRadius: 18,
    overflow: "hidden",
  },
  resultImageBox: {
    width: 112,
    height: 138,
    alignItems: "center",
    justifyContent: "center",
  },
  resultImage: {
    width: "100%",
    height: "100%",
  },
  resultContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  resultBrand: {
    fontFamily: "Outfit",
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 18,
  },
  resultTitle: {
    fontFamily: "Outfit",
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 22,
    marginTop: 2,
  },
  resultMeta: {
    fontFamily: "Outfit",
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 18,
    marginTop: 6,
  },
  resultFooter: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultPriceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  resultPrice: {
    fontFamily: "Outfit",
    fontSize: 18,
    fontWeight: "700",
    color: "#D4AF37",
  },
  resultOriginalPrice: {
    fontFamily: "Outfit",
    fontSize: 13,
    fontWeight: "400",
    marginLeft: 8,
    textDecorationLine: "line-through",
  },
  resultButton: {
    minWidth: 64,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#D4AF37",
    alignItems: "center",
    justifyContent: "center",
  },
  resultButtonText: {
    fontFamily: "Outfit",
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  emptyState: {
    borderWidth: 1.1,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 24,
  },
  emptyStateTitle: {
    fontFamily: "Outfit",
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 22,
  },
  emptyStateText: {
    fontFamily: "Outfit",
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 20,
    marginTop: 6,
  },
});

export default SearchScreen;
