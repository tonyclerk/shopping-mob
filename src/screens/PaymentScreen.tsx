import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PayPalButton } from "../components/PayPalButton";
import { useTheme } from "../context/ThemeContext";
import { placeOrder } from "../services/orderService";
import { calculateOrderPricing } from "../utils/orderPricing";
import { CartItem } from "./CartScreen";
// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// ─── Types ────────────────────────────────────────────────────────────────────

type PaymentScreenProps = {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
    replace: (screen: string, params?: object) => void;
    goBack: () => void;
  };
  route?: {
    params?: {
      cartItems?: CartItem[];
      subtotal?: number;
      shippingCost?: number;
      tax?: number;
      total?: number;
    };
  };
};

type PaymentMethod = "Credit Card" | "PayPal" | "Cash on Delivery";

// ─── Constants ────────────────────────────────────────────────────────────────

// ─── Screen ───────────────────────────────────────────────────────────────────

export function PaymentScreen({ route, navigation }: PaymentScreenProps) {
  const cartItems = route?.params?.cartItems ?? [];
  const subtotal =
    route?.params?.subtotal ??
    cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const pricingSummary = calculateOrderPricing(subtotal);
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethod>("Credit Card");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const shippingCost =
    route?.params?.shippingCost ?? pricingSummary.shippingCost;
  const estimatedTax = route?.params?.tax ?? pricingSummary.tax;
  const total = route?.params?.total ?? pricingSummary.total;

  const handlePay = () => {
    if (selectedMethod === "Credit Card") {
      // Validate card details
      if (!cardNumber || !expiry || !cvc || !cardHolder) {
        Alert.alert("Error", "Please fill in all card details");
        return;
      }
      handlePaymentSuccess();
    } else if (selectedMethod === "Cash on Delivery") {
      handlePaymentSuccess();
    }
    // PayPal is handled separately via the PayPalButton component
  };

  const handlePayPalSuccess = async (paypalResult: any) => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);

      // Place the order with PayPal payment info
      await placeOrder({
        subtotal,
        shippingCost,
        tax: estimatedTax,
        total,
      });

      // Show success alert
      Alert.alert(
        "Payment Successful",
        `PayPal Transaction ID: ${paypalResult.transactionId}`,
        [
          {
            text: "OK",
            onPress: () => {
              navigation?.replace("OrderConfirmed", {
                paymentMethod: "PayPal",
                transactionId: paypalResult.transactionId,
              });
            },
          },
        ],
      );
    } catch (err: any) {
      console.error("Error in PayPal payment success handler:", err);
      setPaymentError(err.message || "Failed to process payment");
      Alert.alert("Error", err.message || "Failed to process payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePayPalError = (error: string) => {
    setPaymentError(error);
    Alert.alert("Payment Error", error);
  };

  const handlePaymentSuccess = async () => {
    try {
      setPaymentLoading(true);
      setPaymentError(null);

      await placeOrder({
        subtotal,
        shippingCost,
        tax: estimatedTax,
        total,
      });
      navigation?.replace("OrderConfirmed", {
        paymentMethod: selectedMethod,
      });
    } catch (err: any) {
      console.error("Error in payment success handler:", err);
      setPaymentError(err.message || "Failed to process payment");
      Alert.alert("Error", err.message || "Failed to process payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  const cardStyle = (extra?: object) => ({
    borderRadius: 16,
    backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
    borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
    borderWidth: 1.1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
    ...extra,
  });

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

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: sw(15.98),
            paddingTop: sh(31.99),
            paddingBottom: sh(32),
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Breadcrumb ── */}
          <View style={styles.breadcrumb}>
            <TouchableOpacity
              onPress={() => {
                navigation?.goBack();
              }}
              style={styles.breadcrumbBack}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text
                style={{
                  fontSize: sw(14),
                  color: isDark ? "#9CA3AF" : "#6A7282",
                }}
              >
                ←
              </Text>
              <View style={{ width: sw(4) }} />
              <Text
                style={[
                  styles.breadcrumbText,
                  { fontSize: sw(16), color: isDark ? "#9CA3AF" : "#6A7282" },
                ]}
              >
                Back to Cart
              </Text>
            </TouchableOpacity>

            <View style={{ width: sw(7.98) }} />
            <Text
              style={[
                styles.breadcrumbSep,
                { fontSize: sw(14), color: isDark ? "#9CA3AF" : "#6A7282" },
              ]}
            >
              /
            </Text>
            <View style={{ width: sw(7.98) }} />

            <Text
              style={[
                styles.breadcrumbActive,
                { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Checkout
            </Text>
          </View>

          <View style={{ height: sh(31.99) }} />

          {/* ── Step indicators ── */}
          <View style={styles.stepsRow}>
            {/* Step 1 — Shipping (complete) */}
            <StepBadge number="1" label="Shipping" active sw={sw} muted />

            {/* Connector */}
            <View
              style={[
                styles.stepConnector,
                {
                  width: sw(48),
                  marginHorizontal: sw(7.99),
                  backgroundColor: isDark ? "#374151" : "#E5E7EB",
                },
              ]}
            />

            {/* Step 2 — Payment (active) */}
            <StepBadge
              number="2"
              label="Payment"
              active
              sw={sw}
              muted={false}
            />
          </View>

          <View style={{ height: sh(31.99) }} />

          {/* ── Payment method card ── */}
          <View style={[cardStyle(), { padding: sw(33.09) }]}>
            {/* Title */}
            <View style={styles.sectionTitleRow}>
              <Text style={{ fontSize: sw(22), color: "#D4AF37" }}>💳</Text>
              <View style={{ width: sw(11.99) }} />
              <Text
                style={[
                  styles.sectionTitle,
                  { fontSize: sw(24), color: isDark ? "#F9FAFB" : "#111827" },
                ]}
              >
                Payment Method
              </Text>
            </View>

            <View style={{ height: sh(24) }} />

            {/* Payment options */}
            <PaymentOption
              title="Credit Card"
              isSelected={selectedMethod === "Credit Card"}
              onPress={() => setSelectedMethod("Credit Card")}
              showCardIcons
              sw={sw}
              sh={sh}
              isDark={isDark}
            />

            <View style={{ height: sh(15.99) }} />

            <PaymentOption
              title="PayPal"
              isSelected={selectedMethod === "PayPal"}
              onPress={() => setSelectedMethod("PayPal")}
              showCardIcons={false}
              sw={sw}
              sh={sh}
              isDark={isDark}
            />

            <View style={{ height: sh(15.99) }} />

            <PaymentOption
              title="Cash on Delivery"
              isSelected={selectedMethod === "Cash on Delivery"}
              onPress={() => setSelectedMethod("Cash on Delivery")}
              showCardIcons={false}
              sw={sw}
              sh={sh}
              isDark={isDark}
            />

            <View style={{ height: sh(32) }} />

            {/* Card details form (shown only for Credit Card) */}
            {selectedMethod === "Credit Card" && (
              <>
                <FormField
                  label="Card Number"
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  keyboardType="numeric"
                  sw={sw}
                  sh={sh}
                  isDark={isDark}
                />
                <View style={{ height: sh(24) }} />

                <View style={styles.fieldRow}>
                  <View style={{ flex: 1 }}>
                    <FormField
                      label="Expiry Date"
                      value={expiry}
                      onChangeText={setExpiry}
                      sw={sw}
                      sh={sh}
                      isDark={isDark}
                    />
                  </View>
                  <View style={{ width: sw(24) }} />
                  <View style={{ flex: 1 }}>
                    <FormField
                      label="CVC"
                      value={cvc}
                      onChangeText={setCvc}
                      keyboardType="numeric"
                      secureTextEntry
                      sw={sw}
                      sh={sh}
                      isDark={isDark}
                    />
                  </View>
                </View>

                <View style={{ height: sh(24) }} />

                <FormField
                  label="Cardholder Name"
                  value={cardHolder}
                  onChangeText={setCardHolder}
                  sw={sw}
                  sh={sh}
                  isDark={isDark}
                />

                <View style={{ height: sh(32) }} />
              </>
            )}

            {/* PayPal button (shown only for PayPal) */}
            {selectedMethod === "PayPal" && (
              <>
                <View style={{ height: sh(16) }} />
                <PayPalButton
                  amount={total}
                  currency="USD"
                  orderId={`order_${Date.now()}`}
                  onSuccess={handlePayPalSuccess}
                  onError={handlePayPalError}
                  isLoading={paymentLoading}
                  isDark={isDark}
                  sw={sw}
                  sh={sh}
                  style={{
                    width: "100%",
                    paddingHorizontal: sw(0),
                  }}
                />
                {paymentError && (
                  <View style={{ height: sh(16) }}>
                    <Text
                      style={{
                        color: "#EF4444",
                        fontSize: sw(12),
                        marginTop: sh(8),
                        textAlign: "center",
                      }}
                    >
                      {paymentError}
                    </Text>
                  </View>
                )}
                <View style={{ height: sh(32) }} />
              </>
            )}

            {/* Action buttons row */}
            {selectedMethod !== "PayPal" && (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  onPress={() => navigation?.goBack()}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text
                    style={[
                      styles.backText,
                      {
                        fontSize: sw(16),
                        color: isDark ? "#9CA3AF" : "#6A7282",
                      },
                    ]}
                  >
                    ← Back
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handlePay}
                  disabled={paymentLoading}
                  style={[
                    styles.payButton,
                    {
                      paddingHorizontal: sw(32),
                      paddingVertical: sh(13.5),
                      borderRadius: 14,
                      backgroundColor: isDark ? "#F9FAFB" : "#111827",
                      opacity: paymentLoading ? 0.6 : 1,
                    },
                  ]}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.payButtonText,
                      {
                        fontSize: sw(14),
                        color: isDark ? "#111827" : "#FFFFFF",
                      },
                    ]}
                  >
                    Pay ${total.toFixed(2)}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Back button for PayPal (since PayPal button handles the payment) */}
            {selectedMethod === "PayPal" && (
              <TouchableOpacity
                onPress={() => navigation?.goBack()}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text
                  style={[
                    styles.backText,
                    { fontSize: sw(16), color: isDark ? "#9CA3AF" : "#6A7282" },
                  ]}
                >
                  ← Back
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={{ height: sh(31.99) }} />

          {/* ── Order summary card ── */}
          <View
            style={[
              cardStyle({
                shadowOpacity: 0.5,
                shadowRadius: 15,
                shadowOffset: { width: 0, height: 10 },
              }),
              { padding: sw(25.09) },
            ]}
          >
            <Text
              style={[
                styles.summaryTitle,
                { fontSize: sw(20), color: isDark ? "#F9FAFB" : "#111827" },
              ]}
            >
              Order Summary
            </Text>

            <View style={{ height: sh(23.99) }} />

            {/* Cart items */}
            {cartItems.map((item, index) => (
              <OrderItem
                key={index}
                item={item}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            ))}

            <View style={{ height: sh(23.99) }} />

            {/* Divider */}
            <View
              style={{
                height: 1,
                backgroundColor: isDark ? "#2A2A2A" : "rgba(0,0,0,0.1)",
              }}
            />
            <View style={{ height: sh(23.99) }} />

            {/* Price rows */}
            <PriceRow
              label="Subtotal"
              amount={subtotal}
              isTotal={false}
              sw={sw}
              isDark={isDark}
            />
            <View style={{ height: sh(11.99) }} />
            <PriceRow
              label="Shipping"
              amount={shippingCost}
              isTotal={false}
              sw={sw}
              isDark={isDark}
            />
            <View style={{ height: sh(11.99) }} />
            <PriceRow
              label="Estimated Tax"
              amount={estimatedTax}
              isTotal={false}
              sw={sw}
              isDark={isDark}
            />
            <View style={{ height: sh(23.99) }} />

            {/* Divider */}
            <View
              style={{
                height: 1,
                backgroundColor: isDark ? "#2A2A2A" : "rgba(0,0,0,0.1)",
              }}
            />
            <View style={{ height: sh(23.99) }} />

            <PriceRow
              label="Total"
              amount={total}
              isTotal
              sw={sw}
              isDark={isDark}
            />
            <View style={{ height: sh(23.99) }} />

            {/* SSL notice */}
            <View
              style={[
                styles.sslBanner,
                {
                  height: sh(39.98),
                  paddingLeft: sw(11.99),
                  borderRadius: 10,
                  backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
                },
              ]}
            >
              <Text style={{ fontSize: sw(14), color: "#00A63E" }}>🔒</Text>
              <View style={{ width: sw(11.99) }} />
              <Text
                style={[
                  styles.sslText,
                  { fontSize: sw(12), color: isDark ? "#9CA3AF" : "#6A7282" },
                ]}
              >
                Secure SSL Encryption. Your data is protected.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── StepBadge ────────────────────────────────────────────────────────────────

interface StepBadgeProps {
  number: string;
  label: string;
  active: boolean;
  muted: boolean;
  sw: (v: number) => number;
}

function StepBadge({ number, label, muted, sw }: StepBadgeProps) {
  return (
    <View style={styles.stepBadge}>
      <View
        style={[
          styles.stepCircle,
          {
            width: sw(31.99),
            height: sw(31.99),
            borderRadius: sw(31.99) / 2,
            borderColor: "#D4AF37",
          },
        ]}
      >
        <Text style={[styles.stepNumber, { fontSize: sw(16) }]}>{number}</Text>
      </View>
      <View style={{ width: sw(7.99) }} />
      <Text
        style={[
          styles.stepLabel,
          { fontSize: sw(16), color: muted ? "#99A1AF" : "#D4AF37" },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

// ─── PaymentOption ────────────────────────────────────────────────────────────

interface PaymentOptionProps {
  title: string;
  isSelected: boolean;
  onPress: () => void;
  showCardIcons: boolean;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function PaymentOption({
  title,
  isSelected,
  onPress,
  showCardIcons,
  sw,
  sh,
  isDark,
}: PaymentOptionProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.paymentOption,
        {
          height: sh(58.18),
          paddingHorizontal: sw(15.98),
          borderRadius: 14,
          backgroundColor: isSelected
            ? "rgba(212,175,55,0.05)"
            : isDark
              ? "#1E1E1E"
              : "transparent",
          borderColor: isSelected
            ? "#D4AF37"
            : isDark
              ? "#2A2A2A"
              : "rgba(0,0,0,0.1)",
        },
      ]}
      activeOpacity={0.8}
    >
      {/* Radio dot */}
      <View
        style={[
          styles.radioOuter,
          {
            width: sw(15.99),
            height: sw(15.99),
            borderRadius: sw(15.99) / 2,
            backgroundColor: isSelected ? "#D4AF37" : "transparent",
            borderColor: isSelected
              ? "#D4AF37"
              : isDark
                ? "#6B7280"
                : "#D1D5DC",
          },
        ]}
      >
        {isSelected && (
          <View
            style={[
              styles.radioInner,
              { width: sw(7.99), height: sw(7.99), borderRadius: sw(7.99) / 2 },
            ]}
          />
        )}
      </View>

      <View style={{ width: sw(15.99) }} />

      <Text
        style={[
          styles.paymentOptionText,
          { fontSize: sw(16), color: isDark ? "#F9FAFB" : "#0F172A" },
        ]}
      >
        {title}
      </Text>

      {/* Card type placeholders */}
      {showCardIcons && (
        <View style={styles.cardIconsRow}>
          {[0, 1].map((i) => (
            <View key={i}>
              {i > 0 && <View style={{ width: sw(7.99) }} />}
              <View
                style={[
                  styles.cardIconBox,
                  {
                    width: sw(31.99),
                    height: sh(20),
                    borderRadius: 4,
                    backgroundColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              />
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── FormField ────────────────────────────────────────────────────────────────

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: "default" | "numeric";
  secureTextEntry?: boolean;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function FormField({
  label,
  value,
  onChangeText,
  keyboardType = "default",
  secureTextEntry,
  sw,
  sh,
  isDark,
}: FormFieldProps) {
  return (
    <View>
      <Text
        style={[
          styles.fieldLabel,
          { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#364153" },
        ]}
      >
        {label}
      </Text>
      <View style={{ height: sh(7.99) }} />
      <View
        style={[
          styles.fieldBox,
          {
            height: sh(48),
            paddingHorizontal: sw(12),
            paddingVertical: sh(4),
            borderRadius: 14,
            backgroundColor: isDark ? "#1E1E1E" : "#F9FAFB",
            borderColor: isDark ? "#374151" : "#E5E7EB",
          },
        ]}
      >
        <TextInput
          style={[
            styles.fieldInput,
            { fontSize: sw(16), color: isDark ? "#9CA3AF" : "#717182" },
          ]}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
    </View>
  );
}

// ─── OrderItem ────────────────────────────────────────────────────────────────

interface OrderItemProps {
  item: CartItem;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function OrderItem({ item, sw, sh, isDark }: OrderItemProps) {
  const hasImage = Boolean(item.image && item.image.trim().length > 0);

  return (
    <View style={[styles.orderItem, { marginBottom: sh(15.98) }]}>
      {hasImage ? (
        <Image
          source={{ uri: item.image }}
          style={[
            styles.orderItemImage,
            {
              width: sw(63.98),
              height: sw(63.98),
              borderRadius: 10,
            },
          ]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.orderItemImage,
            {
              width: sw(63.98),
              height: sw(63.98),
              borderRadius: 10,
              backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
            },
          ]}
        />
      )}

      <View style={{ width: sw(15.99) }} />

      <View style={styles.orderItemDetails}>
        <Text
          style={[
            styles.orderItemTitle,
            { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#111827" },
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <View style={{ height: sh(4) }} />
        <Text
          style={[
            styles.orderItemCategory,
            { fontSize: sw(12), color: isDark ? "#9CA3AF" : "#6A7282" },
          ]}
        >
          Women
        </Text>
        <View style={{ height: sh(4) }} />
        <View style={styles.orderItemFooter}>
          <Text
            style={[
              styles.orderItemQty,
              { fontSize: sw(12), color: isDark ? "#6B7280" : "#99A1AF" },
            ]}
          >
            Qty: {item.quantity}
          </Text>
          <Text
            style={[
              styles.orderItemPrice,
              { fontSize: sw(14), color: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}
interface PriceRowProps {
  label: string;
  amount: number;
  isTotal: boolean;
  sw: (v: number) => number;
  isDark: boolean;
}

function PriceRow({ label, amount, isTotal, sw, isDark }: PriceRowProps) {
  const labelColor = isTotal
    ? isDark
      ? "#F9FAFB"
      : "#101828"
    : isDark
      ? "#9CA3AF"
      : "#4A5565";
  const amountColor = isDark ? "#F9FAFB" : "#111827";

  return (
    <View style={styles.priceRow}>
      <Text
        style={[
          styles.priceLabel,
          {
            fontSize: isTotal ? sw(16) : sw(14),
            fontWeight: "400",
            color: labelColor,
          },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.priceAmount,
          {
            fontSize: isTotal ? sw(24) : sw(14),
            fontFamily: isTotal ? "Times New Roman" : undefined,
            fontWeight: isTotal ? "700" : "400",
            color: amountColor,
          },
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
  // Breadcrumb
  breadcrumb: { flexDirection: "row", alignItems: "center" },
  breadcrumbBack: { flexDirection: "row", alignItems: "center" },
  breadcrumbText: { fontFamily: "Arial", fontWeight: "400", lineHeight: 24 },
  breadcrumbSep: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  breadcrumbActive: { fontFamily: "Arial", fontWeight: "400", lineHeight: 18 },
  // Steps
  stepsRow: { flexDirection: "row", alignItems: "center" },
  stepBadge: { flexDirection: "row", alignItems: "center" },
  stepCircle: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    fontFamily: "Arial",
    fontWeight: "700",
    color: "#D4AF37",
    lineHeight: 24,
  },
  stepLabel: { fontFamily: "Arial", fontWeight: "400", lineHeight: 24 },
  stepConnector: { height: 1 },
  // Payment method card
  sectionTitleRow: { flexDirection: "row", alignItems: "center" },
  sectionTitle: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 32,
  },
  // Payment option
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.1,
  },
  radioOuter: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  radioInner: { backgroundColor: "#FFFFFF" },
  paymentOptionText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 24,
    flex: 1,
  },
  cardIconsRow: { flexDirection: "row", alignItems: "center" },
  cardIconBox: {},
  // Form field
  fieldLabel: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  fieldBox: { borderWidth: 1.1, justifyContent: "center" },
  fieldInput: { fontFamily: "Arial", fontWeight: "400", padding: 0 },
  fieldRow: { flexDirection: "row", alignItems: "flex-start" },
  // Action buttons
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backText: { fontFamily: "Arial", fontWeight: "400", lineHeight: 24 },
  payButton: { alignItems: "center", justifyContent: "center" },
  payButtonText: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  // Order summary
  summaryTitle: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 28,
  },
  orderItem: { flexDirection: "row", alignItems: "flex-start" },
  orderItemImage: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  orderItemDetails: { flex: 1 },
  orderItemTitle: { fontFamily: "Arial", fontWeight: "700", lineHeight: 20 },
  orderItemCategory: { fontFamily: "Arial", fontWeight: "400", lineHeight: 16 },
  orderItemFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderItemQty: { fontFamily: "Arial", fontWeight: "400", lineHeight: 16 },
  orderItemPrice: { fontFamily: "Arial", fontWeight: "400", lineHeight: 20 },
  // Price rows
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: { fontFamily: "Arial" },
  priceAmount: { textAlign: "right" },
  // SSL banner
  sslBanner: { flexDirection: "row", alignItems: "center" },
  sslText: { fontFamily: "Arial", fontWeight: "400", lineHeight: 16, flex: 1 },
});
