import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { calculateOrderPricing } from '../utils/orderPricing.ts';
import { CartItem } from './CartScreen';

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

// ─── THEME ────────────────────────────────────────────────────────────────────

const getTheme = (isDark: boolean): Theme => ({
  bg:            isDark ? '#121212' : '#F8FAFC',
  card:          isDark ? '#1E1E1E' : '#FFFFFF',
  border:        isDark ? '#2A2A2A' : '#F3F4F6',
  inputBg:       isDark ? '#1E1E1E' : '#F9FAFB',
  inputBorder:   isDark ? '#374151' : '#E5E7EB',
  inputText:     isDark ? '#9CA3AF' : '#717182',
  textPrimary:   isDark ? '#F9FAFB' : '#111827',
  textSecondary: isDark ? '#9CA3AF' : '#6A7282',
  textMuted:     isDark ? '#6B7280' : '#99A1AF',
  labelText:     isDark ? '#D1D5DB' : '#364153',
  divider:       isDark ? '#2A2A2A' : 'rgba(0,0,0,0.1)',
  continueBg:    isDark ? '#F9FAFB' : '#111827',
  continueText:  isDark ? '#111827' : '#FFFFFF',
  imageBg:       isDark ? '#2A2A2A' : '#F3F4F6',
});

// ─── MOCK DATA (used when no route params passed) ─────────────────────────────

