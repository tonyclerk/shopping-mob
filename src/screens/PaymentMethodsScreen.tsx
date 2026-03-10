import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  FlatList,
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

// react-native-linear-gradient is needed for card gradients.
// Install: yarn add react-native-linear-gradient
// Then uncomment the import below and replace the fallback <View> in CreditCard.
// import LinearGradient from 'react-native-linear-gradient';

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CardData {
  id: string;
  type: string;
  last4: string;
  cardHolder: string;
  expiry: string;
  isDefault: boolean;
  gradientColors: string[]; // replaces Flutter LinearGradient
  gradientStart: "topLeft" | "topCenter"; // tracks gradient direction
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const INITIAL_CARDS: CardData[] = [
  {
    id: "1",
    type: "Visa",
    last4: "4242",
    cardHolder: "Jane Doe",
    expiry: "12/25",
    isDefault: true,
    gradientColors: ["#101828", "#1E2939"],
    gradientStart: "topLeft",
  },
  {
    id: "2",
    type: "Mastercard",
    last4: "8899",
    cardHolder: "Jane Doe",
    expiry: "09/24",
    isDefault: false,
    gradientColors: ["#1E3A8A", "#172554"],
    gradientStart: "topCenter",
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function PaymentMethodsScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [cards, setCards] = useState<CardData[]>(INITIAL_CARDS);

  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddNew = () => {
    navigation.navigate("AddPayment");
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
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          {
            height: sh(65.08),
            paddingHorizontal: sw(15.99),
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#2A2A2A" : "#E5E7EB",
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
              backgroundColor: isDark ? "#2A2A2A" : "transparent",
            },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text
            style={{ fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" }}
          >
            ←
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text
          style={[
            styles.headerTitle,
            { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
          ]}
        >
          Payment Methods
        </Text>
      </View>

      {/* ── Scrollable content ── */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(23.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Cards carousel ── */}
        <View style={{ height: sh(176) }}>
          <FlatList
            horizontal
            data={cards}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ width: sw(15.99) }} />}
            renderItem={({ item: card }) => (
              <CreditCard card={card} sw={sw} sh={sh} />
            )}
          />
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Saved payment methods section ── */}
        <View
          style={[
            styles.savedCard,
            {
              padding: sw(21.1),
              borderRadius: sw(16),
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
            },
          ]}
        >
          {/* Section header */}
          <View style={styles.savedCardHeader}>
            <Text
              style={[
                styles.savedCardTitle,
                { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
              ]}
            >
              Saved Payment Methods
            </Text>
            <TouchableOpacity onPress={handleAddNew} activeOpacity={0.7}>
              <Text style={[styles.addNewText, { fontSize: sw(14) }]}>
                + Add New
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* Payment method items */}
          {cards.map((card, index) => (
            <View key={card.id}>
              <PaymentMethodItem
                card={card}
                onDelete={() => handleDeleteCard(card.id)}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
              {index < cards.length - 1 && (
                <View style={{ height: sh(15.99) }} />
              )}
            </View>
          ))}
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Security message ── */}
        <View
          style={[
            styles.securityBanner,
            {
              paddingLeft: sw(15.99),
              height: sh(51.97),
              borderRadius: sw(14),
              backgroundColor: isDark ? "#0A3A1F" : "#F0FDF4",
            },
          ]}
        >
          <Text
            style={{ fontSize: sw(18), color: isDark ? "#22C55E" : "#008236" }}
          >
            🔒
          </Text>
          <View style={{ width: sw(11.99) }} />
          <Text
            style={[
              styles.securityText,
              { fontSize: sw(12), color: isDark ? "#22C55E" : "#008236" },
            ]}
            numberOfLines={2}
          >
            Your payment information is securely encrypted and protected.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── CreditCard ───────────────────────────────────────────────────────────────

interface CreditCardProps {
  card: CardData;
  sw: (v: number) => number;
  sh: (v: number) => number;
}

function CreditCard({ card, sw, sh }: CreditCardProps) {
  // Fallback: solid color from first gradient stop.
  // For true gradient, replace outer View with:
  //   <LinearGradient colors={card.gradientColors} start={{x:0,y:0}} end={{x:1,y:1}} style={...}>
  return (
    <View
      style={[
        styles.creditCard,
        {
          width: sw(287.99),
          height: sh(176),
          borderRadius: sw(16),
          backgroundColor: card.gradientColors[0], // fallback until LinearGradient installed
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 25,
          shadowOffset: { width: 0, height: 20 },
          elevation: 8,
        },
      ]}
    >
      {/* Decorative circle */}
      <View
        style={[
          styles.cardDecorCircle,
          {
            width: sw(127.98),
            height: sw(127.98),
            borderRadius: sw(127.98) / 2,
            right: -sw(40),
            top: -sw(40),
          },
        ]}
      />

      {/* Card content */}
      <View style={[styles.cardContent, { padding: sw(23.99) }]}>
        {/* Top row: card icon + DEFAULT badge */}
        <View style={styles.cardTopRow}>
          <Text style={{ fontSize: sw(28), color: "rgba(255,255,255,0.8)" }}>
            💳
          </Text>
          {card.isDefault && (
            <View
              style={[
                styles.defaultBadge,
                {
                  paddingHorizontal: sw(7.99),
                  paddingVertical: sh(1.99),
                  borderRadius: sw(4),
                },
              ]}
            >
              <Text style={[styles.defaultBadgeText, { fontSize: sw(10) }]}>
                DEFAULT
              </Text>
            </View>
          )}
        </View>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* Masked card number */}
        <Text
          style={[styles.cardNumber, { fontSize: sw(24), letterSpacing: 2.4 }]}
        >
          {`•••• •••• •••• ${card.last4}`}
        </Text>

        <View style={{ height: sh(3.99) }} />

        {/* Card holder + expiry row */}
        <View style={styles.cardBottomRow}>
          <View>
            <Text style={[styles.cardLabel, { fontSize: sw(10) }]}>
              CARD HOLDER
            </Text>
            <View style={{ height: sh(2) }} />
            <Text
              style={[
                styles.cardValue,
                { fontSize: sw(16), letterSpacing: 0.4 },
              ]}
            >
              {card.cardHolder}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.cardLabel, { fontSize: sw(10) }]}>
              EXPIRES
            </Text>
            <View style={{ height: sh(2) }} />
            <Text
              style={[
                styles.cardValue,
                { fontSize: sw(16), letterSpacing: 0.4 },
              ]}
            >
              {card.expiry}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── PaymentMethodItem ────────────────────────────────────────────────────────

interface PaymentMethodItemProps {
  card: CardData;
  onDelete: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function PaymentMethodItem({
  card,
  onDelete,
  sw,
  sh,
  isDark,
}: PaymentMethodItemProps) {
  return (
    <View
      style={[
        styles.paymentItem,
        {
          height: sh(63.98),
          paddingHorizontal: sw(11.99),
          borderRadius: sw(14),
        },
      ]}
    >
      <View style={styles.paymentItemLeft}>
        {/* Card type icon */}
        <View
          style={[
            styles.cardIconBox,
            {
              width: sw(39.99),
              height: sw(39.99),
              borderRadius: sw(10),
              backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
            },
          ]}
        >
          <Text
            style={{ fontSize: sw(18), color: isDark ? "#D1D5DB" : "#4A5565" }}
          >
            💳
          </Text>
        </View>

        <View style={{ width: sw(11.99) }} />

        {/* Card info */}
        <View>
          <Text
            style={[
              styles.paymentCardName,
              { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            {card.type} ending in {card.last4}
          </Text>
          <Text
            style={[
              styles.paymentCardExpiry,
              { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
            ]}
          >
            Expires {card.expiry}
          </Text>
        </View>
      </View>

      {/* Delete button — invisible by default, matching Flutter's opacity: 0 */}
      <TouchableOpacity
        onPress={onDelete}
        style={{ opacity: 0 }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text
          style={{ fontSize: sw(16), color: isDark ? "#D1D5DB" : "#99A1AF" }}
        >
          🗑️
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1.1,
  },
  backButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 28,
  },
  // Credit card
  creditCard: {
    overflow: "hidden",
  },
  cardDecorCircle: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  defaultBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  defaultBadgeText: {
    fontFamily: "Inter",
    fontWeight: "700",
    color: "#FFFFFF",
    lineHeight: 15,
  },
  cardNumber: {
    fontFamily: "Courier New", // closest to Consolas in RN
    fontWeight: "400",
    color: "#FFFFFF",
    lineHeight: 32,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  cardLabel: {
    fontFamily: "Inter",
    fontWeight: "400",
    color: "rgba(255,255,255,0.6)",
    lineHeight: 15,
  },
  cardValue: {
    fontFamily: "Inter",
    fontWeight: "400",
    color: "#FFFFFF",
    lineHeight: 24,
  },
  // Saved methods card
  savedCard: {
    borderWidth: 1.1,
  },
  savedCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  savedCardTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
    flex: 1,
    marginRight: 8,
  },
  addNewText: {
    fontFamily: "Inter",
    fontWeight: "400",
    color: "#D4AF37",
    lineHeight: 20,
  },
  // Payment method item
  paymentItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  paymentItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardIconBox: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  paymentCardName: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
  },
  paymentCardExpiry: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
  },
  // Security banner
  securityBanner: {
    flexDirection: "row",
    alignItems: "center",
  },
  securityText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
    flex: 1,
  },
});

// default export for compatibility
export default PaymentMethodsScreen;
