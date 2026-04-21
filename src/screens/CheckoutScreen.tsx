import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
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
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";
import {
  getAllAddresses,
  saveAddress,
  type Address,
} from "../services/addressService";
import { calculateOrderPricing } from "../utils/orderPricing.ts";
import { CartItem } from "./CartScreen";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type CheckoutScreenProps = {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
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

type Theme = {
  bg: string;
  card: string;
  border: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  labelText: string;
  divider: string;
  continueBg: string;
  continueText: string;
  imageBg: string;
};

type AddressType = "Home" | "Office" | "Other";
const ADDRESS_TYPES: AddressType[] = ["Home", "Office", "Other"];

// ─── THEME ────────────────────────────────────────────────────────────────────

const getTheme = (isDark: boolean): Theme => ({
  bg: isDark ? "#121212" : "#F8FAFC",
  card: isDark ? "#1E1E1E" : "#FFFFFF",
  border: isDark ? "#2A2A2A" : "#F3F4F6",
  inputBg: isDark ? "#1E1E1E" : "#F9FAFB",
  inputBorder: isDark ? "#374151" : "#E5E7EB",
  inputText: isDark ? "#9CA3AF" : "#717182",
  textPrimary: isDark ? "#F9FAFB" : "#111827",
  textSecondary: isDark ? "#9CA3AF" : "#6A7282",
  textMuted: isDark ? "#6B7280" : "#99A1AF",
  labelText: isDark ? "#D1D5DB" : "#364153",
  divider: isDark ? "#2A2A2A" : "rgba(0,0,0,0.1)",
  continueBg: isDark ? "#F9FAFB" : "#111827",
  continueText: isDark ? "#111827" : "#FFFFFF",
  imageBg: isDark ? "#2A2A2A" : "#F3F4F6",
});

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

const MOCK_ITEMS: CartItem[] = [
  { id: "1", title: "Silk Scarf", price: 45, quantity: 1, bg: "#2a1e2a" },
  { id: "2", title: "Leather Handbag", price: 890, quantity: 1, bg: "#1a2a1e" },
];

// ─── FIELD ────────────────────────────────────────────────────────────────────

function Field({
  label,
  value,
  fieldKey,
  keyboardType,
  onChangeText,
  inputBg,
  inputBorder,
  inputText,
  labelText,
  textMuted,
}: {
  label: string;
  value: string;
  fieldKey: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  onChangeText: (key: string, value: string) => void;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  labelText: string;
  textMuted: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: labelText }]}>{label}</Text>
      <TextInput
        style={[
          styles.fieldInput,
          {
            backgroundColor: inputBg,
            borderColor: inputBorder,
            color: inputText,
          },
        ]}
        value={value}
        onChangeText={(v) => onChangeText(fieldKey, v)}
        keyboardType={keyboardType ?? "default"}
        placeholderTextColor={textMuted}
      />
    </View>
  );
}

// ─── BREADCRUMB ───────────────────────────────────────────────────────────────

function Breadcrumb({ onBack, t }: { onBack: () => void; t: Theme }) {
  return (
    <View style={styles.breadcrumb}>
      <TouchableOpacity style={styles.breadcrumbBack} onPress={onBack}>
        <Ionicons name="arrow-back" size={16} color={t.textSecondary} />
        <Text style={[styles.breadcrumbBackText, { color: t.textSecondary }]}>
          Back to Cart
        </Text>
      </TouchableOpacity>
      <Text style={[styles.breadcrumbSep, { color: t.textSecondary }]}>
        {" "}
        /{" "}
      </Text>
      <Text style={[styles.breadcrumbCurrent, { color: t.textPrimary }]}>
        Checkout
      </Text>
    </View>
  );
}

// ─── STEP INDICATORS ──────────────────────────────────────────────────────────

