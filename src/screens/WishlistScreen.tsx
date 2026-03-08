import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  StatusBar,
  ToastAndroid,
  Platform,
  Alert,
} from 'react-native';

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

interface WishlistItem {
  id: string;
  image: string;
  title: string;
  category: string;
  price: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const INITIAL_ITEMS: WishlistItem[] = [
  {
    id: '1',
    image: 'golden_silk_evening_dress.jpg',
    title: 'Golden Silk Evening Dress',
    category: 'Women',
    price: '$250',
  },
  {
    id: '2',
    image: 'luxury_gold_chronograph.jpg',
    title: 'Luxury Gold Chronograph',
    category: 'Accessories',
    price: '$599',
  },
  {
    id: '3',
    image: 'silk_heritage_scarf.jpg',
    title: 'Silk Heritage Scarf',
    category: 'Accessories',
    price: '$180',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Mirrors Flutter's ScaffoldMessenger.showSnackBar
const showToast = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('', message);
  }
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export function WishlistScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  // Mirrors Flutter's final List<Map<String, dynamic>> wishlistItems + setState remove
  const [items, setItems] = useState<WishlistItem[]>(INITIAL_ITEMS);

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddToCart = (item: WishlistItem) => {
    showToast(`${item.title} added to cart`);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F8FAFC' }]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? '#1E1E1E' : '#FFFFFF'}
      />

      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          {
            height: sh(65),
            paddingHorizontal: sw(15.99),
            backgroundColor: isDark ? 'rgba(30,30,30,0.8)' : 'rgba(255,255,255,0.8)',
            borderBottomColor: isDark ? '#2A2A2A' : '#E5E7EB',
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => { /* navigation.goBack() */ }}
          style={[
            styles.backButton,
            {
              width: sw(35.98),
              height: sw(35.98),
              borderRadius: sw(35.98) / 2,
              backgroundColor: isDark ? '#2A2A2A' : 'transparent',
            },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: sw(16), color: isDark ? '#FFFFFF' : '#111827' }}>←</Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text style={[styles.headerTitle, { fontSize: sw(20), color: isDark ? '#FFFFFF' : '#111827' }]}>
          Wishlist
        </Text>
      </View>

      {/* ── Scrollable wishlist cards ── */}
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
    </SafeAreaView>
  );
}

// ─── WishlistCard ─────────────────────────────────────────────────────────────

interface WishlistCardProps {
  item: WishlistItem;
  onRemove: () => void;
  onAddToCart: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function WishlistCard({ item, onRemove, onAddToCart, sw, sh, isDark }: WishlistCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: sw(16),
          backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
          borderColor: isDark ? '#2A2A2A' : '#F3F4F6',
          maxHeight: sh(425.1),
          ...(isDark
            ? {}
            : {
                shadowColor: '#000',
                shadowOpacity: 0.1,
                shadowRadius: 3,
                shadowOffset: { width: 0, height: 1 },
                elevation: 2,
              }),
        },
      ]}
    >
      {/* ── Image area ── */}
      <View
        style={[
          styles.imageContainer,
          {
            height: sh(303.95),
            borderTopLeftRadius: sw(16),
            borderTopRightRadius: sw(16),
            backgroundColor: isDark ? '#2A2A2A' : '#F3F4F6',
          },
        ]}
      >
        {/* Product image placeholder — replace with <Image source={{ uri: item.image }} /> */}
        <Text style={{ fontSize: sw(72), opacity: 0.4 }}>🖼️</Text>

        {/* Remove (×) button — top-right, absolutely positioned */}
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
              backgroundColor: isDark ? 'rgba(30,30,30,0.8)' : 'rgba(255,255,255,0.8)',
            },
          ]}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Text style={{ fontSize: sw(13), color: isDark ? '#D1D5DB' : '#99A1AF' }}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* ── Product details ── */}
      <View style={[styles.detailsContainer, { padding: sw(15.99) }]}>
        {/* Title */}
        <Text
          style={[styles.itemTitle, { fontSize: sw(18), color: isDark ? '#FFFFFF' : '#111827' }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>

        {/* Category */}
        <Text style={[styles.itemCategory, { fontSize: sw(12), color: isDark ? '#D1D5DB' : '#6A7282' }]}>
          {item.category}
        </Text>

        <View style={{ height: sh(8) }} />

        {/* Price + Add to cart row */}
        <View style={styles.priceRow}>
          <Text style={[styles.itemPrice, { fontSize: sw(16), color: isDark ? '#FFFFFF' : '#111827' }]}>
            {item.price}
          </Text>

          {/* Add to cart pill button */}
          <TouchableOpacity
            onPress={onAddToCart}
            style={[
              styles.addButton,
              {
                width: sw(70.47),
                height: sh(31.99),
                borderRadius: 1000,
                backgroundColor: isDark ? '#FFFFFF' : '#111827',
              },
            ]}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: sw(14), color: isDark ? '#111827' : '#FFFFFF' }}>🛍️</Text>
            <View style={{ width: sw(4) }} />
            <Text style={[styles.addButtonText, { fontSize: sw(12), color: isDark ? '#111827' : '#FFFFFF' }]}>
              Add
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.1,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    lineHeight: 28,
  },
  // Card
  card: {
    borderWidth: 1.1,
    overflow: 'hidden',
  },
  // Image area
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  removeButton: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Details
  detailsContainer: {},
  itemTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    lineHeight: 25,
  },
  itemCategory: {
    fontFamily: 'Inter',
    fontWeight: '400',
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemPrice: {
    fontFamily: 'Inter',
    fontWeight: '700',
    lineHeight: 24,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontFamily: 'Inter',
    fontWeight: '400',
    lineHeight: 16,
  },
});

// default export for compatibility
export default WishlistScreen;