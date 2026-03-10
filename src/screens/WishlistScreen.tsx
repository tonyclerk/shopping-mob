import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { addToCart } from "../services/cartService";
import {
  getWishlistItems,
  removeWishlistItem,
} from "../services/wishlistService";

interface WishlistItem {
  id: string;
  productId: string;
  image?: string;
  title: string;
  category?: string;
  price: number;
}

const showToast = (message: string) => {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("", message);
  }
};

export function WishlistScreen({ navigation }: any) {
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [items, setItems] = useState<WishlistItem[]>([]);

  const loadWishlist = useCallback(async () => {
    try {
      const data = await getWishlistItems();
      const mapped = (data as any[]).map((item) => ({
        id: String(item.id ?? ""),
        productId: String(item.productId ?? item.id ?? ""),
        image: item.image == null ? "" : String(item.image),
        title: String(item.title ?? ""),
        category: item.category == null ? "" : String(item.category),
        price: Number(item.price ?? 0),
      }));
      setItems(mapped);
    } catch (error) {
      console.log("Load wishlist failed:", error);
      setItems([]);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [loadWishlist]),
  );

  const handleRemove = async (wishlistDocId: string) => {
    try {
      await removeWishlistItem(wishlistDocId);
      setItems((prev) => prev.filter((item) => item.id !== wishlistDocId));
      showToast("Removed from wishlist");
    } catch (error) {
      console.log("Remove wishlist item failed:", error);
      showToast("Failed to remove item");
    }
  };

  const handleAddToCart = async (item: WishlistItem) => {
    try {
      await addToCart({
        id: item.productId,
        productId: item.productId,
        title: item.title,
        price: item.price,
        image: item.image,
        quantity: 1,
      });
      showToast(`${item.title} added to cart`);
    } catch (error) {
      console.log("Wishlist add to cart failed:", error);
      showToast("Failed to add item to cart");
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#121212" : "#F8FAFC" },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      <View
        style={[
          styles.header,
          {
            height: sh(65),
            paddingHorizontal: sw(15.99),
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#2A2A2A" : "#E5E7EB",
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation?.goBack?.()}
          style={[
            styles.backButton,
            {
              width: sw(35.98),
              height: sw(35.98),
              borderRadius: sw(35.98) / 2,
              backgroundColor: isDark ? "#2A2A2A" : "transparent",
            },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            style={{ fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" }}
          >
            {"<-"}
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text
          style={[
            styles.headerTitle,
            { fontSize: sw(20), color: isDark ? "#FFFFFF" : "#111827" },
          ]}
        >
          Wishlist
        </Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text
            style={{ color: isDark ? "#D1D5DB" : "#6A7282", fontSize: sw(16) }}
          >
            Your wishlist is empty.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: sw(16),
            paddingVertical: sh(16),
          }}
          showsVerticalScrollIndicator={false}
        >
          {items.map((item, index) => (
            <View key={item.id}>
              <WishlistCard
                item={item}
                onRemove={() => handleRemove(item.id)}
                onAddToCart={() => handleAddToCart(item)}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
              {index < items.length - 1 && <View style={{ height: sh(16) }} />}
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

interface WishlistCardProps {
  item: WishlistItem;
  onRemove: () => void;
  onAddToCart: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function WishlistCard({
  item,
  onRemove,
  onAddToCart,
  sw,
  sh,
  isDark,
}: WishlistCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: sw(16),
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
          maxHeight: sh(425.1),
        },
      ]}
    >
      <View
        style={[
          styles.imageContainer,
          {
            height: sh(303.95),
            borderTopLeftRadius: sw(16),
            borderTopRightRadius: sw(16),
            backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
          },
        ]}
      >
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            style={styles.itemImage}
            resizeMode="cover"
          />
        ) : (
          <Text
            style={{ fontSize: sw(28), color: isDark ? "#D1D5DB" : "#6A7282" }}
          >
            No image
          </Text>
        )}

        <TouchableOpacity
          onPress={onRemove}
          style={[
            styles.removeButton,
            {
              width: sw(27.96),
              height: sw(27.96),
              borderRadius: sw(27.96) / 2,
              right: sw(7.99),
              top: sh(7.99),
              backgroundColor: isDark
                ? "rgba(30,30,30,0.8)"
                : "rgba(255,255,255,0.8)",
            },
          ]}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text
            style={{ fontSize: sw(13), color: isDark ? "#D1D5DB" : "#99A1AF" }}
          >
            X
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.detailsContainer, { padding: sw(15.99) }]}>
        <Text
          style={[
            styles.itemTitle,
            { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>

        <Text
          style={[
            styles.itemCategory,
            { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
          ]}
        >
          {item.category || "General"}
        </Text>

        <View style={{ height: sh(8) }} />

        <View style={styles.priceRow}>
          <Text
            style={[
              styles.itemPrice,
              { fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            ${item.price}
          </Text>

          <TouchableOpacity
            onPress={onAddToCart}
            style={[
              styles.addButton,
              {
                width: sw(90),
                height: sh(31.99),
                borderRadius: 1000,
                backgroundColor: isDark ? "#FFFFFF" : "#111827",
              },
            ]}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.addButtonText,
                { fontSize: sw(12), color: isDark ? "#111827" : "#FFFFFF" },
              ]}
            >
              Add
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.1,
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontWeight: "700",
    lineHeight: 28,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    borderWidth: 1.1,
    overflow: "hidden",
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  itemImage: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsContainer: {},
  itemTitle: {
    fontWeight: "700",
    lineHeight: 25,
  },
  itemCategory: {
    fontWeight: "400",
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemPrice: {
    fontWeight: "700",
    lineHeight: 24,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontWeight: "600",
    lineHeight: 16,
  },
});

export default WishlistScreen;
