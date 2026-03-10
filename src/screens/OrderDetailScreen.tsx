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

import { useNavigation, useRoute } from "@react-navigation/native";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";

// Uncomment when using React Navigation:

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  orderNumber?: string;
  date?: string;
  price?: number;
  status?: string;
  statusColor?: string;
  statusBgColor?: string;
}

interface TimelineStep {
  title: string;
  date: string;
  isActive: boolean;
}

interface ProductItem {
  title: string;
  details: string;
  quantity: number;
  price: number;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const TIMELINE_STEPS: TimelineStep[] = [
  { title: "Order Placed", date: "Jan 12, 2024", isActive: true },
  { title: "Processing", date: "Jan 13, 2024", isActive: true },
  { title: "Shipped", date: "Jan 14, 2024", isActive: false },
  { title: "Delivered", date: "Estimated Jan 16", isActive: false },
];

const ORDER_ITEMS: ProductItem[] = [
  {
    title: "Luxury Item Name",
    details: "Size: M • Color: Black",
    quantity: 1,
    price: 120.0,
  },
  {
    title: "Luxury Item Name",
    details: "Size: M • Color: Black",
    quantity: 1,
    price: 120.0,
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function OrderDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { orderId } = route.params;
  const [order, setOrder] = useState<any>(null);

  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const orderNumber = orderId?.slice(0, 10).toUpperCase();
  const date = order?.createdAt?.toDate?.().toLocaleDateString() ?? "";
  const price = order?.total ?? 0;
  const status = order?.status ?? "Processing";

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    const user = auth.currentUser;
    if (!user) return;

    const ref = doc(db, "users", user.uid, "orders", orderId);
    const snapshot = await getDoc(ref);

    if (snapshot.exists()) {
      setOrder(snapshot.data());
    }
  }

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

  const subtotal =
    order?.items?.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0,
    ) ?? 0;

  const shipping = order?.shippingCost ?? 0;

  const tax = order?.tax ?? 0;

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
        {/* ── Header ── */}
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
              ←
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