function StepIndicators({ isDark }: { isDark: boolean }) {
  return (
    <View style={styles.steps}>
      <View style={styles.stepItem}>
        <View style={[styles.stepCircle, styles.stepCircleActive]}>
          <Text style={[styles.stepNumber, styles.stepNumberActive]}>1</Text>
        </View>
        <Text style={[styles.stepLabel, styles.stepLabelActive]}>Shipping</Text>
      </View>

      <View
        style={[
          styles.stepDivider,
          { backgroundColor: isDark ? "#374151" : "#E5E7EB" },
        ]}
      />

      <View style={styles.stepItem}>
        <View
          style={[
            styles.stepCircle,
            { borderColor: isDark ? "#374151" : "#D1D5DC" },
          ]}
        >
          <Text
            style={[
              styles.stepNumber,
              { color: isDark ? "#6B7280" : "#99A1AF" },
            ]}
          >
            2
          </Text>
        </View>
        <Text
          style={[styles.stepLabel, { color: isDark ? "#6B7280" : "#99A1AF" }]}
        >
          Payment
        </Text>
      </View>
    </View>
  );
}

// ─── ORDER ITEM ROW ───────────────────────────────────────────────────────────

function OrderItemRow({ item, t }: { item: CartItem; t: Theme }) {
  const hasImage = Boolean(item.image && item.image.trim().length > 0);

  return (
    <View style={styles.orderItem}>
      {hasImage ? (
        <Image
          source={{ uri: item.image }}
          style={styles.orderItemImage}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.orderItemImage,
            { backgroundColor: item.bg ?? t.imageBg },
          ]}
        />
      )}
      <View style={styles.orderItemDetails}>
        <Text
          style={[styles.orderItemTitle, { color: t.textPrimary }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text style={[styles.orderItemCategory, { color: t.textSecondary }]}>
          Women
        </Text>
        <View style={styles.orderItemBottom}>
          <Text style={[styles.orderItemQty, { color: t.textMuted }]}>
            Qty: {item.quantity}
          </Text>
          <Text style={[styles.orderItemTotal, { color: t.textPrimary }]}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── PRICE ROW ────────────────────────────────────────────────────────────────

function PriceRow({
  label,
  amount,
  isTotal = false,
  t,
}: {
  label: string;
  amount: number;
  isTotal?: boolean;
  t: Theme;
}) {
  return (
    <View style={styles.priceRow}>
      <Text
        style={[
          styles.priceLabel,
          { color: isTotal ? t.textPrimary : t.textSecondary },
          isTotal && { fontSize: 16 },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.priceAmount,
          { color: t.textPrimary },
          isTotal && styles.priceAmountTotal,
        ]}
      >
        ${amount.toFixed(2)}
      </Text>
    </View>
  );
}

// ─── ORDER SUMMARY CARD ───────────────────────────────────────────────────────

function OrderSummaryCard({
  cartItems,
  subtotal,
  shipping,
  tax,
  total,
  t,
}: {
  cartItems: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  t: Theme;
}) {
  return (
    <View
      style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
    >
      <Text style={[styles.summaryTitle, { color: t.textPrimary }]}>
        Order Summary
      </Text>

      <View style={{ height: 24 }} />

      {cartItems.map((item) => (
        <OrderItemRow key={item.id} item={item} t={t} />
      ))}

      <View style={{ height: 24 }} />
      <View style={[styles.divider, { backgroundColor: t.divider }]} />
      <View style={{ height: 24 }} />

      <PriceRow label="Subtotal" amount={subtotal} t={t} />
      <View style={{ height: 12 }} />
      <PriceRow label="Shipping" amount={shipping} t={t} />
      <View style={{ height: 12 }} />
      <PriceRow label="Estimated Tax" amount={tax} t={t} />

      <View style={{ height: 24 }} />
      <View style={[styles.divider, { backgroundColor: t.divider }]} />
      <View style={{ height: 24 }} />

      <PriceRow label="Total" amount={total} isTotal t={t} />

      <View style={{ height: 24 }} />

      <View style={[styles.freeShippingBanner, { backgroundColor: t.inputBg }]}>
        <Ionicons name="checkmark-circle-outline" size={16} color="#00A63E" />
        <Text style={[styles.freeShippingText, { color: t.textSecondary }]}>
          Free shipping on orders over $500
        </Text>
      </View>
    </View>
  );
}

// ─── SHIPPING CARD ────────────────────────────────────────────────────────────

type ShippingCardProps = {
  t: Theme;
  savedAddresses: Address[];
  isUsingNewAddress: boolean;
  selectedAddressId: string | null;
  addressType: AddressType;
  form: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
  };
  onSelectAddress: (id: string) => void;
  onUseNewAddress: () => void;
  onSetAddressType: (type: AddressType) => void;
  onSetField: (key: string, value: string) => void;
  onContinue: () => void;
  continueLabel: string;
};

function ShippingCard({
  t,
  savedAddresses,
  isUsingNewAddress,
  selectedAddressId,
  addressType,
  form,
  onSelectAddress,
  onUseNewAddress,
  onSetAddressType,
  onSetField,
  onContinue,
  continueLabel,
}: ShippingCardProps) {
  return (
    <View
      style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
    >
      {/* Title */}
      <View style={styles.cardTitleRow}>
        <Ionicons name="car-outline" size={24} color="#D4AF37" />
        <Text style={[styles.cardTitle, { color: t.textPrimary }]}>
          Shipping Details
        </Text>
      </View>

      <View style={{ height: 24 }} />

      {/* Saved Addresses */}
      {savedAddresses.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { color: t.labelText }]}>
            Use Saved Address
          </Text>
          <View style={{ height: 12 }} />

          {savedAddresses.map((addr) => {
            const isSelected =
              selectedAddressId === addr.id && !isUsingNewAddress;
            return (
              <TouchableOpacity
                key={addr.id}
                onPress={() => onSelectAddress(addr.id)}
                style={[
                  styles.savedAddressCard,
                  {
                    backgroundColor: t.inputBg,
                    borderColor: isSelected ? "#D4AF37" : t.inputBorder,
                    borderWidth: isSelected ? 2 : 1,
                  },
                ]}
              >
                <View style={styles.savedAddressContent}>
                  <View style={styles.savedAddressHeader}>
                    <Text
                      style={[styles.savedAddressType, { color: "#D4AF37" }]}
                    >
                      {addr.title}
                    </Text>
                    {addr.isDefault && (
                      <View
                        style={[
                          styles.defaultBadge,
                          { backgroundColor: "#D4AF37" },
                        ]}
                      >
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                  </View>
                  <Text
                    style={[styles.savedAddressName, { color: t.textPrimary }]}
                  >
                    {addr.name}
                  </Text>
                  <Text
                    style={[
                      styles.savedAddressText,
                      { color: t.textSecondary },
                    ]}
                  >
                    {addr.street}
                  </Text>
                  <Text
                    style={[
                      styles.savedAddressText,
                      { color: t.textSecondary },
                    ]}
                  >
                    {addr.city}
                  </Text>
                  {addr.phone && (
                    <Text
                      style={[
                        styles.savedAddressText,
                        { color: t.textSecondary },
                      ]}
                    >
                      {addr.phone}
                    </Text>
                  )}
                </View>
                {isSelected && (
                  <View style={styles.checkmark}>
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color="#D4AF37"
                    />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          <View style={{ height: 20 }} />

          <TouchableOpacity
            onPress={onUseNewAddress}
            style={[
              styles.addNewAddressBtn,
              {
                borderColor: t.inputBorder,
                backgroundColor: isUsingNewAddress ? t.inputBg : t.card,
              },
            ]}
          >
            <Ionicons
              name="add-circle-outline"
              size={20}
              color={t.textSecondary}
            />
            <Text
              style={[styles.addNewAddressText, { color: t.textSecondary }]}
            >
              Add New Address
            </Text>
          </TouchableOpacity>

          <View style={{ height: 24 }} />
          <View style={[styles.divider, { backgroundColor: t.divider }]} />
          <View style={{ height: 24 }} />
        </>
      )}

      {/* New Address Form */}
      {isUsingNewAddress && (
        <>
          {savedAddresses.length > 0 && (
            <>
              <Text style={[styles.newAddressTitle, { color: t.labelText }]}>
                Enter New Address
              </Text>
              <View style={{ height: 12 }} />
            </>
          )}

          {/* Address Type */}
          <Text style={[styles.fieldLabel, { color: t.labelText }]}>
            Address Type
          </Text>
          <View style={{ height: 8 }} />
          <View style={styles.addressTypeRow}>
            {ADDRESS_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                onPress={() => onSetAddressType(type)}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor:
                      addressType === type ? "#D4AF37" : t.inputBg,
                    borderColor:
                      addressType === type ? "#D4AF37" : t.inputBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    {
                      color: addressType === type ? "#FFFFFF" : t.textSecondary,
                    },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: 20 }} />
          <Field
            label="First Name"
            value={form.firstName}
            fieldKey="firstName"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="Last Name"
            value={form.lastName}
            fieldKey="lastName"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="Email Address"
            value={form.email}
            fieldKey="email"
            keyboardType="email-address"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="Phone Number"
            value={form.phone}
            fieldKey="phone"
            keyboardType="phone-pad"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="Street Address"
            value={form.street}
            fieldKey="street"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="City"
            value={form.city}
            fieldKey="city"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="State"
            value={form.state}
            fieldKey="state"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
          <View style={{ height: 16 }} />
          <Field
            label="Postal Code"
            value={form.postalCode}
            fieldKey="postalCode"
            keyboardType="numeric"
            onChangeText={onSetField}
            inputBg={t.inputBg}
            inputBorder={t.inputBorder}
            inputText={t.inputText}
            labelText={t.labelText}
            textMuted={t.textMuted}
          />
        </>
      )}

      <View style={{ height: 32 }} />

      {/* Continue Button */}
      <View style={styles.continueRow}>
        <TouchableOpacity
          style={[styles.continueBtn, { backgroundColor: t.continueBg }]}
          activeOpacity={0.85}
          onPress={onContinue}
        >
          <Text style={[styles.continueBtnText, { color: t.continueText }]}>
            {continueLabel}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function CheckoutScreen({ navigation, route }: CheckoutScreenProps) {
  const { isDark } = useTheme();
  const t = getTheme(isDark);

  const cartItems = route?.params?.cartItems ?? MOCK_ITEMS;
  const subtotal =
    route?.params?.subtotal ??
    cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const pricingSummary = calculateOrderPricing(subtotal);
  const SHIPPING = route?.params?.shippingCost ?? pricingSummary.shippingCost;
  const tax = route?.params?.tax ?? pricingSummary.tax;
  const total = route?.params?.total ?? pricingSummary.total;

  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [isUsingNewAddress, setIsUsingNewAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [addressLoading, setAddressLoading] = useState(true);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [addressType, setAddressType] = useState<AddressType>("Home");

  useEffect(() => {
    const loadAddresses = async () => {
      try {
        const addresses = await getAllAddresses();
        setSavedAddresses(addresses);
        if (addresses.length > 0) {
          setSelectedAddressId(addresses[0].id);
          setIsUsingNewAddress(false);
        }
      } catch (error) {
        console.error("Failed to load addresses:", error);
      } finally {
        setAddressLoading(false);
      }
    };
    loadAddresses();
  }, []);

  const handleSetField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const showToast = (message: string) => {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    } else {
      Alert.alert("", message);
    }
  };

  const handleSaveNewAddress = async () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.street.trim() ||
      !form.city.trim() ||
      !form.postalCode.trim()
    ) {
      showToast("Please fill in all required fields");
      return;
    }

    try {
      const newAddress = await saveAddress({
        title: addressType,
        name: `${form.firstName} ${form.lastName}`,
        phone: form.phone,
        street: form.street,
        city: `${form.city}, ${form.state} ${form.postalCode}`,
        postalCode: form.postalCode,
        isDefault: false,
      });

      setSavedAddresses((prev) => [...prev, newAddress]);
      setSelectedAddressId(newAddress.id);
      setIsUsingNewAddress(false);
      showToast("Address saved successfully");
    } catch (error) {
      console.error("Failed to save address:", error);
      showToast("Failed to save address");
    }
  };

  const getSelectedAddress = () =>
    savedAddresses.find((a) => a.id === selectedAddressId) ?? null;

  const handleContinue = () => {
    if (isUsingNewAddress) {
      handleSaveNewAddress();
    } else {
      const selectedAddress = getSelectedAddress();
      if (selectedAddress) {
        navigation?.navigate("Payment", {
          cartItems,
          subtotal,
          shippingCost: SHIPPING,
          tax,
          total,
          shippingAddress: selectedAddress,
        });
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: t.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: t.bg },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Breadcrumb onBack={() => navigation?.goBack()} t={t} />
        <View style={{ height: 32 }} />

        <StepIndicators isDark={isDark} />
        <View style={{ height: 32 }} />

        <ShippingCard
          t={t}
          savedAddresses={savedAddresses}
          isUsingNewAddress={isUsingNewAddress}
          selectedAddressId={selectedAddressId}
          addressType={addressType}
          form={form}
          onSelectAddress={(id) => {
            setSelectedAddressId(id);
            setIsUsingNewAddress(false);
          }}
          onUseNewAddress={() => {
            setIsUsingNewAddress(true);
            setAddressType("Home");
          }}
          onSetAddressType={setAddressType}
          onSetField={handleSetField}
          onContinue={handleContinue}
          continueLabel={
            isUsingNewAddress ? "Save & Continue" : "Continue to Payment"
          }
        />
        <View style={{ height: 32 }} />

        <OrderSummaryCard
          cartItems={cartItems}
          subtotal={subtotal}
          shipping={SHIPPING}
          tax={tax}
          total={total}
          t={t}
        />
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 50 : (StatusBar.currentHeight ?? 0),
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  breadcrumb: { flexDirection: "row", alignItems: "center" },
  breadcrumbBack: { flexDirection: "row", alignItems: "center" },
  breadcrumbBackText: { fontSize: 16, marginLeft: 4 },
  breadcrumbSep: { fontSize: 14, marginHorizontal: 8 },
  breadcrumbCurrent: { fontSize: 16 },
  steps: { flexDirection: "row", alignItems: "center" },
  stepItem: { flexDirection: "row", alignItems: "center" },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: { borderColor: "#D4AF37" },
  stepNumber: { fontSize: 16, fontWeight: "700" },
  stepNumberActive: { color: "#D4AF37" },
  stepLabel: { fontSize: 16, marginLeft: 8 },
  stepLabelActive: { color: "#D4AF37" },
  stepDivider: { width: 48, height: 1, marginHorizontal: 8 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 3,
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center" },
  cardTitle: { fontSize: 24, fontWeight: "700", marginLeft: 12 },
  field: {},
  fieldLabel: { fontSize: 14, marginBottom: 8 },
  fieldInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  continueRow: { alignItems: "flex-end" },
  continueBtn: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  continueBtnText: { fontSize: 14 },
  summaryTitle: { fontSize: 20, fontWeight: "700" },
  orderItem: { flexDirection: "row", marginBottom: 16 },
  orderItemImage: { width: 64, height: 64, borderRadius: 10 },
  orderItemDetails: { flex: 1, marginLeft: 16 },
  orderItemTitle: { fontSize: 14, fontWeight: "700" },
  orderItemCategory: { fontSize: 12, marginTop: 4 },
  orderItemBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  orderItemQty: { fontSize: 12 },
  orderItemTotal: { fontSize: 14 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: { fontSize: 14 },
  priceAmount: { fontSize: 14 },
  priceAmountTotal: { fontSize: 24, fontWeight: "700" },
  divider: { height: 1, width: "100%" },
  freeShippingBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  freeShippingText: { fontSize: 12 },
  sectionLabel: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  newAddressTitle: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  savedAddressCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  savedAddressContent: { flex: 1 },
  savedAddressHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  savedAddressType: { fontSize: 14, fontWeight: "600" },
  defaultBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  defaultBadgeText: { fontSize: 10, fontWeight: "600", color: "#FFFFFF" },
  savedAddressName: { fontSize: 14, fontWeight: "600", marginTop: 4 },
  savedAddressText: { fontSize: 12, marginTop: 2 },
  checkmark: { marginLeft: 12 },
  addNewAddressBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  addNewAddressText: { fontSize: 14, fontWeight: "500" },
  addressTypeRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  typeButtonText: { fontSize: 13, fontWeight: "600" },
});
