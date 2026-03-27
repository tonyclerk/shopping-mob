import { collection, onSnapshot, query, where } from "firebase/firestore";
import { RouteProp, useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { RootStackParamList } from "../navigation/AppNavigator";
import { db } from "../services/firebase";

interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviews: number;
  image: string;
  onSale: boolean;
  category?: string;
  gender?: string;
  createdAt?: number;
}

interface Category {
  name: string;
  image: { uri: string };
}

interface Props {
  route?: RouteProp<RootStackParamList, "FeaturedBrands">;
}

const GENDER_FILTERS = ["Women", "Men", "Children"] as const;
type Gender = (typeof GENDER_FILTERS)[number];

const GENDER_POSSESSIVE: Record<Gender, string> = {
  Women: "Women's",
  Men: "Men's",
  Children: "Children's",
};

function getInitialFilters(category?: string): {
  gender: Gender;
  category: string;
} {
  if (!category) {
    return { gender: "Women", category: "All" };
  }

  const normalized = category.toLowerCase();
  const gender = normalized.includes("women")
    ? "Women"
    : normalized.includes("men")
      ? "Men"
      : normalized.includes("child")
        ? "Children"
        : "Women";
  const matchedCategory =
    CATEGORIES.find((item) => normalized.includes(item.name.toLowerCase()))?.name ??
    "All";

  return { gender, category: matchedCategory };
}

const CATEGORIES: Category[] = [
  {
    name: "All",
    image: {
      uri: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200",
    },
  },
  {
    name: "Shirts",
    image: {
      uri: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200",
    },
  },
  {
    name: "Pants",
    image: {
      uri: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=200",
    },
  },
  {
    name: "T-Shirts",
    image: {
      uri: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200",
    },
  },
  {
    name: "Jackets",
    image: {
      uri: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200",
    },
  },
  {
    name: "Dresses",
    image: {
      uri: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=200",
    },
  },
  {
    name: "Skirts",
    image: {
      uri: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=200",
    },
  },
  {
    name: "Sweaters",
    image: {
      uri: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=200",
    },
  },
  {
    name: "Coats",
    image: {
      uri: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=200",
    },
  },
];

