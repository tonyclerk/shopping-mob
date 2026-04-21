import { useNavigation } from "@react-navigation/native";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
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
import { auth, db } from "../services/firebase";

type OrderStatus =
  | "Placed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

interface OrderData {
  orderId: string;
  orderNumber: string;
  date: string;
  price: number;
  status: OrderStatus;
  statusColor: string;
  statusBgColor: string;
  statusBorderColor: string;
  productCount: number;
  previewImages: string[];
}

const STATUS_EMOJI: Record<OrderStatus, string> = {
  Placed: "P",
  Processing: "R",
  Shipped: "S",
  Delivered: "D",
  Cancelled: "C",
};

function normalizeStatus(status: string): OrderStatus {
  const value = status.trim().toLowerCase();
  if (value === "pending") return "Processing";
  if (value === "accepted") return "Processing";
  if (value === "placed") return "Placed";
  if (value === "delivered") return "Delivered";
  if (value === "shipped") return "Shipped";
  if (value === "cancelled" || value === "canceled") return "Cancelled";
  if (value === "processing") return "Processing";
  return "Processing";
}

function getStatusColors(status: OrderStatus) {
  if (status === "Delivered") {
    return {
      statusColor: "#00A63E",
      statusBgColor: "#F0FDF4",
      statusBorderColor: "#DCFCE7",
    };
  }

  if (status === "Shipped") {
    return {
      statusColor: "#F54900",
      statusBgColor: "#FFF7ED",
      statusBorderColor: "#FFEDD4",
    };
  }

  if (status === "Processing") {
    return {
      statusColor: "#155DFC",
      statusBgColor: "#EFF6FF",
      statusBorderColor: "#DBEAFE",
    };
  }

  if (status === "Cancelled") {
    return {
      statusColor: "#DC2626",
      statusBgColor: "#FEF2F2",
      statusBorderColor: "#FEE2E2",
    };
  }

  return {
    statusColor: "#7C3AED",
    statusBgColor: "#F5F3FF",
    statusBorderColor: "#E9D5FF",
  };
}

