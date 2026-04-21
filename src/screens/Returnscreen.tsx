import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useState } from "react";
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
import { submitReturnOrExchange } from "../services/orderService";

const RETURN_REASONS = [
  "Item is defective or damaged",
  "Wrong item received",
  "Item doesn't match description",
  "Changed my mind",
  "Item doesn't fit",
  "Found a better price",
  "Arrived too late",
  "Other",
];

interface ProductItem {
  title: string;
  details: string;
  quantity: number;
  price: number;
  image: string;
}

export function ReturnScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { order, orderId } = route.params ?? {};
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
  const [selectedReason, setSelectedReason] = useState<string | null>(null);

  const items: ProductItem[] = Array.isArray(order?.items)
    ? order.items.map((item: any) => ({
        title: String(item?.title ?? "Product"),
        details: [
          item?.size ? `Size: ${item.size}` : null,
          item?.color ? `Color: ${item.color}` : null,
          item?.brand ? String(item.brand) : null,
        ]
          .filter(Boolean)
          .join(" • "),
        quantity: Number(item?.quantity ?? 1),
        price: Number(item?.price ?? 0),
        image: String(item?.image ?? "").trim(),
      }))
    : [
        // Demo fallback items so the screen is never empty
        {
          title: "Classic White Sneakers",
          details: "Size: 10 • Color: White",
          quantity: 1,
          price: 89.99,
          image: "",
        },
        {
          title: "Leather Crossbody Bag",
          details: "Color: Tan • Brand: Vela",
          quantity: 2,
          price: 149.0,
          image: "",
        },
      ];

  const toggleItem = (index: number) => {
    setSelectedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const canProceed = selectedItems.size > 0 && selectedReason !== null;

  const handleReturn = async () => {
    if (!canProceed) return;

    try {
      const selectedItemsData = Array.from(selectedItems).map((index) => ({
        ...items[index],
        reason: selectedReason,
      }));

      const result = await submitReturnOrExchange({
        type: "return",
        items: selectedItemsData,
        reason: selectedReason || "",
        orderId,
        order,
      });

      Alert.alert(
        "Return Requested",
        `Your return request has been submitted.\n\nDispute ID: ${result.disputeId}\n\nYou'll receive a confirmation email shortly.`,
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      console.error("Return submission error:", error);
      Alert.alert(
        "Error",
        "Failed to submit return request. Please try again.",
      );
    }
  };

  const handleExchange = async () => {
    if (!canProceed) return;

    try {
      const selectedItemsData = Array.from(selectedItems).map((index) => ({
        ...items[index],
        reason: selectedReason,
      }));

      const result = await submitReturnOrExchange({
        type: "exchange",
        items: selectedItemsData,
        reason: selectedReason || "",
        orderId,
        order,
      });

      Alert.alert(
        "Exchange Requested",
        `Your exchange request has been submitted.\n\nDispute ID: ${result.disputeId}\n\nWe'll contact you with exchange options.`,
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      console.error("Exchange submission error:", error);
      Alert.alert(
        "Error",
        "Failed to submit exchange request. Please try again.",
      );
    }
  };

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

  const sectionLabelColor = isDark ? "#9CA3AF" : "#6A7282";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#4A5565";
  const dividerColor = isDark ? "#374151" : "#F3F4F6";
  const reasonUnselectedBg = isDark ? "#2A2A2A" : "#F9FAFB";
  const reasonUnselectedBorder = isDark ? "#374151" : "#E5E7EB";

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
          paddingBottom: sh(40),
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={{ fontSize: sw(20), color: titleColor }}>{"<"}</Text>
          </TouchableOpacity>

          <View style={{ width: sw(16) }} />

          <View>
            <Text
              style={[
                styles.headerTitle,
                { fontSize: sw(20), color: titleColor },
              ]}
            >
              Return Items
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { fontSize: sw(14), color: sectionLabelColor },
              ]}
            >
              Select items to return or exchange
            </Text>
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Step 1: Select Products ── */}
        <StepLabel
          number="1"
          label="Select items to return"
          sw={sw}
          isDark={isDark}
        />
        <View style={{ height: sh(12) }} />

        <View style={cardStyle}>
          {items.map((item, index) => {
            const isSelected = selectedItems.has(index);
            return (
              <View key={`${item.title}-${index}`}>
                <TouchableOpacity
                  onPress={() => toggleItem(index)}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.productRow,
                      {
                        paddingHorizontal: sw(15.99),
                        paddingTop: sh(15.99),
                        paddingBottom: sh(15.99),
                        backgroundColor: isSelected
                          ? isDark
                            ? "#1A2A1A"
                            : "#F0FDF4"
                          : "transparent",
                      },
                    ]}
                  >
                    {/* Checkbox */}
                    <View
                      style={[
                        styles.checkbox,
                        {
                          width: sw(22),
                          height: sw(22),
                          borderRadius: sw(6),
                          borderColor: isSelected
                            ? "#16A34A"
                            : isDark
                              ? "#374151"
                              : "#D1D5DB",
                          borderWidth: isSelected ? 0 : 1.5,
                          backgroundColor: isSelected
                            ? "#16A34A"
                            : "transparent",
                          marginRight: sw(12),
                          marginTop: sw(3),
                        },
                      ]}
                    >
                      {isSelected && (
                        <Text
                          style={{
                            fontSize: sw(12),
                            color: "#FFF",
                            fontWeight: "700",
                          }}
                        >
                          ✓
                        </Text>
                      )}
                    </View>

                    {/* Product image */}
                    <View
                      style={[
                        styles.productImage,
                        {
                          width: sw(64),
                          height: sw(64),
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
                        <Text style={{ fontSize: sw(22) }}>🛍️</Text>
                      )}
                    </View>

                    <View style={{ width: sw(12) }} />

                    {/* Details */}
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.productTitle,
                          { fontSize: sw(15), color: titleColor },
                        ]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                      {item.details ? (
                        <Text
                          style={[
                            styles.productSubtitle,
                            {
                              fontSize: sw(13),
                              color: subtitleColor,
                              marginTop: sh(2),
                            },
                          ]}
                        >
                          {item.details}
                        </Text>
                      ) : null}
                      <View style={styles.productQtyPriceRow}>
                        <Text
                          style={[
                            styles.productQty,
                            { fontSize: sw(13), color: subtitleColor },
                          ]}
                        >
                          Qty: {item.quantity}
                        </Text>
                        <Text
                          style={[
                            styles.productPrice,
                            { fontSize: sw(15), color: titleColor },
                          ]}
                        >
                          ${item.price.toFixed(2)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>

                {index < items.length - 1 && (
                  <View
                    style={{ height: 1.1, backgroundColor: dividerColor }}
                  />
                )}
              </View>
            );
          })}
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Step 2: Reason ── */}
        <StepLabel
          number="2"
          label="Reason for return"
          sw={sw}
          isDark={isDark}
        />
        <View style={{ height: sh(12) }} />

        <View
          style={[
            cardStyle,
            { paddingHorizontal: sw(16), paddingVertical: sh(16) },
          ]}
        >
          <View style={styles.reasonGrid}>
            {RETURN_REASONS.map((reason) => {
              const isActive = selectedReason === reason;
              return (
                <TouchableOpacity
                  key={reason}
                  onPress={() => setSelectedReason(reason)}
                  activeOpacity={0.75}
                  style={[
                    styles.reasonChip,
                    {
                      paddingHorizontal: sw(13),
                      paddingVertical: sh(9),
                      borderRadius: 10,
                      borderWidth: 1.5,
                      borderColor: isActive
                        ? "#16A34A"
                        : reasonUnselectedBorder,
                      backgroundColor: isActive
                        ? isDark
                          ? "#1A2A1A"
                          : "#F0FDF4"
                        : reasonUnselectedBg,
                      marginBottom: sh(8),
                      marginRight: sw(8),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      {
                        fontSize: sw(13),
                        color: isActive
                          ? "#16A34A"
                          : isDark
                            ? "#9CA3AF"
                            : "#4A5565",
                        fontWeight: isActive ? "600" : "400",
                      },
                    ]}
                  >
                    {reason}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Exchange Banner ── */}
        <View
          style={[
            cardStyle,
            {
              paddingHorizontal: sw(20),
              paddingVertical: sh(18),
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              borderColor: isDark ? "#1E3A5F" : "#DBEAFE",
              backgroundColor: isDark ? "#0F1E2F" : "#EFF6FF",
            },
          ]}
        >
          <View style={{ flex: 1, marginRight: sw(12) }}>
            <Text
              style={[
                styles.exchangeTitle,
                { fontSize: sw(15), color: isDark ? "#93C5FD" : "#1D4ED8" },
              ]}
            >
              Prefer an exchange?
            </Text>
            <Text
              style={[
                styles.exchangeSubtitle,
                {
                  fontSize: sw(13),
                  color: isDark ? "#60A5FA" : "#3B82F6",
                  marginTop: sh(3),
                },
              ]}
            >
              Swap for a different size, color, or item.
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleExchange}
            activeOpacity={canProceed ? 0.8 : 1}
            style={[
              styles.exchangeButton,
              {
                paddingHorizontal: sw(16),
                paddingVertical: sh(10),
                borderRadius: 1000,
                backgroundColor: canProceed
                  ? isDark
                    ? "#1D4ED8"
                    : "#2563EB"
                  : isDark
                    ? "#1E3A5F"
                    : "#BFDBFE",
              },
            ]}
          >
            <Text
              style={[
                styles.exchangeButtonText,
                {
                  fontSize: sw(13),
                  color: canProceed
                    ? "#FFFFFF"
                    : isDark
                      ? "#60A5FA"
                      : "#93C5FD",
                },
              ]}
            >
              Exchange
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hint if nothing selected */}
        {!canProceed && (
          <Text
            style={[
              styles.hintText,
              {
                fontSize: sw(12),
                color: isDark ? "#6B7280" : "#9CA3AF",
                marginTop: sh(8),
                textAlign: "center",
              },
            ]}
          >
            Select at least one item and a reason to continue
          </Text>
        )}

        <View style={{ height: sh(30) }} />

        {/* ── Return Button ── */}
        <TouchableOpacity
          onPress={handleReturn}
          activeOpacity={canProceed ? 0.85 : 1}
          style={[
            styles.returnButton,
            {
              height: sh(52),
              borderRadius: 1000,
              backgroundColor: canProceed
                ? "#DC2626"
                : isDark
                  ? "#3B1A1A"
                  : "#FEE2E2",
            },
          ]}
        >
          <Text
            style={[
              styles.returnButtonText,
              {
                fontSize: sw(16),
                color: canProceed ? "#FFFFFF" : isDark ? "#991B1B" : "#F87171",
              },
            ]}
          >
            {selectedItems.size > 0
              ? `Request Return (${selectedItems.size} item${selectedItems.size > 1 ? "s" : ""})`
              : "Request Return"}
          </Text>
        </TouchableOpacity>

        <View style={{ height: sh(8) }} />

        <Text
          style={[
            styles.hintText,
            {
              fontSize: sw(12),
              color: isDark ? "#6B7280" : "#9CA3AF",
              textAlign: "center",
            },
          ]}
        >
          Returns are processed within 3–5 business days
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ── Small reusable step label ── */
interface StepLabelProps {
  number: string;
  label: string;
  sw: (v: number) => number;
  isDark: boolean;
}

function StepLabel({ number, label, sw, isDark }: StepLabelProps) {
  return (
    <View style={styles.stepLabelRow}>
      <View
        style={[
          styles.stepBadge,
          {
            width: sw(22),
            height: sw(22),
            borderRadius: sw(11),
            backgroundColor: isDark ? "#374151" : "#111827",
          },
        ]}
      >
        <Text style={[styles.stepNumber, { fontSize: sw(12) }]}>{number}</Text>
      </View>
      <View style={{ width: sw(10) }} />
      <Text
        style={[
          styles.stepLabel,
          { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#111827" },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center" },
  headerTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 28 },
  headerSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },

  stepLabelRow: { flexDirection: "row", alignItems: "center" },
  stepBadge: { alignItems: "center", justifyContent: "center" },
  stepNumber: { color: "#FFFFFF", fontWeight: "700", fontFamily: "Arial" },
  stepLabel: { fontFamily: "Arial", fontWeight: "700", lineHeight: 24 },

  checkbox: { alignItems: "center", justifyContent: "center", flexShrink: 0 },

  productRow: { flexDirection: "row", alignItems: "flex-start" },
  productImage: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  productImageAsset: { width: "100%", height: "100%" },
  productTitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 22 },
  productSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 18 },
  productQtyPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  productQty: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  productPrice: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 22,
  },

  reasonGrid: { flexDirection: "row", flexWrap: "wrap" },
  reasonChip: {},
  reasonText: { fontFamily: "Arial", lineHeight: 18 },

  exchangeTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 22 },
  exchangeSubtitle: { fontFamily: "Arial", fontWeight: "400", lineHeight: 18 },
  exchangeButton: { alignItems: "center", justifyContent: "center" },
  exchangeButtonText: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 20,
  },

  hintText: { fontFamily: "Arial", fontWeight: "400" },

  returnButton: { alignItems: "center", justifyContent: "center" },
  returnButtonText: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 24,
  },
});
