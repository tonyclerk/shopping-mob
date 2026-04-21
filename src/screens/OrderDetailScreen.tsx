import { useNavigation, useRoute } from "@react-navigation/native";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Alert,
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

interface TimelineStep {
  title: OrderStatus;
  date: string;
  isActive: boolean;
}

interface ProductItem {
  title: string;
  details: string;
  quantity: number;
  price: number;
  image: string;
}

const CANCELLATION_REASON_OPTIONS = [
  "Ordered by mistake",
  "Found a better price",
  "Delivery is taking too long",
  "Need to change shipping details",
  "Other",
];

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

function getStatusBadgeColors(status: OrderStatus) {
  if (status === "Delivered") {
    return { backgroundColor: "#00A63E", textColor: "#FFFFFF" };
  }
  if (status === "Shipped") {
    return { backgroundColor: "#F54900", textColor: "#FFFFFF" };
  }
  if (status === "Processing") {
    return { backgroundColor: "#155DFC", textColor: "#FFFFFF" };
  }
  if (status === "Cancelled") {
    return { backgroundColor: "#DC2626", textColor: "#FFFFFF" };
  }
  return { backgroundColor: "#7C3AED", textColor: "#FFFFFF" };
}

function buildItemDetails(item: any) {
  const details: string[] = [];
  if (item?.size) details.push(`Size: ${String(item.size)}`);
  if (item?.color) details.push(`Color: ${String(item.color)}`);
  if (item?.brand) details.push(String(item.brand));
  return details.join(" • ");
}

function formatStatusDate(order: any, status: OrderStatus) {
  const createdAt = order?.createdAt?.toDate?.();
  if (!createdAt) return "Pending";
  if (status === "Placed") return createdAt.toLocaleDateString();

  const offsetDays = status === "Processing" ? 1 : status === "Shipped" ? 2 : 4;
  const nextDate = new Date(createdAt);
  nextDate.setDate(nextDate.getDate() + offsetDays);
  return nextDate.toLocaleDateString();
}

function buildTimelineSteps(order: any, status: OrderStatus): TimelineStep[] {
  const flow: OrderStatus[] = ["Placed", "Processing", "Shipped", "Delivered"];
  const activeIndex = flow.indexOf(status);

  return flow.map((step, index) => ({
    title: step,
    date: formatStatusDate(order, step),
    isActive: index <= activeIndex,
  }));
}

