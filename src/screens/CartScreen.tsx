import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getCartItems } from "../services/cartService";
import { updateDoc, doc, deleteDoc} from "firebase/firestore";
import { db } from '../services/firebase';
import { auth } from '../services/firebase';
// ─── TYPES ────────────────────────────────────────────────────────────────────

export type CartItem = {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  bg?: string;
};

type CartScreenProps = {
  navigation?: {
    navigate: (screen: string, params?: object) => void;
    goBack: () => void;
  };
  route?: {
    params?: {
      cartItems?: CartItem[];
    };
  };
};

type Theme = {
  bg: string;
  card: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  qtyBg: string;
  qtyBorder: string;
  qtyBtnBg: string;
  imageBg: string;
  checkoutBg: string;
  checkoutText: string;
};

// ─── THEME ────────────────────────────────────────────────────────────────────

const getTheme = (isDark: boolean): Theme => ({
  bg:           isDark ? '#121212' : '#FFFFFF',
  card:         isDark ? '#1E1E1E' : '#FFFFFF',
  border:       isDark ? '#2A2A2A' : '#F3F4F6',
  textPrimary:  isDark ? '#F9FAFB' : '#111827',
  textSecondary:isDark ? '#9CA3AF' : '#6A7282',
  textMuted:    isDark ? '#9CA3AF' : '#99A1AF',
  qtyBg:        isDark ? '#1E1E1E' : '#F9FAFB',
  qtyBorder:    isDark ? '#2A2A2A' : '#F3F4F6',
  qtyBtnBg:     isDark ? '#2A2A2A' : '#FFFFFF',
  imageBg:      isDark ? '#2A2A2A' : '#F3F4F6',
  checkoutBg:   isDark ? '#F9FAFB' : '#111827',
  checkoutText: isDark ? '#111827' : '#FFFFFF',
});

// ─── DEFAULT ITEMS (shown when no cartItems passed) ───────────────────────────

