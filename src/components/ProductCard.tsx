import React from "react";
import { useNavigation } from "@react-navigation/native";
import { View, Text, Image, StyleSheet, Pressable } from "react-native";
import { Product } from "../types/product";
import { colors } from "../theme/colors";


export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const navigation = useNavigation<any>();
  const imageSource =
    typeof product.image === "string" ? { uri: product.image } : product.image;

  return (
    <Pressable
  style={styles.card}
  onPress={() =>
    navigation.navigate("ProductDetail", {
      title: product.title,
      image: product.image,
      rating: product.rating,
      reviews: product.reviews,
      price: product.price,
      colors  : product.colors,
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
        <Text style={styles.title}>{product.title}</Text>

        <Text style={styles.rating}>
          ⭐ {product.rating} ({product.reviews})
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price}</Text>
          {product.originalPrice && (
            <Text style={styles.originalPrice}>${product.originalPrice}</Text>
          )}
        </View>

        <View style={styles.colors}>
          {(product.colors ?? []).map((c, i) => (
            <View key={i} style={[styles.colorDot, { backgroundColor: c }]} />
          ))}
        </View>
      </View>
    </Pressable>
  );
};


const styles = StyleSheet.create({
  card: {
    width: "48%",
    backgroundColor: "#fff",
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
    color: "#6A7282",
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
    color: "#6A7282",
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
    borderColor: "#E5E7EB",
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