const MOCK_ITEMS: CartItem[] = [
  { id: '1', title: 'Silk Scarf',      price: 45,  quantity: 1, bg: '#2a1e2a' },
  { id: '2', title: 'Leather Handbag', price: 890, quantity: 1, bg: '#1a2a1e' },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function CheckoutScreen({ navigation, route }: CheckoutScreenProps) {
  const { isDark } = useTheme();
  const t = getTheme(isDark);

  const cartItems = route?.params?.cartItems ?? MOCK_ITEMS;
  const subtotal  = route?.params?.subtotal  ?? cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const pricingSummary = calculateOrderPricing(subtotal);
  const SHIPPING = route?.params?.shippingCost ?? pricingSummary.shippingCost;
  const tax = route?.params?.tax ?? pricingSummary.tax;
  const total = route?.params?.total ?? pricingSummary.total;

  // Form state
  const [form, setForm] = useState({
    firstName:  'John',
    lastName:   'Doe',
    email:      'john@example.com',
    address:    '123 Luxury Lane',
    city:       'New York',
    postalCode: '10001',
  });

  function setField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // ── Breadcrumb ───────────────────────────────────────────────────────────────
  function Breadcrumb() {
    return (
      <View style={styles.breadcrumb}>
        <TouchableOpacity
          style={styles.breadcrumbBack}
          onPress={() => navigation && navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={16} color={t.textSecondary} />
          <Text style={[styles.breadcrumbBackText, { color: t.textSecondary }]}>
            Back to Cart
          </Text>
        </TouchableOpacity>
        <Text style={[styles.breadcrumbSep, { color: t.textSecondary }]}> / </Text>
        <Text style={[styles.breadcrumbCurrent, { color: t.textPrimary }]}>Checkout</Text>
      </View>
    );
  }

  // ── Step Indicators ──────────────────────────────────────────────────────────
  function StepIndicators() {
    return (
      <View style={styles.steps}>
        {/* Step 1 — active */}
        <View style={styles.stepItem}>
          <View style={[styles.stepCircle, styles.stepCircleActive]}>
            <Text style={[styles.stepNumber, styles.stepNumberActive]}>1</Text>
          </View>
          <Text style={[styles.stepLabel, styles.stepLabelActive]}>Shipping</Text>
        </View>

        {/* Divider */}
        <View style={[styles.stepDivider, { backgroundColor: isDark ? '#374151' : '#E5E7EB' }]} />

        {/* Step 2 — inactive */}
        <View style={styles.stepItem}>
          <View style={[styles.stepCircle, { borderColor: isDark ? '#374151' : '#D1D5DC' }]}>
            <Text style={[styles.stepNumber, { color: isDark ? '#6B7280' : '#99A1AF' }]}>2</Text>
          </View>
          <Text style={[styles.stepLabel, { color: isDark ? '#6B7280' : '#99A1AF' }]}>Payment</Text>
        </View>
      </View>
    );
  }

  // ── Form Field ───────────────────────────────────────────────────────────────
  function Field({
    label,
    value,
    fieldKey,
    keyboardType,
  }: {
    label: string;
    value: string;
    fieldKey: keyof typeof form;
    keyboardType?: 'default' | 'email-address' | 'numeric';
  }) {
    return (
      <View style={styles.field}>
        <Text style={[styles.fieldLabel, { color: t.labelText }]}>{label}</Text>
        <TextInput
          style={[
            styles.fieldInput,
            { backgroundColor: t.inputBg, borderColor: t.inputBorder, color: t.inputText },
          ]}
          value={value}
          onChangeText={(v) => setField(fieldKey, v)}
          keyboardType={keyboardType ?? 'default'}
          placeholderTextColor={t.textMuted}
        />
      </View>
    );
  }

  // ── Shipping Details Card ─────────────────────────────────────────────────────
  function ShippingCard() {
    return (
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        {/* Title */}
        <View style={styles.cardTitleRow}>
          <Ionicons name="car-outline" size={24} color="#D4AF37" />
          <Text style={[styles.cardTitle, { color: t.textPrimary }]}>Shipping Details</Text>
        </View>

        <View style={{ height: 24 }} />

        <Field label="First Name"     value={form.firstName}  fieldKey="firstName"  />
        <View style={{ height: 20 }} />
        <Field label="Last Name"      value={form.lastName}   fieldKey="lastName"   />
        <View style={{ height: 20 }} />
        <Field label="Email Address"  value={form.email}      fieldKey="email"      keyboardType="email-address" />
        <View style={{ height: 20 }} />
        <Field label="Street Address" value={form.address}    fieldKey="address"    />
        <View style={{ height: 20 }} />
        <Field label="City"           value={form.city}       fieldKey="city"       />
        <View style={{ height: 20 }} />
        <Field label="Postal Code"    value={form.postalCode} fieldKey="postalCode" keyboardType="numeric" />

        <View style={{ height: 32 }} />

        {/* Continue Button */}
        <View style={styles.continueRow}>
          <TouchableOpacity
            style={[styles.continueBtn, { backgroundColor: t.continueBg }]}
            activeOpacity={0.85}
            onPress={() =>
              navigation &&
              navigation.navigate('Payment', {
                cartItems,
                subtotal,
                shippingCost: SHIPPING,
                tax,
                total,
              })
            }
          >
            <Text style={[styles.continueBtnText, { color: t.continueText }]}>
              Continue to Payment
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Order Item Row ────────────────────────────────────────────────────────────
  function OrderItemRow({ item }: { item: CartItem }) {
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
          <View style={[styles.orderItemImage, { backgroundColor: item.bg ?? t.imageBg }]} />
        )}
        <View style={styles.orderItemDetails}>
          <Text style={[styles.orderItemTitle, { color: t.textPrimary }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.orderItemCategory, { color: t.textSecondary }]}>Women</Text>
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

  // ── Price Row ─────────────────────────────────────────────────────────────────
  function PriceRow({
    label,
    amount,
    isTotal = false,
  }: {
    label: string;
    amount: number;
    isTotal?: boolean;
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

  // ── Order Summary Card ────────────────────────────────────────────────────────
  function OrderSummaryCard() {
    return (
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={[styles.summaryTitle, { color: t.textPrimary }]}>Order Summary</Text>

        <View style={{ height: 24 }} />

        {cartItems.map((item) => (
          <OrderItemRow key={item.id} item={item} />
        ))}

        <View style={{ height: 24 }} />
        <View style={[styles.divider, { backgroundColor: t.divider }]} />
        <View style={{ height: 24 }} />

        <PriceRow label="Subtotal"      amount={subtotal} />
        <View style={{ height: 12 }} />
        <PriceRow label="Shipping"      amount={SHIPPING} />
        <View style={{ height: 12 }} />
        <PriceRow label="Estimated Tax" amount={tax}      />

        <View style={{ height: 24 }} />
        <View style={[styles.divider, { backgroundColor: t.divider }]} />
        <View style={{ height: 24 }} />

        <PriceRow label="Total" amount={total} isTotal />

        <View style={{ height: 24 }} />

        {/* Free Shipping Notice */}
        <View style={[styles.freeShippingBanner, { backgroundColor: t.inputBg }]}>
          <Ionicons name="checkmark-circle-outline" size={16} color="#00A63E" />
          <Text style={[styles.freeShippingText, { color: t.textSecondary }]}>
            Free shipping on orders over $500
          </Text>
        </View>
      </View>
    );
  }

  // ── RENDER ────────────────────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: t.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { backgroundColor: t.bg }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Breadcrumb />
        <View style={{ height: 32 }} />

        <StepIndicators />
        <View style={{ height: 32 }} />

        <ShippingCard />
        <View style={{ height: 32 }} />

        <OrderSummaryCard />
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight ?? 0),
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 32,
  },

  // Breadcrumb
  breadcrumb: { flexDirection: 'row', alignItems: 'center' },
  breadcrumbBack: { flexDirection: 'row', alignItems: 'center' },
  breadcrumbBackText: { fontSize: 16, marginLeft: 4 },
  breadcrumbSep: { fontSize: 14, marginHorizontal: 8 },
  breadcrumbCurrent: { fontSize: 16 },

  // Steps
  steps: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: { borderColor: '#D4AF37' },
  stepNumber: { fontSize: 16, fontWeight: '700' },
  stepNumberActive: { color: '#D4AF37' },
  stepLabel: { fontSize: 16, marginLeft: 8 },
  stepLabelActive: { color: '#D4AF37' },
  stepDivider: { width: 48, height: 1, marginHorizontal: 8 },

  // Card
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 3,
  },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { fontSize: 24, fontWeight: '700', marginLeft: 12 },

  // Field
  field: {},
  fieldLabel: { fontSize: 14, marginBottom: 8 },
  fieldInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    fontSize: 16,
  },

  // Continue
  continueRow: { alignItems: 'flex-end' },
  continueBtn: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  continueBtnText: { fontSize: 14 },

  // Summary
  summaryTitle: { fontSize: 20, fontWeight: '700' },

  // Order Item
  orderItem: { flexDirection: 'row', marginBottom: 16 },
  orderItemImage: { width: 64, height: 64, borderRadius: 10 },
  orderItemDetails: { flex: 1, marginLeft: 16 },
  orderItemTitle: { fontSize: 14, fontWeight: '700' },
  orderItemCategory: { fontSize: 12, marginTop: 4 },
  orderItemBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  orderItemQty:   { fontSize: 12 },
  orderItemTotal: { fontSize: 14 },

  // Price Row
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel:       { fontSize: 14 },
  priceAmount:      { fontSize: 14 },
  priceAmountTotal: { fontSize: 24, fontWeight: '700' },

  // Divider
  divider: { height: 1, width: '100%' },

  // Free Shipping
  freeShippingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  freeShippingText: { fontSize: 12 },
});