        {/* ── Status Card ── */}
        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(25.09),
              paddingTop: sh(25.09),
              paddingBottom: 1.1,
            },
          ]}
        >
          {/* Status row */}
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
                  backgroundColor: "#D4AF37",
                  borderRadius: 8,
                },
              ]}
            >
              <Text style={[styles.statusBadgeText, { fontSize: sw(12) }]}>
                {status}
              </Text>
            </View>
          </View>

          <View style={{ height: sh(23.99) }} />

          {/* Timeline */}
          <Timeline steps={TIMELINE_STEPS} sw={sw} sh={sh} isDark={isDark} />
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Items Card ── */}
        <View style={cardStyle}>
          {/* Items header */}
          <View
            style={[
              styles.itemsHeader,
              {
                paddingHorizontal: sw(15.99),
                paddingTop: sh(15.99),
                paddingBottom: 1.1,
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

          {order?.items?.map((item: any, index: number) => (
            <View key={index}>
              <ProductRow
                item={{
                  title: item.title,
                  details: "",
                  quantity: item.quantity,
                  price: item.price,
                }}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
              {index < ORDER_ITEMS.length - 1 && (
                <View
                  style={{
                    height: 1.1,
                    backgroundColor: isDark ? "#374151" : "#F3F4F6",
                  }}
                />
              )}
            </View>
          ))}
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Shipping Address Card ── */}
        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(21.1),
              paddingTop: sh(21.1),
              paddingBottom: 1.1,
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
              📍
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

          <View style={{ height: sh(11.99) }} />

          <View style={{ paddingLeft: sw(23.99) }}>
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

        {/* ── Payment Method Card ── */}
        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(21.1),
              paddingTop: sh(21.1),
              paddingBottom: 1.1,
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
              💳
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

          <View style={{ height: sh(11.99) }} />

          <View style={{ paddingLeft: sw(23.99) }}>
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

        {/* ── Order Summary Card ── */}
        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(25.09),
              paddingTop: sh(25.09),
              paddingBottom: 1.1,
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

        <View style={{ height: sh(23.99) }} />

        {/* ── Action Buttons ── */}
        <View style={[styles.actionRow, { paddingTop: sh(15.99) }]}>
          {/* Download Invoice */}
          <TouchableOpacity
            style={[
              styles.invoiceButton,
              {
                height: sh(48),
                paddingHorizontal: sw(16),
                borderRadius: 14,
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderColor: isDark ? "#374151" : "rgba(0,0,0,0.1)",
              },
            ]}
            activeOpacity={0.8}
            onPress={() => {}}
          >
            <Text
              style={[
                styles.invoiceButtonText,
                { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#0A0A0A" },
              ]}
            >
              Download Invoice
            </Text>
          </TouchableOpacity>

          <View style={{ width: sw(15.99) }} />

          {/* Buy Again */}
          <TouchableOpacity
            style={[
              styles.buyAgainButton,
              {
                height: sh(48),
                paddingHorizontal: sw(16),
                borderRadius: 14,
                backgroundColor: isDark ? "#F9FAFB" : "#111827",
              },
            ]}
            activeOpacity={0.85}
            onPress={() => {}}
          >
            <Text
              style={[
                styles.buyAgainButtonText,
                { fontSize: sw(14), color: isDark ? "#111827" : "#FFFFFF" },
              ]}
            >
              Buy Again
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: sh(30) }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Timeline ─────────────────────────────────────────────────────────────────

interface TimelineProps {
  steps: TimelineStep[];
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function Timeline({ steps, sw, sh, isDark }: TimelineProps) {
  // Number of active steps (determines filled line height)
  const activeCount = steps.filter((s) => s.isActive).length;
  const STEP_HEIGHT = sh(31.99) + sh(23.99); // circle + gap
  const filledHeight =
    activeCount > 1 ? (activeCount - 1) * STEP_HEIGHT - sh(7) : 0;

  return (
    <View style={{ height: sh(231.88), marginBottom: sh(8) }}>
      {/* Background track line */}
      <View
        style={[
          styles.timelineTrack,
          {
            left: sw(14.99),
            top: sh(7.99),
            height: sh(215.91),
            backgroundColor: isDark ? "#374151" : "#F3F4F6",
          },
        ]}
      />
      {/* Active (filled) line */}
      <View
        style={[
          styles.timelineTrack,
          {
            left: sw(14.92),
            top: sh(7.61),
            height: filledHeight,
            backgroundColor: isDark ? "#F9FAFB" : "#111827",
          },
        ]}
      />

      {/* Steps */}
      <View style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
        {steps.map((step, index) => (
          <View key={step.title}>
            <TimelineItem step={step} sw={sw} sh={sh} isDark={isDark} />
            {index < steps.length - 1 && <View style={{ height: sh(23.99) }} />}
          </View>
        ))}
      </View>
    </View>
  );
}

interface TimelineItemProps {
  step: TimelineStep;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function TimelineItem({ step, sw, sh, isDark }: TimelineItemProps) {
  const { title, date, isActive } = step;

  return (
    <View style={styles.timelineItemRow}>
      {/* Circle indicator */}
      <View
        style={[
          styles.timelineCircle,
          {
            width: sw(31.99),
            height: sw(31.99),
            borderRadius: sw(31.99) / 2,
            padding: 1.1,
            backgroundColor: isActive
              ? isDark
                ? "#F9FAFB"
                : "#111827"
              : isDark
                ? "#1E1E1E"
                : "#FFFFFF",
            borderColor: isActive
              ? isDark
                ? "#F9FAFB"
                : "#111827"
              : isDark
                ? "#374151"
                : "#E5E7EB",
          },
        ]}
      >
        {isActive ? (
          <Text
            style={{ fontSize: sw(13), color: isDark ? "#111827" : "#FFFFFF" }}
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

      {/* Text */}
      <View style={{ paddingTop: sh(3.99) }}>
        <Text
          style={[
            styles.timelineTitle,
            {
              fontSize: sw(14),
              color: isActive
                ? isDark
                  ? "#F9FAFB"
                  : "#111827"
                : isDark
                  ? "#6B7280"
                  : "#99A1AF",
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.timelineDate,
            { fontSize: sw(12), color: isDark ? "#9CA3AF" : "#6A7282" },
          ]}
        >
          {date}
        </Text>
      </View>
    </View>
  );
}

// ─── ProductRow ───────────────────────────────────────────────────────────────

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
      {/* Image placeholder */}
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
        {/* Replace with <Image source={require('../assets/images/p1.jpg')} /> */}
        <Text style={{ fontSize: sw(30) }}>👕</Text>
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
          {item.details}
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

// ─── SummaryRow ───────────────────────────────────────────────────────────────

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

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  // Header
  header: { flexDirection: "row", alignItems: "center" },
  headerTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 28 },
  headerSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  // Status card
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
    color: "#FFFFFF",
    lineHeight: 16,
  },
  // Timeline
  timelineTrack: { position: "absolute", width: 2 },
  timelineItemRow: { flexDirection: "row", alignItems: "center" },
  timelineCircle: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDot: {},
  timelineTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 20 },
  timelineDate: { fontFamily: "Arial", fontWeight: "400", lineHeight: 16 },
  // Items card
  itemsHeader: { borderBottomWidth: 1.1 },
  itemsHeaderText: { fontFamily: "Arial", fontWeight: "700", lineHeight: 27 },
  // Product row
  productRow: { flexDirection: "row", alignItems: "flex-start" },
  productImage: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  productDetails: { flex: 1 },
  productTitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 24 },
  productSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  productQtyPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productQty: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  productPrice: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 24,
  },
  // Card section header (shipping / payment)
  cardSectionHeader: { flexDirection: "row", alignItems: "center" },
  cardSectionTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 20 },
  addressLine: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  // Summary card
  summaryTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 27 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: { fontFamily: "Arial" },
  summaryAmount: { fontFamily: "Arial" },
  // Action buttons
  actionRow: { flexDirection: "row" },
  invoiceButton: {
    flex: 1,
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  invoiceButtonText: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  buyAgainButton: { flex: 1, alignItems: "center", justifyContent: "center" },
  buyAgainButtonText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 20,
  },
});
