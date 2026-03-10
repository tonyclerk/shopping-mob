import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { auth, db } from "../services/firebase";

// Uncomment when using React Navigation:
import { useNavigation } from "@react-navigation/native";

// ─── Types ────────────────────────────────────────────────────────────────────

interface OrderData {
  orderId: string;
  orderNumber: string;
  date: string;
  price: number;
  status: "Processing" | "Shipped" | "Delivered";
  statusColor: string;
  statusBgColor: string;
  statusBorderColor: string;
  productCount: number;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

// const ORDERS: OrderData[] = [
//   {
//     orderNumber: 'ORD-7782-XJ',
//     date: 'Jan 12, 2024',
//     price: 350.0,
//     status: 'Processing',
//     statusColor: '#155DFC',
//     statusBgColor: '#EFF6FF',
//     statusBorderColor: '#DBEAFE',
//     productCount: 2,
//   },
//   {
//     orderNumber: 'ORD-9921-MC',
//     date: 'Dec 28, 2023',
//     price: 1250.0,
//     status: 'Shipped',
//     statusColor: '#F54900',
//     statusBgColor: '#FFF7ED',
//     statusBorderColor: '#FFEDD4',
//     productCount: 1,
//   },
//   {
//     orderNumber: 'ORD-1102-AB',
//     date: 'Nov 15, 2023',
//     price: 89.0,
//     status: 'Delivered',
//     statusColor: '#00A63E',
//     statusBgColor: '#F0FDF4',
//     statusBorderColor: '#DCFCE7',
//     productCount: 3,
//   },
// ];

// Status icon map (emoji → replace with react-native-vector-icons if needed)
const STATUS_EMOJI: Record<string, string> = {
  Processing: "🔄",
  Shipped: "🚚",
  Delivered: "✅",
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export function MyOrdersScreen() {
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);
  const navigation = useNavigation<any>();

  const handleViewDetails = (order: OrderData) => {
    navigation.navigate("OrderDetail", {
      orderId: order.orderId,
      orderNumber: order.orderNumber,
      date: order.date,
      price: order.price,
      status: order.status,
    });
  };

  const [orders, setOrders] = useState<OrderData[]>([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  function normalizeStatus(
    status: string,
  ): "Processing" | "Shipped" | "Delivered" {
    const value = status.toLowerCase();
    if (value === "delivered") return "Delivered";
    if (value === "shipped") return "Shipped";
    return "Processing";
  }

  async function fetchOrders() {
    const user = auth.currentUser;
    if (!user) return;

    const ordersRef = query(
      collection(db, "users", user.uid, "orders"),
      orderBy("createdAt", "desc"),
    );

    const snapshot = await getDocs(ordersRef);

    const data: OrderData[] = snapshot.docs.map((doc) => {
      const d: any = doc.data();
      const normalizedStatus = normalizeStatus(d.status ?? "Processing");

      return {
        orderId: doc.id,
        orderNumber: d.orderNumber ?? doc.id.slice(0, 10).toUpperCase(),
        date: d.createdAt?.toDate?.().toLocaleDateString() ?? "Recently",
        price: d.total ?? 0,
        status: normalizedStatus,
        statusColor:
          normalizedStatus === "Delivered"
            ? "#00A63E"
            : normalizedStatus === "Shipped"
              ? "#F54900"
              : "#155DFC",
        statusBgColor:
          normalizedStatus === "Delivered"
            ? "#F0FDF4"
            : normalizedStatus === "Shipped"
              ? "#FFF7ED"
              : "#EFF6FF",
        statusBorderColor:
          normalizedStatus === "Delivered"
            ? "#DCFCE7"
            : normalizedStatus === "Shipped"
              ? "#FFEDD4"
              : "#DBEAFE",
        productCount: d.items?.length ?? 1,
      };
    });

    setOrders(data);
  }

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#F8FAFC" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      {/* ── Header (SafeArea top only) ── */}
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
              ←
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

      {/* ── Orders list ── */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(20),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {orders.map((order, index) => (
          <View key={order.orderNumber}>
            <OrderCard
              order={order}
              sw={sw}
              sh={sh}
              isDark={isDark}
              onViewDetails={() => handleViewDetails(order)}
            />
            {index < orders.length - 1 && (
              <View style={{ height: sh(23.99) }} />
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── OrderCard ────────────────────────────────────────────────────────────────

interface OrderCardProps {
  order: OrderData;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
  onViewDetails: () => void;
}

function OrderCard({ order, sw, sh, isDark, onViewDetails }: OrderCardProps) {
  const {
    orderNumber,
    date,
    price,
    status,
    statusColor,
    statusBgColor,
    statusBorderColor,
    productCount,
  } = order;

  // Stacked avatar strip width: 1 item = 40, 2 = 68, 3 = 96 (matches Flutter logic)
  const avatarStripWidth =
    productCount === 1 ? sw(39.99) : productCount === 2 ? sw(67.99) : sw(95.99);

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
      {/* ── Order header row ── */}
      <View style={styles.cardHeaderRow}>
        {/* Left: order number + status badge + date */}
        <View style={{ flex: 1, marginRight: sw(8) }}>
          <View style={styles.orderNumberRow}>
            <Text
              style={[
                styles.orderNumber,
                { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
              numberOfLines={1}
            >
              {orderNumber}
            </Text>

            <View style={{ width: sw(7.99) }} />

            {/* Status badge */}
            <View
              style={[
                styles.statusBadge,
                {
                  height: sh(22.18),
                  paddingHorizontal: sw(9),
                  backgroundColor: statusBgColor,
                  borderColor: statusBorderColor,
                  borderRadius: 8,
                },
              ]}
            >
              <Text style={{ fontSize: sw(11), color: statusColor }}>
                {STATUS_EMOJI[status]}
              </Text>
              <View style={{ width: sw(4) }} />
              <Text
                style={[
                  styles.statusText,
                  { fontSize: sw(12), color: statusColor },
                ]}
              >
                {status}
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
            {date}
          </Text>
        </View>

        {/* Right: price */}
        <Text
          style={[
            styles.price,
            { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#111827" },
          ]}
        >
          ${price.toFixed(2)}
        </Text>
      </View>

      <View style={{ height: sh(15.99) }} />

      {/* ── Bottom row: product avatars + view details ── */}
      <View style={styles.cardFooterRow}>
        {/* Stacked avatar circles */}
        <View style={{ width: avatarStripWidth, height: sw(39.99) }}>
          {Array.from({ length: productCount }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.avatarOuter,
                {
                  position: "absolute",
                  left: i * sw(28),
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
                {/* Replace with <Image> when real assets are available */}
                <Text style={{ fontSize: sw(16) }}>👕</Text>
              </View>
            </View>
          ))}
        </View>

        {/* View Details button */}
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

      {/* Bottom padding strip (mirrors Flutter's paddingBottom: 1.1) */}
      <View style={{ height: 1.1 }} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  // Header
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
  // Order card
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
  // Footer row
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
  },
  // Avatars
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
  // View details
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
