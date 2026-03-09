import { useNavigation } from "@react-navigation/native";
import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { Product } from "../types/product";

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();

  const imageSource =
    typeof product.image === "string" ? { uri: product.image } : product.image;

  const theme = {
    card: isDark ? "#1E1E1E" : "#fff",
    text: isDark ? "#F9FAFB" : "#111827",
    textSecondary: isDark ? "#9CA3AF" : "#6A7282",
    border: isDark ? "#374151" : "#E5E7EB",
  };

  return (
    <Pressable
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={() =>
        navigation.navigate("ProductDetail", {
          id: (product as any).id,
          productId: (product as any).productId,
          sellerId: (product as any).sellerId,
          title: product.title,
          image: product.image,
          rating: product.rating,
          reviews: product.reviews,
          price: product.price,
          description: (product as any).description,
          colors: product.colors,
        })
      }
    >
      <Image source={imageSource} style={styles.image} />

      {product.hasSale && (
        <View style={styles.saleBadge}>
          <Text style={styles.saleText}>SALE</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={[styles.title, { color: theme.text }]}>
          {product.title}
        </Text>

        <Text style={[styles.rating, { color: theme.textSecondary }]}>
          Rating {product.rating} ({product.reviews})
        </Text>

        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: theme.text }]}>
            ${product.price}
          </Text>
          {product.originalPrice != null && product.originalPrice > 0 && (
            <Text
              style={[styles.originalPrice, { color: theme.textSecondary }]}
            >
              ${product.originalPrice}
            </Text>
          )}
        </View>

        <View style={styles.colors}>
          {(product.colors ?? []).map((c, i) => (
            <View
              key={i}
              style={[
                styles.colorDot,
                { backgroundColor: c, borderColor: theme.border },
              ]}
            />
          ))}
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "48%",
    borderRadius: 16,
    marginBottom: 20,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 200,
  },
  info: {
    padding: 10,
  },
  title: {
    fontWeight: "700",
    marginBottom: 6,
  },
  rating: {
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
  },
  originalPrice: {
    marginLeft: 10,
    textDecorationLine: "line-through",
  },
  colors: {
    flexDirection: "row",
    marginTop: 8,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 6,
    borderWidth: 2,
  },
  saleBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#D4AF37",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  saleText: {
    fontSize: 10,
    fontWeight: "700",
  },
});