export function FeaturedBrandsScreen({ route }: Props) {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const category = route?.params?.category;
  const brandFilter = route?.params?.brand?.trim() ?? "";
  const headerTitle = route?.params?.headerTitle?.trim() || "Featured Brands";
  const initialFilters = getInitialFilters(category);

  const sw = (value: number) => value * (screenWidth / 440);
  const sh = (value: number) => value * (screenHeight / 956);

  const [selectedGender, setSelectedGender] = useState<Gender>(
    initialFilters.gender,
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialFilters.category,
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nextFilters = getInitialFilters(category);
    setSelectedGender(nextFilters.gender);
    setSelectedCategory(nextFilters.category);
  }, [category]);

  const headerHeight = sh(280);

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      selectedCategory === "All" ||
      product.category?.toLowerCase() === selectedCategory.toLowerCase();
    const genderMatch =
      product.gender?.toLowerCase() === selectedGender.toLowerCase() ||
      product.gender?.toLowerCase() === "unisex";
    const productBrand = product.brand.trim().toLowerCase();
    const matchesBrand =
      brandFilter.length === 0 || productBrand === brandFilter.toLowerCase();

    return categoryMatch && genderMatch && matchesBrand;
  });

  const sectionTitle =
    selectedCategory === "All"
      ? `${GENDER_POSSESSIVE[selectedGender]} Fashion`
      : `${GENDER_POSSESSIVE[selectedGender]} ${selectedCategory}`;

  const subtitleCategory =
    selectedCategory === "All"
      ? `${selectedGender.toLowerCase()}'s fashion`
      : selectedCategory.toLowerCase();
  const sectionSubtitle = `Discover our premium collection of ${subtitleCategory} from top brands`;

  const productRows: Product[][] = [];
  for (let index = 0; index < filteredProducts.length; index += 2) {
    productRows.push(filteredProducts.slice(index, index + 2));
  }

  useEffect(() => {
    const productsQuery = query(
      collection(db, "products"),
      where("status", "==", "live"),
    );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const data = snapshot.docs
          .map((doc) => {
            const raw = doc.data();
            const createdAt =
              typeof raw.createdAt?.toMillis === "function"
                ? raw.createdAt.toMillis()
                : 0;

            return {
              id: doc.id,
              name: raw.title ?? raw.name ?? "",
              brand: raw.brand ?? "",
              price: Number(raw.price) || 0,
              originalPrice:
                raw.originalPrice != null && Number(raw.originalPrice) > 0
                  ? Number(raw.originalPrice)
                  : null,
              rating: Number(raw.rating) || 0,
              reviews: Number(raw.reviews) || 0,
              image: raw.image ?? "",
              onSale:
                raw.originalPrice != null &&
                Number(raw.originalPrice) > Number(raw.price),
              category: raw.category ?? "",
              gender: raw.gender ?? "",
              createdAt,
            } as Product;
          })
          .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

        setProducts(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore error:", error.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#FFFFFF" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + sh(34),
          paddingHorizontal: sw(15.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={[
            styles.sectionTitle,
            { fontSize: sw(24), color: isDark ? "#FFFFFF" : "#121212" },
          ]}
        >
          {sectionTitle}
        </Text>

        <View style={{ height: sh(11.99) }} />

        <Text
          style={[
            styles.sectionSubtitle,
            { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#6A7282" },
          ]}
        >
          {sectionSubtitle}
        </Text>

        <View style={{ height: sh(12) }} />

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#D4AF37"
            style={{ marginTop: 40 }}
          />
        ) : productRows.length === 0 ? (
          <Text
            style={{
              color: isDark ? "#9CA3AF" : "#6A7282",
              textAlign: "center",
              marginTop: 40,
            }}
          >
            No products found.
          </Text>
        ) : (
          productRows.map((row, rowIndex) => (
            <View key={rowIndex}>
              <View style={styles.gridRow}>
                {row.map((product, colIndex) => (
                  <ProductCard
                    key={`${rowIndex}-${colIndex}`}
                    product={product}
                    sw={sw}
                    sh={sh}
                    isDark={isDark}
                    screenWidth={screenWidth}
                  />
                ))}
                {row.length < 2 && (
                  <View style={{ flex: 1, marginLeft: sw(20) }} />
                )}
              </View>
              {rowIndex < productRows.length - 1 && (
                <View style={{ height: sh(20) }} />
              )}
            </View>
          ))
        )}
      </ScrollView>

      <SafeAreaView
        style={[
          styles.headerWrapper,
          {
            backgroundColor: isDark
              ? "rgba(30,30,30,0.95)"
              : "rgba(255,255,255,0.95)",
            borderBottomColor: isDark ? "#2A2A2A" : "#E5E7EB",
          },
        ]}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.headerTopRow,
            {
              height: sh(60),
              paddingHorizontal: sw(10),
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backButton,
              {
                width: sw(35.98),
                height: sw(35.98),
                borderRadius: sw(35.98) / 2,
              },
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={{
                fontSize: sw(20),
                color: isDark ? "#FFFFFF" : "#121212",
              }}
            >
              ←
            </Text>
          </TouchableOpacity>

          <View style={{ width: sw(16) }} />

          <Text
            style={[
              styles.headerTitle,
              { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#101828" },
            ]}
          >
            {headerTitle}
          </Text>
        </View>

        <View
          style={[
            styles.filtersContainer,
            {
              paddingHorizontal: sw(15.99),
              paddingTop: sh(15),
              paddingBottom: sh(6),
            },
          ]}
        >
          <View style={styles.genderRow}>
            {GENDER_FILTERS.map((gender) => {
              const isSelected = selectedGender === gender;

              return (
                <TouchableOpacity
                  key={gender}
                  onPress={() => setSelectedGender(gender)}
                  style={[
                    styles.genderPill,
                    {
                      height: sh(30),
                      paddingHorizontal: sw(19),
                      marginRight: sw(12),
                      borderRadius: 1000,
                      backgroundColor: isSelected
                        ? "#D4AF37"
                        : isDark
                          ? "#2A2A2A"
                          : "#FFFFFF",
                      borderWidth: isSelected ? 0 : 1.1,
                      borderColor: isDark ? "#404040" : "#E5E7EB",
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.genderPillText,
                      {
                        fontSize: sw(12),
                        color: isSelected
                          ? "#FFFFFF"
                          : isDark
                            ? "#D1D5DB"
                            : "#4A5565",
                      },
                    ]}
                  >
                    {gender}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={{ height: sh(15.99) }} />

          <FlatList
            horizontal
            data={CATEGORIES}
            keyExtractor={(item) => item.name}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: sw(4) }}
            ItemSeparatorComponent={() => <View style={{ width: sw(23.99) }} />}
            style={{ height: sh(95.97) }}
            renderItem={({ item: cat }) => {
              const isSelected = selectedCategory === cat.name;

              return (
                <TouchableOpacity
                  onPress={() => setSelectedCategory(cat.name)}
                  style={[styles.categoryItem, { width: sw(63.98) }]}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.categoryCircle,
                      {
                        width: sw(63.98),
                        height: sw(70.98),
                        borderRadius: sw(63.98) / 2,
                        backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                        borderWidth: isSelected ? 3 : 0,
                        borderColor: isSelected ? "#D4AF37" : "transparent",
                        shadowColor: isSelected ? "#D4AF37" : "transparent",
                        shadowOpacity: isSelected ? 1 : 0,
                        shadowRadius: 0,
                        shadowOffset: { width: 0, height: 0 },
                        elevation: 0,
                      },
                    ]}
                  >
                    <Image
                      source={cat.image}
                      style={{
                        width: "100%",
                        height: "100%",
                        borderRadius: sw(63.98) / 2,
                      }}
                      resizeMode="cover"
                    />

                    {isSelected ? (
                      <View
                        style={[
                          StyleSheet.absoluteFillObject,
                          styles.categoryOverlay,
                        ]}
                      >
                        <View
                          style={[
                            styles.categoryCheck,
                            {
                              width: sw(19.98),
                              height: sw(19.98),
                              borderRadius: sw(19.98) / 2,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: sw(10),
                              color: "#FFFFFF",
                              fontWeight: "700",
                            }}
                          >
                            ✓
                          </Text>
                        </View>
                      </View>
                    ) : null}
                  </View>

                  <View style={{ height: sh(11) }} />

                  <Text
                    style={[
                      styles.categoryLabel,
                      {
                        fontSize: sw(12),
                        color: isSelected
                          ? "#D4AF37"
                          : isDark
                            ? "#D1D5DB"
                            : "#4A5565",
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

interface ProductCardProps {
  product: Product;
  sw: (value: number) => number;
  sh: (value: number) => number;
  isDark: boolean;
  screenWidth: number;
}

function ProductCard({
  product,
  sw,
  sh,
  isDark,
  screenWidth,
}: ProductCardProps) {
  const imageWidth = (screenWidth - sw(15.99) * 2 - sw(20)) / 2;
  const imageHeight = imageWidth * (256.11 / 192.09);

  return (
    <View
      style={[
        styles.productCard,
        {
          flex: 1,
          borderRadius: sw(16),
          padding: sw(1.1),
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
        },
      ]}
    >
      <View style={{ position: "relative" }}>
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            style={[styles.productImagePlaceholder, { height: imageHeight }]}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.productImagePlaceholder,
              {
                height: imageHeight,
                backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
              },
            ]}
          >
            <Text
              style={{
                fontSize: sw(48),
                color: isDark ? "#404040" : "#E5E7EB",
              }}
            >
              ?
            </Text>
          </View>
        )}

        {product.onSale ? (
          <View
            style={[
              styles.saleBadge,
              {
                top: sh(11.99),
                left: sw(11.99),
                paddingHorizontal: sw(11.99),
                paddingVertical: sh(3.99),
                borderRadius: 1000,
              },
            ]}
          >
            <Text style={[styles.saleBadgeText, { fontSize: sw(12) }]}>
              SALE
            </Text>
          </View>
        ) : null}
      </View>

      <View style={{ padding: sw(15.99) }}>
        <Text
          style={[
            styles.productName,
            { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#121212" },
          ]}
          numberOfLines={1}
        >
          {product.name}
        </Text>

        <View style={{ height: sh(7.99) }} />

        <View style={styles.ratingRow}>
          <Text style={[styles.star, { fontSize: sw(12) }]}>★</Text>
          <View style={{ width: sw(5.99) }} />
          <Text
            style={[
              styles.ratingText,
              { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#364153" },
            ]}
          >
            {product.rating}
          </Text>
          <View style={{ width: sw(5.99) }} />
          <Text style={[styles.reviewsText, { fontSize: sw(12) }]}>
            ({product.reviews})
          </Text>
        </View>

        <View style={{ height: sh(7.98) }} />

        <View style={styles.priceRow}>
          <Text
            style={[
              styles.price,
              { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#121212" },
            ]}
          >
            ${product.price}
          </Text>
          {product.originalPrice !== null ? (
            <>
              <View style={{ width: sw(8) }} />
              <Text style={[styles.originalPrice, { fontSize: sw(14) }]}>
                ${product.originalPrice}
              </Text>
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 1.1,
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Outfit",
    fontWeight: "700",
  },
  filtersContainer: {},
  genderRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  genderPill: {
    alignItems: "center",
    justifyContent: "center",
  },
  genderPillText: {
    fontFamily: "Arial",
    fontWeight: "700",
  },
  categoryItem: {
    alignItems: "center",
  },
  categoryCircle: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  categoryOverlay: {
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryCheck: {
    backgroundColor: "#D4AF37",
    alignItems: "center",
    justifyContent: "center",
  },
  categoryLabel: {
    fontFamily: "Arial",
    fontWeight: "400",
    textAlign: "center",
  },
  sectionTitle: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 32,
  },
  sectionSubtitle: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 20,
  },
  gridRow: {
    flexDirection: "row",
    gap: 20,
  },
  productCard: {
    borderWidth: 1.1,
    overflow: "hidden",
  },
  productImagePlaceholder: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  saleBadge: {
    position: "absolute",
    backgroundColor: "#D4AF37",
  },
  saleBadgeText: {
    fontFamily: "Arial",
    fontWeight: "700",
    color: "#000000",
    lineHeight: 16,
  },
  productName: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 20,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  star: {
    color: "#F0B100",
  },
  ratingText: {
    fontFamily: "Arial",
    fontWeight: "400",
  },
  reviewsText: {
    fontFamily: "Arial",
    fontWeight: "400",
    color: "#99A1AF",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  price: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 28,
  },
  originalPrice: {
    fontFamily: "Arial",
    fontWeight: "400",
    color: "#99A1AF",
    textDecorationLine: "line-through",
    lineHeight: 20,
  },
});

export default FeaturedBrandsScreen;
