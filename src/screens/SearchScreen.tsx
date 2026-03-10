import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
    FlatList,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    useColorScheme,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TrendingItem {
  rank: string;
  title: string;
  searches: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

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

const BRANDS = [
  "Gucci",
  "Prada",
  "Louis Vuitton",
  "Chanel",
  "Hermès",
  "Dior",
  "Versace",
  "Burberry",
];

const CATEGORIES = ["Women", "Men", "Accessories", "Shoes", "Bags"];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function SearchScreen() {
  const navigation = useNavigation<any>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [searchText, setSearchText] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(
    INITIAL_RECENT_SEARCHES,
  );

  const handleRemoveSearch = (item: string) => {
    setRecentSearches((prev) => prev.filter((s) => s !== item));
  };

  const handleClearAll = () => {
    setRecentSearches([]);
  };

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#F8FAFC" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      {/* ── Gold decorative blur circle ── */}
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

      {/* ── Fixed header (search bar + category chips) ── */}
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
          {/* Row: back button + search input */}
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
            {/* Back button */}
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

            {/* Search input with pinned search icon */}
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
              {/* Search icon — absolutely positioned left */}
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
                placeholder="Search for luxury..."
                placeholderTextColor="#99A1AF"
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Category chips horizontal scroll */}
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
              renderItem={({ item: cat }) => (
                <TouchableOpacity
                  style={[
                    styles.categoryChip,
                    {
                      paddingHorizontal: sw(17),
                      paddingVertical: sh(9),
                      borderRadius: 1000,
                      backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                      borderColor: isDark ? "#404040" : "#F3F4F6",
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
                  onPress={() => {}}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        fontSize: sw(12),
                        color: isDark ? "#FFFFFF" : "#101828",
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </SafeAreaView>
      </View>

      {/* ── Scrollable content ── */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(31.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Recent Searches ── */}
        <View>
          {/* Section header */}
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
                onPress={() => setSearchText(item)}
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

        {/* ── Trending Now ── */}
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
                onPress={() => {}}
              >
                <View style={styles.trendingLeft}>
                  {/* Rank number */}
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
                  {/* Title + searches */}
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

                {/* Arrow circle */}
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

        {/* ── Popular Brands ── */}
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

          {/* Wrap layout — RN has no Wrap, so we use flexWrap on a View */}
          <View style={[styles.brandsWrap, { gap: sw(8) }]}>
            {BRANDS.map((brand) => (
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
                onPress={() => {}}
              >
                <Text
                  style={[
                    styles.brandChipText,
                    { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#4A5565" },
                  ]}
                >
                  {brand}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  // Decorative circle
  decorCircle: {
    position: "absolute",
    backgroundColor: "rgba(212,175,55,0.05)",
    zIndex: 0,
  },
  // Header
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
  // Category chips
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
  // Section headers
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
  // Recent searches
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
  // Trending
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
  // Brands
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
});

// keep default export for older imports
export default SearchScreen;
