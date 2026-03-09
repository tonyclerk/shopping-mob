import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import { addToCart } from "../services/cartService";
import { getProducts } from "../services/productService";

const { width: SW } = Dimensions.get("window");

// ─── TYPES ────────────────────────────────────────────────────────────────────

type Theme = {
  bg: string;
  card: string;
  cardBorder: string;
  header: string;
  headerBorder: string;
  textPrimary: string;
  textSecondary: string;
  iconBg: string;
  iconBorder: string;
  iconColor: string;
  pillBg: string;
  pillText: string;
  strikeText: string;
};

type Category = {
  name: string;
  bgColor: string;
  iconColor: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
};

type Banner = {
  id: string;
  title: string;
  description: string;
  badge: string;
  bg: string;
  image?: string;
};

type BrandItem = {
  id: string;
  name: string;
  rating: number;
  description: string;
  shippingTime: string;
  free: boolean;
  bg: string;
  image?: string;
};

type HomeProduct = {
  id: string;
  sellerId?: string;
  brand: string;
  title: string;
  description?: string;
  rating: number;
  reviews: number;
  price: number;
  originalPrice?: number;
  discount?: string;
  stock?: string | null;
  image?: string;
  bg?: string;
};

type HomeScreenProps = {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
  };
};

// ─── THEME ────────────────────────────────────────────────────────────────────

const getTheme = (isDark: boolean): Theme => ({
  bg: isDark ? "#121212" : "#F9FAFB",
  card: isDark ? "#1E1E1E" : "#FFFFFF",
  cardBorder: isDark ? "#2A2A2A" : "#E5E7EB",
  header: isDark ? "#111827" : "#FFFFFF",
  headerBorder: isDark ? "#374151" : "#E5E7EB",
  textPrimary: isDark ? "#F9FAFB" : "#101828",
  textSecondary: isDark ? "#9CA3AF" : "#6A7282",
  iconBg: isDark ? "#1F2937" : "#F3F4F6",
  iconBorder: isDark ? "#374151" : "#E5E7EB",
  iconColor: isDark ? "#D1D5DB" : "#4A5565",
  pillBg: isDark ? "#2A2A2A" : "#F3F4F6",
  pillText: isDark ? "#D1D5DB" : "#364153",
  strikeText: isDark ? "#6B7280" : "#9CA3AF",
});

// ─── DATA ────────────────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
  {
    name: "Women",
    bgColor: "#FCE7F3",
    iconColor: "#E60076",
    icon: "woman-outline",
  },
  {
    name: "Men",
    bgColor: "#DBEAFE",
    iconColor: "#155DFC",
    icon: "man-outline",
  },
  {
    name: "Accessories",
    bgColor: "#F3E8FF",
    iconColor: "#9810FA",
    icon: "watch-outline",
  },
  {
    name: "Shoes",
    bgColor: "#FFEDD4",
    iconColor: "#F54900",
    icon: "footsteps-outline",
  },
  {
    name: "Watches",
    bgColor: "#F3F4F6",
    iconColor: "#4A5565",
    icon: "time-outline",
  },
  {
    name: "Eyewear",
    bgColor: "#DCFCE7",
    iconColor: "#00A63E",
    icon: "glasses-outline",
  },
  {
    name: "Bags",
    bgColor: "#FEF3C6",
    iconColor: "#E17100",
    icon: "bag-handle-outline",
  },
  {
    name: "Beauty",
    bgColor: "#FFE2E2",
    iconColor: "#E7000B",
    icon: "color-palette-outline",
  },
];

const BANNERS: Banner[] = [
  {
    id: "1",
    title: "Winter Coats",
    description: "Stay warm in style. Exclusive designer brands.",
    badge: "Limited Time",
    bg: "#1a2340",
    image: require("../assets/banner_winter.jpg"),
  },
  {
    id: "2",
    title: "Summer Collection",
    description: "Elegant styles for the season. Up to 50% off.",
    badge: "New Arrivals",
    bg: "#2a1a30",
    image: require("../assets/banner_summer.png"),
  },
  {
    id: "3",
    title: "Luxury Accessories",
    description: "Complete your look with our premium selection.",
    badge: "Featured",
    bg: "#1a2a1a",
    image: require("../assets/banner_luxury.jpg"),
  },
];

