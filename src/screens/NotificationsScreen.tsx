import React, { useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import {
  Animated,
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

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

interface NotificationItemConfig {
  key: string;
  emoji: string;
  iconBg: { dark: string; light: string };
  iconColor: { dark: string; light: string };
  title: string;
  subtitle: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const PUSH_ITEMS: NotificationItemConfig[] = [
  {
    key: "orderStatus",
    emoji: "🚚",
    iconBg: { dark: "#1E3A5F", light: "#EFF6FF" },
    iconColor: { dark: "#60A5FA", light: "#155DFC" },
    title: "Order Status",
    subtitle: "Get updates when your order status changes",
  },
  {
    key: "promotions",
    emoji: "🏷️",
    iconBg: { dark: "#3F2F0A", light: "#FEFCE8" },
    iconColor: { dark: "#F59E0B", light: "#D08700" },
    title: "Promotions & Offers",
    subtitle: "Receive special offers and discounts",
  },
  {
    key: "newArrivals",
    emoji: "🛍️",
    iconBg: { dark: "#3B2952", light: "#FAF5FF" },
    iconColor: { dark: "#C084FC", light: "#9810FA" },
    title: "New Arrivals",
    subtitle: "Be the first to know about new collections",
  },
];

const EMAIL_ITEMS: NotificationItemConfig[] = [
  {
    key: "newsletter",
    emoji: "✉️",
    iconBg: { dark: "#2A2A2A", light: "#F9FAFB" },
    iconColor: { dark: "#D1D5DB", light: "#4A5565" },
    title: "Newsletter",
    subtitle: "Weekly digest of trends and news",
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  // Toggle states — keyed by item key string
  const [toggles, setToggles] = React.useState<Record<string, boolean>>({
    orderStatus: true,
    promotions: true,
    newArrivals: false,
    newsletter: true,
  });

  const handleToggle = (key: string) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const cardStyle = (extraStyle?: object) => [
    styles.card,
    {
      padding: sw(25.09),
      borderRadius: sw(16),
      backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
      borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
      ...(isDark
        ? {}
        : {
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 2,
          }),
      ...extraStyle,
    },
  ];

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
          Notifications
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
        {/* ── Push Notifications card ── */}
        <View style={cardStyle()}>
          <Text
            style={[
              styles.sectionTitle,
              { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            Push Notifications
          </Text>

          {PUSH_ITEMS.map((item, index) => (
            <View key={item.key}>
              <View style={{ height: sh(23.99) }} />
              <NotificationRow
                config={item}
                value={toggles[item.key]}
                onToggle={() => handleToggle(item.key)}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
          ))}
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Email Preferences card ── */}
        <View style={cardStyle()}>
          <Text
            style={[
              styles.sectionTitle,
              { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            Email Preferences
          </Text>

          {EMAIL_ITEMS.map((item) => (
            <View key={item.key}>
              <View style={{ height: sh(23.99) }} />
              <NotificationRow
                config={item}
                value={toggles[item.key]}
                onToggle={() => handleToggle(item.key)}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── NotificationRow ──────────────────────────────────────────────────────────

interface NotificationRowProps {
  config: NotificationItemConfig;
  value: boolean;
  onToggle: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function NotificationRow({
  config,
  value,
  onToggle,
  sw,
  sh,
  isDark,
}: NotificationRowProps) {
  const { emoji, iconBg, iconColor, title, subtitle } = config;

  // Animated toggle thumb
  const animValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  const handlePress = () => {
    Animated.timing(animValue, {
      toValue: value ? 0 : 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
    onToggle();
  };

  const thumbTranslate = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, sw(31.99) - sw(15.99) - 2],
  });

  const trackColor = value
    ? isDark
      ? "#FFFFFF"
      : "#030213"
    : isDark
      ? "#404040"
      : "#CBCED4";

  const thumbColor = isDark ? (value ? "#030213" : "#2A2A2A") : "#FFFFFF";

  return (
    <View style={styles.notifRow}>
      {/* Left: icon + text */}
      <View style={styles.notifLeft}>
        {/* Icon circle */}
        <View
          style={[
            styles.iconCircle,
            {
              width: sw(39.99),
              height: sw(39.99),
              borderRadius: sw(39.99) / 2,
              backgroundColor: isDark ? iconBg.dark : iconBg.light,
            },
          ]}
        >
          <Text
            style={{
              fontSize: sw(18),
              color: isDark ? iconColor.dark : iconColor.light,
            }}
          >
            {emoji}
          </Text>
        </View>

        <View style={{ width: sw(15.99) }} />

        {/* Title + subtitle */}
        <View style={styles.notifTextBlock}>
          <Text
            style={[
              styles.notifTitle,
              { fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.notifSubtitle,
              { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#6A7282" },
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </View>

      {/* Right: animated toggle */}
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <View
          style={[
            styles.toggleTrack,
            {
              width: sw(31.99),
              height: sh(18.4),
              borderRadius: 1000,
              backgroundColor: trackColor,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.toggleThumb,
              {
                width: sw(15.99),
                height: sw(15.99),
                borderRadius: sw(15.99) / 2,
                backgroundColor: thumbColor,
                transform: [{ translateX: thumbTranslate }],
              },
            ]}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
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
  // Card
  card: {
    borderWidth: 1.1,
  },
  sectionTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
  },
  // Notification row
  notifRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notifLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  iconCircle: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  notifTextBlock: {
    flex: 1,
  },
  notifTitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 24,
  },
  notifSubtitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
  },
  // Toggle
  toggleTrack: {
    justifyContent: "center",
    flexShrink: 0,
  },
  toggleThumb: {
    position: "absolute",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});
