import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
    Dimensions,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { addToCart } from "../services/cartService";
import {
    addToWishlist,
    isWishlisted,
    removeWishlistByProductId,
} from "../services/wishlistService";
const { width } = Dimensions.get("window");

type Props = {
  navigation: any;
  route: any;
};

const ProductDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const theme = {
    bg: isDark ? "#121212" : "#FFFFFF",
    surface: isDark ? "#1E1E1E" : "#F9FAFB",
    text: isDark ? "#F9FAFB" : "#111827",
    textSecondary: isDark ? "#9CA3AF" : "#6A7282",
    border: isDark ? "#374151" : "#E5E7EB",
    overlayCard: isDark ? "rgba(31,41,55,0.9)" : "#FFFFFFEE",
    buttonBg: isDark ? "#D4AF37" : "#111827",
    buttonText: isDark ? "#111827" : "#FFFFFF",
    sizeSelectedBg: isDark ? "#D4AF37" : "#111827",
    sizeSelectedText: isDark ? "#111827" : "#FFFFFF",
  };

  const {
    id = "",
    productId = "",
    product = undefined,
    sellerId = "",
    brand = "",
    title = "",
    image = "",
    rating = 0,
    reviews = 0,
    price = 0,
    description = "",
  } = route.params || {};

  const resolvedProductId = String(
    id || productId || product?.id || product?.productId || title || "",
  ).trim();
  const resolvedImage =
    typeof image === "string"
      ? image
      : typeof image?.uri === "string"
        ? image.uri
        : typeof product?.image === "string"
          ? product.image
          : typeof product?.image?.uri === "string"
            ? product.image.uri
            : "";
  const resolvedSellerId = String(sellerId || product?.sellerId || "").trim();
  const resolvedCategory = String(
    product?.category ?? route.params?.category ?? "",
  );

  const resolvedDescription =
    String(description || product?.description || "").trim() ||
    "Elevate your wardrobe with this premium piece. Crafted from the finest materials ensuring both style and durability.";

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("Beige");
  const [selectedSize, setSelectedSize] = useState("M");
  const [wishlisted, setWishlisted] = useState(false);
  const [showFloatingCartButton, setShowFloatingCartButton] = useState(false);

  useEffect(() => {
    const loadWishlistState = async () => {
      try {
        if (!resolvedProductId) return;
        const exists = await isWishlisted(resolvedProductId);
        setWishlisted(exists);
      } catch (error) {
        console.log("Wishlist state check failed:", error);
      }
    };

    loadWishlistState();
  }, [resolvedProductId]);

  const colors = [
    { name: "Beige", value: "#D2B48C" },
    { name: "Black", value: "#000000" },
    { name: "Green", value: "#556B2F" },
  ];

  const sizes = ["XS", "S", "M", "L", "XL"];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: showFloatingCartButton ? insets.bottom + 100 : 40,
        }}
      >
        <View
          style={[styles.imageContainer, { marginTop: insets.top + 56 }]}
        >
          <Image source={{ uri: resolvedImage }} style={styles.productImage} />

          <View
            style={[styles.priceBadge, { backgroundColor: theme.overlayCard }]}
          >
            <Ionicons name="pricetag-outline" size={16} color="#D4AF37" />
            <Text style={[styles.priceBadgeText, { color: theme.text }]}>
              ${price.toFixed(2)}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.category}>WOMEN COLLECTION</Text>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>

          <View style={styles.ratingRow}>
            <Text style={[styles.rating, { color: theme.text }]}>
              Rating {rating} / 5
            </Text>
            <Text style={[styles.reviews, { color: theme.textSecondary }]}>
              Read {reviews} reviews
            </Text>
          </View>

          <View style={[styles.priceBox, { backgroundColor: theme.surface }]}>
            <Text style={[styles.priceMain, { color: theme.text }]}>
              ${price.toFixed(2)}
            </Text>
            <Text style={[styles.taxText, { color: theme.textSecondary }]}>
              Includes taxes & duties. Free shipping over $500
            </Text>
          </View>

          <Text style={[styles.sectionLabel, { color: theme.text }]}>
            Color: {selectedColor}
          </Text>

          <View style={styles.colorRow}>
            {colors.map((c) => {
              const selected = selectedColor === c.name;
              return (
                <Pressable
                  key={c.name}
                  onPress={() => setSelectedColor(c.name)}
                  style={[
                    styles.colorOuter,
                    { borderColor: selected ? theme.text : "transparent" },
                  ]}
                >
                  <View
                    style={[
                      styles.colorInner,
                      { backgroundColor: c.value, borderColor: theme.border },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.sizeHeader}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>
              Size
            </Text>
            <Text style={[styles.sizeGuide, { color: theme.textSecondary }]}>
              Size Guide
            </Text>
          </View>

          <View style={styles.sizeRow}>
            {sizes.map((s) => {
              const selected = selectedSize === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSelectedSize(s)}
                  style={[
                    styles.sizeBox,
                    { borderColor: theme.border },
                    selected && {
                      backgroundColor: theme.sizeSelectedBg,
                      borderColor: theme.sizeSelectedBg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.sizeText,
                      { color: theme.text },
                      selected && { color: theme.sizeSelectedText },
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.quantityBox, { borderColor: theme.border }]}>
            <Pressable
              onPress={() => quantity > 1 && setQuantity(quantity - 1)}
            >
              <Text style={[styles.qtyButton, { color: theme.text }]}>-</Text>
            </Pressable>

            <Text style={[styles.qtyValue, { color: theme.text }]}>
              {quantity}
            </Text>

            <Pressable onPress={() => setQuantity(quantity + 1)}>
              <Text style={[styles.qtyButton, { color: theme.text }]}>+</Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.addToCart, { backgroundColor: theme.buttonBg }]}
            onPress={async () => {
              try {
                await addToCart({
                  id: resolvedProductId,
                  productId: resolvedProductId,
                  sellerId: resolvedSellerId,
                  title,
                  brand,
                  image: resolvedImage,
                  price,
                  quantity,
                  color: selectedColor,
                  size: selectedSize,
                });
                await Haptics.selectionAsync();
                setShowFloatingCartButton(true);
              } catch (error) {
                console.log("Add to cart failed:", error);
              }
            }}
          >
            <Text style={[styles.addToCartText, { color: theme.buttonText }]}>
              Add to Cart - ${(price * quantity).toFixed(2)}
            </Text>
          </Pressable>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Description
          </Text>
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {resolvedDescription}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.header, { top: insets.top + 10 }]}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={theme.text} />
        </Pressable>

        <View style={styles.headerIcons}>
          <Ionicons name="share-outline" size={22} color={theme.text} />
          <Pressable
            onPress={async () => {
              try {
                if (!resolvedProductId) return;

                if (wishlisted) {
                  await removeWishlistByProductId(resolvedProductId);
                  setWishlisted(false);
                } else {
                  await addToWishlist({
                    id: resolvedProductId,
                    productId: resolvedProductId,
                    title,
                    price,
                    image: resolvedImage,
                    category: resolvedCategory,
                  });
                  setWishlisted(true);
                }
              } catch (error) {
                console.log("Wishlist update failed:", error);
              }
            }}
          >
            <Ionicons
              name={wishlisted ? "heart" : "heart-outline"}
              size={22}
              color={wishlisted ? "#FB2C36" : theme.text}
            />
          </Pressable>
        </View>
      </View>

      {showFloatingCartButton ? (
        <Pressable
          style={[
            styles.floatingCartButton,
            {
              bottom: insets.bottom + 20,
              backgroundColor: theme.buttonBg,
            },
          ]}
          onPress={() => navigation.navigate("Cart")}
        >
          <Ionicons
            name="bag-handle-outline"
            size={24}
            color={theme.buttonText}
          />
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    position: "absolute",
    left: 20,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  headerIcons: {
    flexDirection: "row",
    gap: 18,
  },

  imageContainer: {
    alignItems: "center",
  },

  productImage: {
    width: width - 32,
    height: 380,
    borderRadius: 16,
  },

  priceBadge: {
    position: "absolute",
    bottom: 20,
    right: 30,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  priceBadgeText: {
    fontWeight: "700",
  },

  content: {
    padding: 20,
  },

  category: {
    color: "#D4AF37",
    fontWeight: "600",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginVertical: 10,
  },

  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  rating: { fontWeight: "600" },

  reviews: {
    textDecorationLine: "underline",
  },

  priceBox: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
  },

  priceMain: {
    fontSize: 28,
    fontWeight: "700",
  },

  taxText: {
    fontSize: 12,
    marginTop: 8,
  },

  sectionLabel: {
    fontWeight: "700",
    marginBottom: 10,
  },

  colorRow: {
    flexDirection: "row",
    marginBottom: 20,
  },

  colorOuter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },

  colorInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
  },

  sizeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  sizeGuide: {
    textDecorationLine: "underline",
  },

  sizeRow: {
    flexDirection: "row",
    marginVertical: 15,
  },

  sizeBox: {
    width: 50,
    height: 45,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  sizeText: {
    fontWeight: "600",
  },

  quantityBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 20,
    height: 50,
    marginBottom: 15,
  },

  qtyButton: {
    fontSize: 24,
    fontWeight: "700",
  },

  qtyValue: {
    fontSize: 18,
    fontWeight: "700",
  },

  addToCart: {
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  addToCartText: {
    fontWeight: "600",
  },

  floatingCartButton: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  description: {
    lineHeight: 22,
  },
});