const BRANDS_FEATURED: BrandItem[] = [
  {
    id: "1",
    name: "Chanel",
    rating: 5.0,
    description: "Iconic fashion house",
    shippingTime: "Express",
    free: true,
    bg: "#1a1a2a",
    image: require("../assets/brand_chanel.jpg"),
  },
  {
    id: "2",
    name: "Prada",
    rating: 4.9,
    description: "Italian luxury",
    shippingTime: "2-3 days",
    free: false,
    bg: "#2a1a1a",
    image: require("../assets/brand_prada.jpg"),
  },
  {
    id: "3",
    name: "Gucci",
    rating: 4.8,
    description: "Eclectic, contemporary",
    shippingTime: "3-5 days",
    free: true,
    bg: "#1a2a2a",
    image: require("../assets/brand_gucci.jpg"),
  },
  {
    id: "4",
    name: "Louis Vuitton",
    rating: 4.9,
    description: "Art of travel",
    shippingTime: "Express",
    free: true,
    bg: "#2a2a1a",
    image: require("../assets/brand_louis_vuitton.jpg"),
  },
];
const BRANDS_STORES: BrandItem[] = [
  {
    id: "1",
    name: "Urban Outfitters",
    rating: 4.6,
    description: "Streetwear",
    shippingTime: "2-4 days",
    free: false,
    bg: "#1e2a1a",
    image: require("../assets/store_urban.jpg"),
  },
  {
    id: "2",
    name: "Sephora",
    rating: 4.8,
    description: "Beauty",
    shippingTime: "24h",
    free: true,
    bg: "#2a1e2a",
    image: require("../assets/store_sephora.jpg"),
  },
  {
    id: "3",
    name: "Nordstrom",
    rating: 4.9,
    description: "Department",
    shippingTime: "3-5 days",
    free: false,
    bg: "#1a1e2a",
    image: require("../assets/store_nordstrom.jpg"),
  },
  {
    id: "4",
    name: "ASOS",
    rating: 4.5,
    description: "Fashion",
    shippingTime: "2-3 days",
    free: false,
    bg: "#2a1a2a",
    image: require("../assets/store_asos.jpg"),
  },
];
const BRANDS_PURCHASES: BrandItem[] = [
  {
    id: "1",
    name: "Velvet Evening Dress",
    rating: 4.9,
    description: "Zara • Evening Wear",
    shippingTime: "Delivered",
    free: true,
    bg: "#1a2a1e",
    image: require("../assets/purchase_dress.jpg"),
  },
  {
    id: "2",
    name: "Wool Scarf",
    rating: 4.5,
    description: "H&M • Accessories",
    shippingTime: "Delivered",
    free: true,
    bg: "#2a1a1e",
    image: require("../assets/purchase_scarf.jpg"),
  },
  {
    id: "3",
    name: "Classic Aviators",
    rating: 4.7,
    description: "Ray-Ban • Eyewear",
    shippingTime: "Processing",
    free: false,
    bg: "#1e2a2a",
    image: require("../assets/purchase_aviators.jpg"),
  },
  {
    id: "4",
    name: "Leather Crossbody Bag",
    rating: 4.8,
    description: "Gucci • Leather",
    shippingTime: "Shipped",
    free: true,
    bg: "#2a2a2a",
    image: require("../assets/purchase_bag.jpg"),
  },
];
const BRANDS_OFFERS: BrandItem[] = [
  {
    id: "1",
    name: "Designer Handbags Sale",
    rating: 4.9,
    description: "Up to 40% off on premium bags",
    shippingTime: "Ends in 2 days",
    free: true,
    bg: "#1a1a1e",
    image: require("../assets/offer_handbags.jpg"),
  },
  {
    id: "2",
    name: "Summer Footwear",
    rating: 4.7,
    description: "Sandals, heels & more",
    shippingTime: "New Collection",
    free: true,
    bg: "#1e1a1a",
    image: require("../assets/offer_footwear.jpg"),
  },
  {
    id: "3",
    name: "Luxury Watches",
    rating: 4.8,
    description: "Exclusive deals on top brands",
    shippingTime: "Limited Time",
    free: false,
    bg: "#1a1e2a",
    image: require("../assets/offer_watches.jpg"),
  },
  {
    id: "4",
    name: "Men’s Suits Clearance",
    rating: 4.6,
    description: "Up to 50% off on select suits",
    shippingTime: "Ends Soon",
    free: true,
    bg: "#2a1a1e",
    image: require("../assets/offer_suits.jpg"),
  },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { isDark, toggleTheme } = useTheme();
  const t = getTheme(isDark);
  const [products, setProducts] = useState<HomeProduct[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(
          (data as any[]).map((item) => ({
            id: String(item.id ?? ""),
            sellerId:
              item.sellerId == null ? undefined : String(item.sellerId),
            brand: String(item.brand ?? ""),
            title: String(item.title ?? ""),
            description:
              item.description == null ? undefined : String(item.description),
            rating: Number(item.rating ?? 0),
            reviews: Number(item.reviews ?? 0),
            price: Number(item.price ?? 0),
            originalPrice:
              item.originalPrice == null
                ? undefined
                : Number(item.originalPrice),
            discount: item.discount == null ? undefined : String(item.discount),
            stock: item.stock == null ? null : String(item.stock),
            image: item.image == null ? "" : String(item.image),
            bg: item.bg == null ? undefined : String(item.bg),
          })),
        );
      } catch (error) {
        console.log(error);
      }
    };

    fetchProducts();
  }, []);
  // ── Header ─────────────────────────────────────────────────────────────────
  function Header() {
    return (
      <View
        style={[
          styles.header,
          { backgroundColor: t.header, borderBottomColor: t.headerBorder },
        ]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={[
              styles.iconBtn,
              { backgroundColor: t.iconBg, borderColor: t.iconBorder },
            ]}
            onPress={() => navigation && navigation.navigate("Profile")}
          >
            <Ionicons name="person-outline" size={20} color={t.iconColor} />
          </TouchableOpacity>

          <View style={styles.locationBlock}>
            <Text style={[styles.shopToText, { color: t.textSecondary }]}>
              Shop to
            </Text>
            <View style={styles.locationRow}>
              <Text
                style={[styles.locationText, { color: t.textPrimary }]}
                numberOfLines={1}
              >
                New York, USA
              </Text>
              <Ionicons name="chevron-down" size={16} color={t.textPrimary} />
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[
                styles.iconBtn,
                { backgroundColor: t.iconBg, borderColor: t.iconBorder },
              ]}
              onPress={toggleTheme}
            >
              <Ionicons
                name={isDark ? "sunny-outline" : "moon-outline"}
                size={20}
                color={t.iconColor}
              />
            </TouchableOpacity>

            <View style={{ marginLeft: 8 }}>
              <TouchableOpacity
                style={[
                  styles.iconBtn,
                  { backgroundColor: t.iconBg, borderColor: t.iconBorder },
                ]}
                onPress={() =>
                  navigation && navigation.navigate("Notifications")
                }
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={t.iconColor}
                />
              </TouchableOpacity>
              <View style={[styles.notifDot, { borderColor: t.iconBg }]} />
            </View>
          </View>
        </View>
      </View>
    );
  }

  // ── Categories ─────────────────────────────────────────────────────────────
  function Categories() {
    return (
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((cat: Category, i: number) => (
          <TouchableOpacity
            key={String(i)}
            style={styles.categoryItem}
            onPress={() => {
              if (cat.name === "Women" && navigation) {
                navigation.navigate("WomenCollection");
              } else if (cat.name === "Men" && navigation) {
                navigation.navigate("MenCollection");
              } else if (cat.name === "Accessories" && navigation) {
                navigation.navigate("AccessoriesCollection");
              } else if (cat.name === "Shoes" && navigation) {
                navigation.navigate("ShoesCollection");
              } else if (cat.name === "Watches" && navigation) {
                navigation.navigate("WatchesCollection");
              } else if (cat.name === "Eyewear" && navigation) {
                navigation.navigate("EyewearCollection");
              } else if (cat.name === "Bags" && navigation) {
                navigation.navigate("BagsCollection");
              } else if (cat.name === "Beauty" && navigation) {
                navigation.navigate("BeautyCollection");
              }
            }}
          >
            <View
              style={[styles.categoryIconBox, { backgroundColor: cat.bgColor }]}
            >
              <Ionicons name={cat.icon} size={24} color={cat.iconColor} />
            </View>
            <Text
              style={[styles.categoryLabel, { color: t.textSecondary }]}
              numberOfLines={1}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  // ── Section Header ──────────────────────────────────────────────────────────
  function SectionHeader({
    title,
    badge,
    onSeeAll,
  }: {
    title: string;
    badge?: string;
    onSeeAll: () => void;
  }) {
    return (
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Text style={[styles.sectionTitle, { color: t.textPrimary }]}>
            {title}
          </Text>
          {badge ? (
            <View style={styles.hotBadge}>
              <Text style={styles.hotBadgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Product Card ───────────────────────────────────────────────────────────
  function ProductCard({ item }: { item: HomeProduct }) {
    const hasImage = Boolean(item.image && item.image.trim().length > 0);

    return (
      <TouchableOpacity
        style={[
          styles.productCard,
          { backgroundColor: t.card, borderColor: t.cardBorder },
        ]}
        onPress={() =>
          navigation &&
          navigation.navigate("ProductDetail", {
            product: item,
            sellerId: item.sellerId,
            title: item.title,
            description: item.description,
            brand: item.brand,
            image: item.image ?? "",
            price: item.price,
            discount: item.discount,
            stock: item.stock,
            rating: item.rating,
            reviews: item.reviews,
          })
        }
        activeOpacity={0.9}
      >
        <View
          style={[
            styles.productImageBox,
            { backgroundColor: item.bg || "#1f2937" },
          ]}
        >
          {hasImage ? (
            <Image source={{ uri: item.image }} style={styles.productImage} />
          ) : null}
          {item.discount ? (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{item.discount}</Text>
            </View>
          ) : null}
          {item.stock ? (
            <View style={styles.stockBadge}>
              <Text style={styles.stockText}>{item.stock}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.productInfo}>
          <Text style={[styles.productBrand, { color: t.textSecondary }]}>
            {item.brand}
          </Text>
          <Text style={[styles.productTitle, { color: t.textPrimary }]}>
            {item.title}
          </Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFB800" />
            <Text style={[styles.ratingVal, { color: t.textPrimary }]}>
              {" "}
              {item.rating}
            </Text>
            <Text style={[styles.ratingCount, { color: t.textSecondary }]}>
              {" "}
              ({item.reviews})
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.price}>${item.price}</Text>
            {item.originalPrice ? (
              <Text style={[styles.originalPrice, { color: t.strikeText }]}>
                {" "}
                ${item.originalPrice}
              </Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.addToCartBtn}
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
            <Text style={styles.addToCartText}>Add to Cart</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  // ── Brand Card ─────────────────────────────────────────────────────────────
  function BrandCard({ item }: { item: BrandItem }) {
    return (
      <TouchableOpacity
        style={[
          styles.brandCard,
          { backgroundColor: t.card, borderColor: t.cardBorder },
        ]}
        activeOpacity={0.9}
      >
        <View style={[styles.brandImageBox, { backgroundColor: item.bg }]}>
          {item.image && (
            <Image
              source={
                typeof item.image === "string"
                  ? { uri: item.image }
                  : item.image
              }
              style={styles.brandImage}
              resizeMode="cover"
            />
          )}
          {item.free ? (
            <View style={styles.freeBadge}>
              <Ionicons name="car-outline" size={10} color="#000" />
              <Text style={styles.freeText}> Free</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.brandInfo}>
          <View style={styles.brandNameRow}>
            <Text
              style={[styles.brandName, { color: t.textPrimary }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            <View style={[styles.ratingPill, { backgroundColor: t.pillBg }]}>
              <Ionicons name="star" size={10} color="#D4AF37" />
              <Text style={[styles.ratingPillText, { color: t.pillText }]}>
                {" "}
                {item.rating}
              </Text>
            </View>
          </View>
          <Text
            style={[styles.brandDesc, { color: t.textSecondary }]}
            numberOfLines={1}
          >
            {item.description}
          </Text>
          <View style={styles.shippingRow}>
            <Ionicons name="car-outline" size={11} color={t.textSecondary} />
            <Text style={[styles.shippingText, { color: t.textSecondary }]}>
              {" "}
              Free
            </Text>
            <View style={{ width: 8 }} />
            <Ionicons name="time-outline" size={11} color={t.textSecondary} />
            <Text
              style={[
                styles.shippingText,
                { color: t.textSecondary, flexShrink: 1 },
              ]}
              numberOfLines={1}
            >
              {" "}
              {item.shippingTime}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // ── Brand Section ──────────────────────────────────────────────────────────
  function BrandSection({ title, data }: { title: string; data: BrandItem[] }) {
    return (
      <View style={{ marginTop: 32 }}>
        <SectionHeader
          title={title}
          onSeeAll={() => navigation && navigation.navigate("FeaturedBrands")}
        />
        <FlatList
          data={data}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item: BrandItem) => item.id}
          contentContainerStyle={{ paddingHorizontal: 4 }}
          renderItem={({ item }: { item: BrandItem }) => (
            <BrandCard item={item} />
          )}
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ backgroundColor: t.bg }}
      >
        <Categories />

        <View style={styles.mainPad}>
          {/* Banners */}
          <FlatList
            data={BANNERS}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item: Banner) => item.id}
            snapToInterval={SW - 32}
            decelerationRate="fast"
            renderItem={({ item }: { item: Banner }) => (
              <View style={[styles.bannerCard, { backgroundColor: item.bg }]}>
                {item.image && (
                  <Image
                    source={
                      typeof item.image === "string"
                        ? { uri: item.image }
                        : item.image
                    }
                    style={styles.bannerImage}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.bannerOverlay} />
                <View style={styles.bannerContent}>
                  <View style={styles.bannerBadge}>
                    <Text style={styles.bannerBadgeText}>{item.badge}</Text>
                  </View>
                  <Text style={styles.bannerTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.bannerDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                </View>
              </View>
            )}
          />

          {/* Today's Deals */}
          <View style={{ marginTop: 32 }}>
            <SectionHeader
              title="Today's Deals"
              badge="HOT"
              onSeeAll={() =>
                navigation && navigation.navigate("FeaturedBrands")
              }
            />
            <FlatList
              data={products}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item: HomeProduct, index: number) =>
                item.id || `${item.title}-${index}`
              }
              renderItem={({ item }: { item: HomeProduct }) => (
                <ProductCard item={item} />
              )}
              style={{ marginTop: 16 }}
            />
          </View>

          <BrandSection title="Featured Brands" data={BRANDS_FEATURED} />
          <BrandSection title="Your Favourite Stores" data={BRANDS_STORES} />
          <BrandSection title="Recent Purchases" data={BRANDS_PURCHASES} />

          {/* Monthly Offers */}
          <View style={{ marginTop: 32 }}>
            <SectionHeader
              title="Monthly offers 💥"
              onSeeAll={() =>
                navigation && navigation.navigate("FeaturedBrands")
              }
            />
            <FlatList
              data={BRANDS_OFFERS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item: BrandItem) => item.id}
              contentContainerStyle={{ paddingHorizontal: 4 }}
              renderItem={({ item }: { item: BrandItem }) => (
                <BrandCard item={item} />
              )}
              style={{ marginTop: 16 }}
            />
          </View>

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Floating Search + Cart */}
      <View style={styles.floatingActions}>
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation && navigation.navigate("Search")}
          activeOpacity={0.9}
        >
          <Ionicons name="search" size={20} color="#FFF" />
          <Text style={styles.searchBarText}>Search</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => navigation && navigation.navigate("Cart")}
          activeOpacity={0.9}
        >
          <Ionicons
            name="bag-handle-outline"
            size={20}
            color={isDark ? "#111827" : "#FFF"}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Header
  header: {
    paddingTop:
      Platform.OS === "ios" ? 54 : (StatusBar.currentHeight ?? 24) + 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerRow: { flexDirection: "row", alignItems: "center" },
  locationBlock: { flex: 1, marginLeft: 12 },
  locationRow: { flexDirection: "row", alignItems: "center" },
  shopToText: { fontSize: 12, fontWeight: "400" as const },
  locationText: { fontSize: 14, fontWeight: "700" as const, flexShrink: 1 },
  headerActions: { flexDirection: "row", alignItems: "center" },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    right: 6,
    top: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FB2C36",
    borderWidth: 1.5,
  },

  // Categories
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingTop: 12,
    marginBottom: 4,
  },
  categoryItem: { width: "25%", alignItems: "center", marginBottom: 16 },
  categoryIconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: "500" as const,
    marginTop: 6,
    textAlign: "center",
  },

  // Main padding
  mainPad: { paddingHorizontal: 16 },

  // Banners
  bannerCard: {
    width: SW - 32,
    height: 210,
    borderRadius: 16,
    marginRight: 12,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  bannerContent: { padding: 20 },
  bannerBadge: {
    backgroundColor: "#D4AF37",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  bannerBadgeText: { fontSize: 12, fontWeight: "600" as const, color: "#000" },
  bannerTitle: {
    fontSize: 24,
    fontWeight: "900" as const,
    color: "#FFF",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  bannerDesc: { fontSize: 12, color: "rgba(255,255,255,0.8)" },

  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },

  // Section Header
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "700" as const },
  hotBadge: {
    marginLeft: 8,
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  hotBadgeText: { fontSize: 10, fontWeight: "700" as const, color: "#FFF" },
  seeAll: { fontSize: 14, fontWeight: "600" as const, color: "#D4AF37" },

  // Product Card
  productCard: {
    width: 220,
    marginRight: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  productImageBox: { height: 200 },
  productImage: { width: "100%", height: "100%" },
  discountBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#D4AF37",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  discountText: { fontSize: 12, fontWeight: "700" as const, color: "#FFF" },
  stockBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stockText: { fontSize: 10, fontWeight: "600" as const, color: "#FFF" },
  productInfo: { padding: 14 },
  productBrand: { fontSize: 12, fontWeight: "600" as const },
  productTitle: { fontSize: 16, fontWeight: "700" as const, marginTop: 4 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  ratingVal: { fontSize: 14, fontWeight: "600" as const },
  ratingCount: { fontSize: 12 },
  priceRow: { flexDirection: "row", alignItems: "baseline", marginTop: 10 },
  price: { fontSize: 20, fontWeight: "700" as const, color: "#D4AF37" },
  originalPrice: { fontSize: 14, textDecorationLine: "line-through" },
  addToCartBtn: {
    marginTop: 14,
    backgroundColor: "#D4AF37",
    borderRadius: 100,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartText: { fontSize: 14, fontWeight: "700" as const, color: "#FFF" },

  // Brand Card
  brandCard: {
    width: 170,
    marginRight: 14,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  brandImageBox: {
    height: 155,
    margin: 10,
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
  brandImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  freeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D4AF37",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
    margin: 8,
  },
  freeText: { fontSize: 10, fontWeight: "700" as const, color: "#000" },
  brandInfo: { paddingHorizontal: 12, paddingBottom: 12 },
  brandNameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandName: { fontSize: 14, fontWeight: "700" as const, flex: 1 },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    marginLeft: 6,
  },
  ratingPillText: { fontSize: 11 },
  brandDesc: { fontSize: 12, marginTop: 3 },
  shippingRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  shippingText: { fontSize: 11 },

  // Floating Search Bar
  floatingActions: {
    position: "absolute",
    bottom: 28,
    left: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  searchBar: {
    height: 54,
    flex: 1,
    backgroundColor: "#D4AF37",
    borderRadius: 100,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  cartBtn: {
    width: 54,
    height: 54,
    marginLeft: 10,
    borderRadius: 27,
    backgroundColor: "#D4AF37",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  searchBarText: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFF",
    marginLeft: 8,
  },
});