export function MyOrdersScreen() {
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const navigation = useNavigation<any>();
  const [orders, setOrders] = useState<OrderData[]>([]);

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    const user = auth.currentUser;
    if (!user) return;

    const ordersRef = query(
      collection(db, "users", user.uid, "orders"),
      orderBy("createdAt", "desc"),
    );

    const snapshot = await getDocs(ordersRef);

    const data: OrderData[] = snapshot.docs.map((docSnapshot) => {
      const raw: any = docSnapshot.data();
      const status = normalizeStatus(String(raw.status ?? "placed"));
      const previewImages = Array.isArray(raw.items)
        ? raw.items
            .map((item: any) => String(item?.image ?? "").trim())
            .filter((image: string) => image.length > 0)
            .slice(0, 3)
        : [];

      return {
        orderId: docSnapshot.id,
        orderNumber:
          String(raw.orderNumber ?? "").trim() ||
          docSnapshot.id.slice(0, 10).toUpperCase(),
        date: raw.createdAt?.toDate?.().toLocaleDateString() ?? "Recently",
        price: Number(
          raw.total ??
            Number(raw.subtotal ?? 0) +
              Number(raw.shippingCost ?? 0) +
              Number(raw.tax ?? 0),
        ),
        status,
        ...getStatusColors(status),
        productCount: Array.isArray(raw.items) ? raw.items.length : 1,
        previewImages,
      };
    });

    setOrders(data);
  }

  const handleViewDetails = (order: OrderData) => {
    navigation.navigate("OrderDetail", {
      orderId: order.orderId,
      orderNumber: order.orderNumber,
    });
  };

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#F8FAFC" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      <SafeAreaView
        style={[
          styles.headerSafeArea,
          {
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#374151" : "#E5E7EB",
          },
        ]}
      >
        <View
          style={[
            styles.header,
            {
              height: sh(65),
              paddingLeft: sw(15.99),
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
                fontSize: sw(16),
                color: isDark ? "#F9FAFB" : "#000000",
              }}
            >
              {"<"}
            </Text>
          </TouchableOpacity>

          <View style={{ width: sw(15.99) }} />

          <Text
            style={[
              styles.headerTitle,
              { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            My Orders
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(20),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {orders.map((order, index) => (
          <View key={order.orderId}>
            <OrderCard
              order={order}
              sw={sw}
              sh={sh}
              isDark={isDark}
              onViewDetails={() => handleViewDetails(order)}
            />
            {index < orders.length - 1 ? (
              <View style={{ height: sh(23.99) }} />
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

interface OrderCardProps {
  order: OrderData;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
  onViewDetails: () => void;
}

function OrderCard({ order, sw, sh, isDark, onViewDetails }: OrderCardProps) {
  const avatarCount = Math.min(order.productCount, 3);
  const avatarStripWidth =
    avatarCount <= 1 ? sw(39.99) : avatarCount === 2 ? sw(67.99) : sw(95.99);

  return (
    <View
      style={[
        styles.card,
        {
          paddingTop: sh(21.1),
          paddingHorizontal: sw(21.1),
          paddingBottom: 1.1,
          borderRadius: 16,
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
        },
      ]}
    >
      <View style={styles.cardHeaderRow}>
        <View style={{ flex: 1, marginRight: sw(8) }}>
          <View style={styles.orderNumberRow}>
            <Text
              style={[
                styles.orderNumber,
                { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
              numberOfLines={1}
            >
              {order.orderNumber}
            </Text>

            <View style={{ width: sw(7.99) }} />

            <View
              style={[
                styles.statusBadge,
                {
                  height: sh(22.18),
                  paddingHorizontal: sw(9),
                  backgroundColor: order.statusBgColor,
                  borderColor: order.statusBorderColor,
                  borderRadius: 8,
                },
              ]}
            >
              <Text style={{ fontSize: sw(11), color: order.statusColor }}>
                {STATUS_EMOJI[order.status]}
              </Text>
              <View style={{ width: sw(4) }} />
              <Text
                style={[
                  styles.statusText,
                  { fontSize: sw(12), color: order.statusColor },
                ]}
              >
                {order.status}
              </Text>
            </View>
          </View>

          <View style={{ height: sh(3.99) }} />

          <Text
            style={[
              styles.dateText,
              { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#6A7282" },
            ]}
          >
            {order.date}
          </Text>
        </View>

        <Text
          style={[
            styles.price,
            { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#111827" },
          ]}
        >
          ${order.price.toFixed(2)}
        </Text>
      </View>

      <View style={{ height: sh(15.99) }} />

      <View style={styles.cardFooterRow}>
        <View style={{ width: avatarStripWidth, height: sw(39.99) }}>
          {Array.from({ length: avatarCount }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.avatarOuter,
                {
                  position: "absolute",
                  left: index * sw(28),
                  width: sw(39.99),
                  height: sw(39.99),
                  borderRadius: sw(39.99) / 2,
                  borderColor: isDark ? "#1E1E1E" : "#FFFFFF",
                },
              ]}
            >
              <View
                style={[
                  styles.avatarInner,
                  {
                    borderRadius: sw(39.99) / 2,
                    backgroundColor: isDark ? "#374151" : "#F3F4F6",
                  },
                ]}
              >
                {order.previewImages[index] ? (
                  <Image
                    source={{ uri: order.previewImages[index] }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Text style={{ fontSize: sw(12), color: "#6B7280" }}>
                    IMG
                  </Text>
                )}
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          onPress={onViewDetails}
          style={[
            styles.viewDetailsButton,
            {
              height: sh(31.99),
              paddingHorizontal: sw(12),
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderColor: isDark ? "#374151" : "rgba(0,0,0,0.1)",
              borderRadius: 1000,
            },
          ]}
          activeOpacity={0.75}
        >
          <Text
            style={[
              styles.viewDetailsText,
              { fontSize: sw(12), color: isDark ? "#F9FAFB" : "#0A0A0A" },
            ]}
          >
            View Details
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 1.1 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  headerSafeArea: {
    borderBottomWidth: 1.1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 28,
  },
  card: {
    borderWidth: 1.1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderNumberRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  orderNumber: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 24,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.1,
  },
  statusText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 16,
  },
  dateText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 20,
  },
  price: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 28,
    flexShrink: 0,
  },
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
  },
  avatarOuter: {
    borderWidth: 1.1,
    padding: 1.1,
  },
  avatarInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  viewDetailsButton: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  viewDetailsText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 16,
  },
});
