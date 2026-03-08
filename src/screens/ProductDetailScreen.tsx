import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { addToCart } from "../services/cartService";

const { width } = Dimensions.get("window");

type Props = {
  navigation: any;
  route: any;
};

const ProductDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    brand = "",
    title = "",
    image = "",
    rating = 0,
    reviews = 0,
    price = 0,
  } = route.params || {};

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("Beige");
  const [selectedSize, setSelectedSize] = useState("M");

  const colors = [
    { name: "Beige", value: "#D2B48C" },
    { name: "Black", value: "#000000" },
    { name: "Green", value: "#556B2F" },
  ];

  const sizes = ["XS", "S", "M", "L", "XL"];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* IMAGE SECTION */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: image }} style={styles.productImage} />

          <View style={styles.priceBadge}>
            <Ionicons name="pricetag-outline" size={16} color="#D4AF37" />
            <Text style={styles.priceBadgeText}>${price.toFixed(2)}</Text>
          </View>
        </View>

        {/* CONTENT */}
        <View style={styles.content}>
          <Text style={styles.category}>WOMEN COLLECTION</Text>
          <Text style={styles.title}>{title}</Text>

          <View style={styles.ratingRow}>
            <Text style={styles.rating}>⭐ {rating} / 5</Text>
            <Text style={styles.reviews}>Read {reviews} reviews</Text>
          </View>

          {/* PRICE BOX */}
          <View style={styles.priceBox}>
            <Text style={styles.priceMain}>${price.toFixed(2)}</Text>
            <Text style={styles.taxText}>
              Includes taxes & duties. Free shipping over $500
            </Text>
          </View>

          {/* COLOR */}
          <Text style={styles.sectionLabel}>Color: {selectedColor}</Text>

          <View style={styles.colorRow}>
            {colors.map((c) => {
              const selected = selectedColor === c.name;
              return (
                <Pressable
                  key={c.name}
                  onPress={() => setSelectedColor(c.name)}
                  style={[
                    styles.colorOuter,
                    selected && styles.colorOuterSelected,
                  ]}
                >
                  <View
                    style={[styles.colorInner, { backgroundColor: c.value }]}
                  />
                </Pressable>
              );
            })}
          </View>

          {/* SIZE */}
          <View style={styles.sizeHeader}>
            <Text style={styles.sectionLabel}>Size</Text>
            <Text style={styles.sizeGuide}>Size Guide</Text>
          </View>

          <View style={styles.sizeRow}>
            {sizes.map((s) => {
              const selected = selectedSize === s;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSelectedSize(s)}
                  style={[styles.sizeBox, selected && styles.sizeBoxSelected]}
                >
                  <Text
                    style={[
                      styles.sizeTextSelected,
                      selected && styles.sizeTextSelected,
                    ]}
                  >
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* QUANTITY */}
          <View style={styles.quantityBox}>
            <Pressable
              onPress={() => quantity > 1 && setQuantity(quantity - 1)}
            >
              <Text style={styles.qtyButton}>−</Text>
            </Pressable>

            <Text style={styles.qtyValue}>{quantity}</Text>

            <Pressable onPress={() => setQuantity(quantity + 1)}>
              <Text style={styles.qtyButton}>+</Text>
            </Pressable>
          </View>

          {/* ADD TO CART */}
          <Pressable
            style={styles.addToCart}
            onPress={async () => {
              await addToCart({
                title,
                brand,
                image,
                price,
                quantity,
                color: selectedColor,
                size: selectedSize,
              });

              navigation.navigate("Cart");
            }}
          >
            <Text style={styles.addToCartText}>
              Add to Cart - ${(price * quantity).toFixed(2)}
            </Text>
          </Pressable>

          {/* DESCRIPTION */}
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            Elevate your wardrobe with this premium piece. Crafted from the
            finest materials ensuring both style and durability.
          </Text>
        </View>
      </ScrollView>

      {/* FIXED HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </Pressable>

        <View style={styles.headerIcons}>
          <Ionicons name="share-outline" size={22} />
          <Ionicons name="heart-outline" size={22} />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },

  header: {
    position: "absolute",
    top: 10,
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
    marginTop: 60,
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
    backgroundColor: "#FFFFFFEE",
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
    color: "#6A7282",
  },

  priceBox: {
    backgroundColor: "#F9FAFB",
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
    color: "#6A7282",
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
  },

  colorOuterSelected: {
    borderWidth: 1,
    borderColor: "#111827",
  },

  colorInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  sizeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  sizeGuide: {
    textDecorationLine: "underline",
    color: "#6A7282",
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
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  sizeBoxSelected: {
    backgroundColor: "#111827",
  },

  sizeTextSelected: {
    color: "#FFFFFF",
  },

  quantityBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
    backgroundColor: "#111827",
    height: 50,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  addToCartText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  description: {
    color: "#4A5565",
    lineHeight: 22,
  },
});