export function OrderDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { orderId } = route.params;
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [order, setOrder] = useState<any>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  useEffect(() => {
    const fetchOrder = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const ref = doc(db, "users", user.uid, "orders", orderId);
      const snapshot = await getDoc(ref);

      if (snapshot.exists()) {
        setOrder(snapshot.data());
      }
    };

    fetchOrder();
  }, [orderId]);

  const orderNumber =
    String(order?.orderNumber ?? "").trim() ||
    orderId?.slice(0, 10).toUpperCase();
  const price = Number(
    order?.total ??
      Number(order?.subtotal ?? 0) +
        Number(order?.shippingCost ?? 0) +
        Number(order?.tax ?? 0),
  );
  const status = normalizeStatus(String(order?.status ?? "pending"));
  const statusBadge = getStatusBadgeColors(status);
  const timelineSteps = buildTimelineSteps(order, status);
  const isDelivered = status === "Delivered";
  const isShipped = status === "Shipped";
  const isCancelled = status === "Cancelled";
  const cancelDisabled = isShipped || isCancelled || isCancelling;

  const items: ProductItem[] = Array.isArray(order?.items)
    ? order.items.map((item: any) => ({
        title: String(item?.title ?? "Product"),
        details: buildItemDetails(item),
        quantity: Number(item?.quantity ?? 1),
        price: Number(item?.price ?? 0),
        image: String(item?.image ?? "").trim(),
      }))
    : [];

  const cardStyle = {
    borderRadius: 16,
    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
    borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
    borderWidth: 1.1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  };

  const calculatedSubtotal = items.reduce(
    (sum: number, item: ProductItem) => sum + item.price * item.quantity,
    0,
  );
  const subtotal = Number(order?.subtotal ?? calculatedSubtotal);
  const shipping = Number(order?.shippingCost ?? 0);
  const tax = Number(order?.tax ?? 0);

  const cancelOrderWithReason = async (reason: string) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      setIsCancelling(true);
      const orderRef = doc(db, "users", user.uid, "orders", orderId);
      await updateDoc(orderRef, {
        status: "cancelled",
        cancelledAt: new Date(),
        cancellationReasons: [reason],
      });
      setOrder((prev: any) => ({
        ...(prev || {}),
        status: "cancelled",
        cancelledAt: new Date(),
        cancellationReasons: [reason],
      }));
      Alert.alert("Order Cancelled", "Your order has been cancelled.");
    } catch (error) {
      console.log("Failed to cancel order:", error);
      Alert.alert(
        "Unable to Cancel",
        "We couldn't cancel this order right now. Please try again.",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleCancelOrder = () => {
    if (!order || !orderId || cancelDisabled) return;

    const reasonButtons = CANCELLATION_REASON_OPTIONS.map((reason) => ({
      text: reason,
      onPress: () => {
        Alert.alert(
          "Confirm Cancellation",
          `Reason: ${reason}\n\nAre you sure you want to cancel this order?`,
          [
            { text: "No", style: "cancel" },
            {
              text: "Yes, Cancel",
              style: "destructive",
              onPress: () => {
                void cancelOrderWithReason(reason);
              },
            },
          ],
        );
      },
    }));

    Alert.alert("Select Cancellation Reason", "Please choose a reason.", [
      ...reasonButtons,
      { text: "Back", style: "cancel" },
    ]);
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
        backgroundColor={isDark ? "#121212" : "#F8FAFC"}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(17),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={{
                fontSize: sw(20),
                color: isDark ? "#F9FAFB" : "#111827",
              }}
            >
              {"<"}
            </Text>
          </TouchableOpacity>

          <View style={{ width: sw(16) }} />

          <View>
            <Text
              style={[
                styles.headerTitle,
                { fontSize: sw(20), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Order Details
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#6A7282" },
              ]}
            >
              Order #{orderNumber}
            </Text>
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(20),
              paddingTop: sh(20),
              paddingBottom: sh(20),
            },
          ]}
        >
          <View style={styles.statusRow}>
            <Text
              style={[
                styles.statusLabel,
                { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#6A7282" },
              ]}
            >
              Status
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  paddingHorizontal: sw(8),
                  paddingVertical: sh(2),
                  backgroundColor: statusBadge.backgroundColor,
                  borderRadius: 8,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  { fontSize: sw(12), color: statusBadge.textColor },
                ]}
              >
                {status}
              </Text>
            </View>
          </View>

          <View style={{ height: sh(23.99) }} />

          <Timeline steps={timelineSteps} sw={sw} sh={sh} isDark={isDark} />
        </View>

        <View style={{ height: sh(23.99) }} />

        <View style={cardStyle}>
          <View
            style={[
              styles.itemsHeader,
              {
                paddingHorizontal: sw(16),
                paddingVertical: sh(16),
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderBottomColor: isDark ? "#374151" : "#F3F4F6",
              },
            ]}
          >
            <Text
              style={[
                styles.itemsHeaderText,
                { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Items
            </Text>
          </View>

          {items.map((item, index) => (
            <View key={`${item.title}-${index}`}>
              <ProductRow item={item} sw={sw} sh={sh} isDark={isDark} />
              {index < items.length - 1 ? (
                <View
                  style={{
                    height: 1.1,
                    backgroundColor: isDark ? "#374151" : "#F3F4F6",
                  }}
                />
              ) : null}
            </View>
          ))}
        </View>

        <View style={{ height: sh(23.99) }} />

        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(20),
              paddingVertical: sh(20),
            },
          ]}
        >
          <View style={styles.cardSectionHeader}>
            <Text
              style={{
                fontSize: sw(14),
                color: isDark ? "#6B7280" : "#99A1AF",
              }}
            >
              Address
            </Text>
            <View style={{ width: sw(7.99) }} />
            <Text
              style={[
                styles.cardSectionTitle,
                { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Shipping Address
            </Text>
          </View>

          <View style={{ height: sh(12) }} />

          <View style={styles.cardContent}>
            {[
              { text: "Jane Doe", muted: false },
              { text: "123 Luxury Lane, Apt 4B", muted: true },
              { text: "Beverly Hills, CA 90210", muted: true },
              { text: "United States", muted: true },
            ].map(({ text, muted }) => (
              <Text
                key={text}
                style={[
                  styles.addressLine,
                  {
                    fontSize: sw(14),
                    color: muted
                      ? isDark
                        ? "#9CA3AF"
                        : "#4A5565"
                      : isDark
                        ? "#F9FAFB"
                        : "#111827",
                  },
                ]}
              >
                {text}
              </Text>
            ))}
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(20),
              paddingVertical: sh(20),
            },
          ]}
        >
          <View style={styles.cardSectionHeader}>
            <Text
              style={{
                fontSize: sw(14),
                color: isDark ? "#6B7280" : "#99A1AF",
              }}
            >
              Card
            </Text>
            <View style={{ width: sw(7.99) }} />
            <Text
              style={[
                styles.cardSectionTitle,
                { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Payment Method
            </Text>
          </View>

          <View style={{ height: sh(12) }} />

          <View style={styles.cardContent}>
            <Text
              style={[
                styles.addressLine,
                { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Visa ending in 4242
            </Text>
            <Text
              style={[
                styles.addressLine,
                { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#4A5565" },
              ]}
            >
              Expires 12/25
            </Text>
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(20),
              paddingTop: sh(20),
              paddingBottom: sh(20),
            },
          ]}
        >
          <Text
            style={[
              styles.summaryTitle,
              { fontSize: sw(18), color: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            Order Summary
          </Text>

          <View style={{ height: sh(15.99) }} />

          <SummaryRow
            label="Subtotal"
            amount={subtotal}
            isTotal={false}
            sw={sw}
            isDark={isDark}
          />
          <View style={{ height: sh(11.99) }} />
          <SummaryRow
            label="Shipping"
            amount={shipping}
            isTotal={false}
            sw={sw}
            isDark={isDark}
          />
          <View style={{ height: sh(11.99) }} />
          <SummaryRow
            label="Tax"
            amount={tax}
            isTotal={false}
            sw={sw}
            isDark={isDark}
          />
          <View style={{ height: sh(11.99) }} />

          <View
            style={{
              height: 1,
              backgroundColor: isDark ? "#374151" : "rgba(0,0,0,0.1)",
            }}
          />
          <View style={{ height: sh(11.99) }} />

          <SummaryRow
            label="Total"
            amount={price}
            isTotal={true}
            sw={sw}
            isDark={isDark}
          />
        </View>

        <View style={{ height: sh(16) }} />

        {!isDelivered ? (
          <>
            <Text
              style={[
                styles.cancelNoteText,
                {
                  fontSize: sw(12),
                  color: isDark ? "#FCA5A5" : "#991B1B",
                  marginBottom: sh(10),
                },
              ]}
            >
              Note: After shipping, this order cannot be cancelled.
            </Text>
            <TouchableOpacity
              onPress={handleCancelOrder}
              disabled={cancelDisabled}
              style={[
                styles.returnButton,
                {
                  height: sh(48),
                  borderRadius: 1000,
                  backgroundColor: "#DC2626",
                  opacity: cancelDisabled ? 0.55 : 1,
                },
              ]}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.returnButtonText,
                  { fontSize: sw(16), color: "#FFFFFF" },
                ]}
              >
                {isCancelled ? "Cancelled" : isCancelling ? "Cancelling..." : "Cancel"}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={() => navigation.navigate("Return", { order, orderId })}
            style={[
              styles.returnButton,
              {
                height: sh(48),
                borderRadius: 1000,
                backgroundColor: isDark ? "#F9FAFB" : "#111827",
              },
            ]}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.returnButtonText,
                { fontSize: sw(16), color: isDark ? "#111827" : "#FFFFFF" },
              ]}
            >
              Return
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

interface TimelineProps {
  steps: TimelineStep[];
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function Timeline({ steps, sw, sh, isDark }: TimelineProps) {
  return (
    <View style={{ marginBottom: sh(8) }}>
      {steps.map((step, index) => (
        <TimelineItem
          key={step.title}
          step={step}
          sw={sw}
          sh={sh}
          isDark={isDark}
          isLast={index === steps.length - 1}
          connectorActive={
            index < steps.length - 1 && steps[index + 1].isActive
          }
        />
      ))}
    </View>
  );
}

interface TimelineItemProps {
  step: TimelineStep;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
  isLast: boolean;
  connectorActive: boolean;
}

function TimelineItem({
  step,
  sw,
  sh,
  isDark,
  isLast,
  connectorActive,
}: TimelineItemProps) {
  const circleSize = sw(31.99);
  const connectorHeight = sh(23.99);
  const connectorOverlap = 3;

  return (
    <View
      style={[
        styles.timelineStep,
        { minHeight: circleSize, paddingBottom: isLast ? 0 : connectorHeight },
      ]}
    >
      {/* Connector line — drawn BEHIND the circles, full height between them */}
      {!isLast && (
        <View
          style={[
            styles.timelineConnector,
            {
              left: circleSize / 2 - 1,
              top: circleSize,
              height: connectorHeight + connectorOverlap,
              backgroundColor: connectorActive
                ? "#16A34A"
                : isDark
                  ? "#374151"
                  : "#E5E7EB",
            },
          ]}
        />
      )}

      <View style={styles.timelineItemRow}>
        <View
          style={[
            styles.timelineCircle,
            {
              width: circleSize,
              height: circleSize,
              borderRadius: circleSize / 2,
              padding: 1.1,
              backgroundColor: step.isActive
                ? "#16A34A"
                : isDark
                  ? "#1E1E1E"
                  : "#FFFFFF",
              borderColor: step.isActive
                ? "#16A34A"
                : isDark
                  ? "#374151"
                  : "#E5E7EB",
              zIndex: 1, // 👈 circle sits on top of line
            },
          ]}
        >
          {step.isActive ? (
            <Text
              style={{ fontSize: sw(15), color: "#FFFFFF", fontWeight: "700" }}
            >
              ✓
            </Text>
          ) : (
            <View
              style={[
                styles.timelineDot,
                {
                  width: sw(7.99),
                  height: sw(7.99),
                  borderRadius: sw(7.99) / 2,
                  backgroundColor: isDark ? "#6B7280" : "#D1D5DC",
                },
              ]}
            />
          )}
        </View>

        <View style={{ width: sw(15.99) }} />

        <View style={{ paddingTop: sh(3.99), flex: 1 }}>
          <Text
            style={[
              styles.timelineTitle,
              {
                fontSize: sw(14),
                color: step.isActive
                  ? isDark
                    ? "#F9FAFB"
                    : "#111827"
                  : isDark
                    ? "#6B7280"
                    : "#99A1AF",
              },
            ]}
          >
            {step.title}
          </Text>
          <Text
            style={[
              styles.timelineDate,
              { fontSize: sw(12), color: isDark ? "#9CA3AF" : "#6A7282" },
            ]}
          >
            {step.date}
          </Text>
        </View>
      </View>
    </View>
  );
}

interface ProductRowProps {
  item: ProductItem;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function ProductRow({ item, sw, sh, isDark }: ProductRowProps) {
  return (
    <View
      style={[
        styles.productRow,
        {
          paddingHorizontal: sw(15.99),
          paddingTop: sh(15.99),
          paddingBottom: sh(15.99),
        },
      ]}
    >
      <View
        style={[
          styles.productImage,
          {
            width: sw(79.99),
            height: sw(79.99),
            borderRadius: 10,
            backgroundColor: isDark ? "#374151" : "#F3F4F6",
          },
        ]}
      >
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            style={styles.productImageAsset}
          />
        ) : (
          <Text style={{ fontSize: sw(18), color: "#6B7280" }}>No image</Text>
        )}
      </View>

      <View style={{ width: sw(15.99) }} />

      <View style={styles.productDetails}>
        <Text
          style={[
            styles.productTitle,
            { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#111827" },
          ]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.productSubtitle,
            { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#6A7282" },
          ]}
        >
          {item.details || " "}
        </Text>
        <View style={styles.productQtyPriceRow}>
          <Text
            style={[
              styles.productQty,
              { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#0F172A" },
            ]}
          >
            Qty: {item.quantity}
          </Text>
          <Text
            style={[
              styles.productPrice,
              { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#0F172A" },
            ]}
          >
            ${item.price.toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}

interface SummaryRowProps {
  label: string;
  amount: number;
  isTotal: boolean;
  sw: (v: number) => number;
  isDark: boolean;
}

function SummaryRow({ label, amount, isTotal, sw, isDark }: SummaryRowProps) {
  const textColor = isTotal
    ? isDark
      ? "#F9FAFB"
      : "#111827"
    : isDark
      ? "#9CA3AF"
      : "#4A5565";
  const fontSize = isTotal ? sw(18) : sw(14);
  const fontWeight = isTotal ? "700" : "400";

  return (
    <View style={styles.summaryRow}>
      <Text
        style={[
          styles.summaryLabel,
          { fontSize, fontWeight, color: textColor },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.summaryAmount,
          { fontSize, fontWeight, color: textColor },
        ]}
      >
        ${amount.toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center" },
  headerTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 28 },
  headerSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusLabel: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  statusBadge: {},
  statusBadgeText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 16,
  },
  timelineStep: { position: "relative" },
  timelineConnector: {
    position: "absolute",
    width: 2,
    marginLeft: -1,
  },
  timelineItemRow: { flexDirection: "row", alignItems: "flex-start" },
  timelineCircle: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDot: {},
  timelineTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 20 },
  timelineDate: { fontFamily: "Arial", fontWeight: "400", lineHeight: 16 },
  itemsHeader: { borderBottomWidth: 1.1 },
  itemsHeaderText: { fontFamily: "Arial", fontWeight: "700", lineHeight: 27 },
  cardContent: {
    paddingLeft: 22,
    gap: 6,
  },
  productRow: { flexDirection: "row", alignItems: "flex-start" },
  productImage: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  productImageAsset: {
    width: "100%",
    height: "100%",
  },
  productDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: "space-between",
  },
  productTitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 24 },
  productSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  productQtyPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    gap: 12,
  },
  productQty: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  productPrice: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 24,
  },
  cardSectionHeader: { flexDirection: "row", alignItems: "center" },
  cardSectionTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 20 },
  addressLine: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  summaryTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 27 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  summaryLabel: { fontFamily: "Arial", flex: 1 },
  summaryAmount: { fontFamily: "Arial", textAlign: "right" },
  returnButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  returnButtonText: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 24,
  },
  cancelNoteText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 16,
  },
});