const DEFAULT_ITEMS: CartItem[] = [
  { id: '1', title: 'Silk Scarf',      price: 45,  quantity: 1, bg: '#2a1e2a' },
  { id: '2', title: 'Leather Handbag', price: 890, quantity: 1, bg: '#1a2a1e' },
  { id: '3', title: 'Gold Plated',     price: 120, quantity: 2, bg: '#1e1a2a' },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function CartScreen({ navigation, route }: CartScreenProps) {
  const { isDark } = useTheme();
  const t = getTheme(isDark);

  const [items, setItems] = useState<CartItem[]>([]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
  const loadCart = async () => {
    try {
      const data = await getCartItems();
      setItems(data as CartItem[]);
      } catch (err) {
      console.log("Cart load error:", err);
    }
  };

  loadCart();
}, []);

  async function updateQuantity(id: string, delta: number) {
  const user = auth.currentUser;
  if (!user) return;

  const item = items.find((i) => i.id === id);
  if (!item) return;

  const newQty = Math.max(1, item.quantity + delta);

  const ref = doc(db, "users", user.uid, "cart", id);

  await updateDoc(ref, { quantity: newQty });

  setItems((prev) =>
    prev.map((item) =>
      item.id === id ? { ...item, quantity: newQty } : item
    )
  );
}

  async function removeItem(id: string) {
  const user = auth.currentUser;
  if (!user) return;

  const ref = doc(db, "users", user.uid, "cart", id);

  await deleteDoc(ref);

  setItems((prev) => prev.filter((item) => item.id !== id));
}

  // ── Header ──────────────────────────────────────────────────────────────────
  function Header() {
    return (
      <View style={[styles.header, { backgroundColor: t.bg, borderBottomColor: t.border }]}>
        <View style={styles.headerLeft}>
          <Ionicons name="cart-outline" size={20} color={t.textPrimary} />
          <Text style={[styles.headerTitle, { color: t.textPrimary }]}>Shopping Cart</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={[styles.itemCount, { color: t.textMuted }]}>{items.length} items</Text>
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => navigation && navigation.goBack()}
          >
            <Ionicons name="close" size={16} color={t.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ── Empty State ─────────────────────────────────────────────────────────────
  function EmptyCart() {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="cart-outline"
          size={64}
          color={isDark ? '#374151' : '#E5E7EB'}
        />
        <Text style={[styles.emptyTitle, { color: t.textSecondary }]}>
          Your cart is empty
        </Text>
        <TouchableOpacity
          style={[styles.continueShoppingBtn, { backgroundColor: t.checkoutBg }]}
          onPress={() => navigation && navigation.goBack()}
        >
          <Text style={[styles.continueShoppingText, { color: t.checkoutText }]}>
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Cart Item Row ────────────────────────────────────────────────────────────
  function CartItemRow({ item }: { item: CartItem }) {
    return (
      <View style={styles.cartItem}>
        {/* Image */}
        <Image
          source={{ uri: item.image }}
          style={styles.itemImage}
          resizeMode="cover"
        /> 
        {/* Details */}
        <View style={styles.itemDetails}>
          <View style={styles.itemTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: t.textPrimary }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[styles.itemPriceEach, { color: t.textSecondary }]}>
                ${item.price} each
              </Text>
            </View>
            <Text style={[styles.itemTotal, { color: t.textPrimary }]}>
              ${item.price * item.quantity}
            </Text>
          </View>

          {/* Quantity + Remove */}
          <View style={styles.itemBottomRow}>
            {/* Quantity Selector */}
            <View style={[styles.qtySelector, { backgroundColor: t.qtyBg, borderColor: t.qtyBorder }]}>
              <TouchableOpacity
                style={[styles.qtyBtn, { backgroundColor: t.qtyBtnBg }]}
                onPress={() => updateQuantity(item.id, -1)}
              >
                <Ionicons
                  name="remove"
                  size={12}
                  color={item.quantity > 1 ? t.textSecondary : '#4A556580'}
                />
              </TouchableOpacity>

              <Text style={[styles.qtyValue, { color: t.textPrimary }]}>
                {item.quantity}
              </Text>

              <TouchableOpacity
                style={[styles.qtyBtn, { backgroundColor: t.qtyBtnBg }]}
                onPress={() => updateQuantity(item.id, 1)}
              >
                <Ionicons name="add" size={12} color={t.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Remove */}
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => removeItem(item.id)}
            >
              <Ionicons name="trash-outline" size={14} color="#FB2C36" />
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // ── Checkout Footer ──────────────────────────────────────────────────────────
  function CheckoutFooter() {
    return (
      <View style={[styles.footer, { backgroundColor: t.bg, borderTopColor: t.border }]}>
        {/* Subtotal Row */}
        <View style={styles.subtotalRow}>
          <View>
            <Text style={[styles.subtotalLabel, { color: t.textPrimary }]}>Subtotal</Text>
            <Text style={[styles.subtotalNote, { color: t.textMuted }]}>
              Shipping and taxes calculated at checkout.
            </Text>
          </View>
          <Text style={[styles.subtotalAmount, { color: t.textPrimary }]}>
            ${subtotal.toFixed(0)}
          </Text>
        </View>

        {/* Checkout Button */}
        <TouchableOpacity
          style={[styles.checkoutBtn, { backgroundColor: t.checkoutBg }]}
          activeOpacity={0.85}
          onPress={() =>
            navigation &&
            navigation.navigate('Checkout', { cartItems: items, subtotal })
          }
        >
          <Text style={[styles.checkoutBtnText, { color: t.checkoutText }]}>
            Checkout
          </Text>
        </TouchableOpacity>

        {/* Continue Shopping */}
        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => navigation && navigation.goBack()}
        >
          <Text style={[styles.continueBtnText, { color: t.textSecondary }]}>
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── RENDER ───────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <Header />

      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {items.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </ScrollView>
          <CheckoutFooter />
        </>
      )}
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight ?? 0) },

  // Header
  header: {
    height: 64,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft:  { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', marginLeft: 12 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  itemCount:   { fontSize: 14 },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  // List
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },

  // Cart Item
  cartItem: {
    flexDirection: 'row',
    marginBottom: 24,
    height: 112,
  },
  itemImage: {
    width: 96,
    height: 112,
    borderRadius: 14,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitle:     { fontSize: 14, fontWeight: '700', marginBottom: 4, paddingRight: 8 },
  itemPriceEach: { fontSize: 14 },
  itemTotal:     { fontSize: 14, fontWeight: '700' },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Quantity Selector
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
    paddingHorizontal: 4,
    width: 100,
    justifyContent: 'space-between',
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  qtyValue: { fontSize: 14, fontWeight: '700', textAlign: 'center' },

  // Remove
  removeBtn: { flexDirection: 'row', alignItems: 'center' },
  removeText: { fontSize: 12, color: '#FB2C36', marginLeft: 4 },

  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  continueShoppingBtn: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 16,
  },
  continueShoppingText: { fontSize: 14 },

  // Footer
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.03,
    shadowRadius: 20,
    elevation: 8,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  subtotalLabel:  { fontSize: 14, fontWeight: '700' },
  subtotalNote:   { fontSize: 12, marginTop: 4 },
  subtotalAmount: { fontSize: 20, fontWeight: '700' },
  checkoutBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#E5E7EB',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 4,
    marginBottom: 10,
  },
  checkoutBtnText: { fontSize: 16 },
  continueBtn: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnText: { fontSize: 14 },
});