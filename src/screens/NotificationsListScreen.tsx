import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import {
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

type FilterType = "all" | "unread";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: string;
  emoji: string; // replaces IconData
  iconBg: string;
  iconColor: string;
  hasImage: boolean; // replaces nullable image string
  actionLabel: string | null;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

// Emoji stand-ins for Flutter's IconData.
// Swap with react-native-vector-icons (MaterialIcons) for pixel-perfect icons:
//   local_shipping → 🚚, local_offer → 🏷️, favorite → ❤️, star → ⭐, waving_hand → 👋
const NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    title: "Order Delivered",
    message: "Your Velvet Evening Dress has been delivered successfully.",
    time: "2 hours ago",
    isRead: false,
    type: "order",
    emoji: "🚚",
    iconBg: "#DBEAFE",
    iconColor: "#155DFC",
    hasImage: true,
    actionLabel: "Rate Now",
  },
  {
    id: 2,
    title: "Flash Sale Alert! 🔥",
    message: "Get up to 60% off on Designer Handbags. Limited time only!",
    time: "4 hours ago",
    isRead: false,
    type: "promotion",
    emoji: "🏷️",
    iconBg: "rgba(212,175,55,0.2)",
    iconColor: "#D4AF37",
    hasImage: true,
    actionLabel: "Shop Now",
  },
  {
    id: 3,
    title: "Order Shipped",
    message:
      "Your Leather Crossbody Bag is on the way. Expected delivery: Tomorrow",
    time: "1 day ago",
    isRead: true,
    type: "order",
    emoji: "🚚",
    iconBg: "#DBEAFE",
    iconColor: "#155DFC",
    hasImage: true,
    actionLabel: "Track Order",
  },
  {
    id: 4,
    title: "Item Back in Stock",
    message: "Good news! The Gold Plated Necklace you liked is back in stock.",
    time: "2 days ago",
    isRead: true,
    type: "stock",
    emoji: "❤️",
    iconBg: "#FFE2E2",
    iconColor: "#E7000B",
    hasImage: true,
    actionLabel: "View Item",
  },
  {
    id: 5,
    title: "Exclusive Offer for You",
    message: "Enjoy 25% off on your next purchase. Use code: LUXE25",
    time: "3 days ago",
    isRead: true,
    type: "offer",
    emoji: "🏷️",
    iconBg: "rgba(212,175,55,0.2)",
    iconColor: "#D4AF37",
    hasImage: false,
    actionLabel: "Copy Code",
  },
  {
    id: 6,
    title: "Review Reminder",
    message: "How was your Classic Aviators? Share your thoughts!",
    time: "4 days ago",
    isRead: true,
    type: "review",
    emoji: "⭐",
    iconBg: "#FEF9C2",
    iconColor: "#D08700",
    hasImage: true,
    actionLabel: "Write Review",
  },
  {
    id: 7,
    title: "Welcome to LuxeWear!",
    message:
      "Discover premium fashion from top brands. Explore our collection.",
    time: "1 week ago",
    isRead: true,
    type: "welcome",
    emoji: "👋",
    iconBg: "#F3F4F6",
    iconColor: "#4A5565",
    hasImage: false,
    actionLabel: null,
  },
];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function NotificationsListScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
  const [notifications, setNotifications] =
    useState<Notification[]>(NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filteredNotifications =
    selectedFilter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <View
      style={[styles.root, { backgroundColor: isDark ? "#121212" : "#F8FAFC" }]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={isDark ? "#1E1E1E" : "#FFFFFF"}
      />

      {/* ── Gold decorative blur circle (background) ── */}
      <View
        style={[
          styles.decorCircle,
          {
            width: sw(439.45),
            height: sh(383.99),
            borderRadius: sw(439.45) / 2,
            top: -sh(250),
            left: 0,
          },
        ]}
        pointerEvents="none"
      />

      {/* ── Header (with SafeArea top) ── */}
      <View
        style={[
          styles.headerContainer,
          {
            backgroundColor: isDark
              ? "rgba(30,30,30,0.8)"
              : "rgba(255,255,255,0.8)",
            borderBottomColor: isDark ? "#2A2A2A" : "#E5E7EB",
            paddingBottom: sh(1.1),
          },
        ]}
      >
        <SafeAreaView>
          <View
            style={[
              styles.headerInner,
              {
                paddingHorizontal: sw(15.99),
                paddingTop: sh(15.99),
              },
            ]}
          >
            {/* ── Title row ── */}
            <View style={styles.titleRow}>
              {/* Back button + title */}
              <View style={styles.backAndTitle}>
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={[
                    styles.backButton,
                    {
                      width: sw(39.99),
                      height: sw(39.99),
                      borderRadius: sw(39.99) / 2,
                      backgroundColor: isDark ? "#2A2A2A" : "#F3F4F6",
                      borderColor: isDark ? "#404040" : "#E5E7EB",
                    },
                  ]}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text
                    style={{
                      fontSize: sw(18),
                      color: isDark ? "#FFFFFF" : "#4A5565",
                    }}
                  >
                    ←
                  </Text>
                </TouchableOpacity>

                <View style={{ width: sw(11.99) }} />

                <View>
                  <Text
                    style={[
                      styles.screenTitle,
                      {
                        fontSize: sw(20),
                        color: isDark ? "#FFFFFF" : "#101828",
                      },
                    ]}
                  >
                    Notifications
                  </Text>
                  <Text
                    style={[
                      styles.unreadSubtitle,
                      {
                        fontSize: sw(12),
                        color: isDark ? "#D1D5DB" : "#6A7282",
                      },
                    ]}
                  >
                    {unreadCount} unread notifications
                  </Text>
                </View>
              </View>

              {/* Mark all read */}
              <TouchableOpacity
                onPress={markAllAsRead}
                style={[
                  styles.markReadButton,
                  {
                    paddingHorizontal: sw(10),
                    paddingVertical: sh(6),
                    borderRadius: sw(8),
                  },
                ]}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: sw(14), color: "#D4AF37" }}>✓✓</Text>
                <View style={{ width: sw(6) }} />
                <Text style={[styles.markReadText, { fontSize: sw(14) }]}>
                  Mark all read
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: sh(15.99) }} />

            {/* ── Filter tabs ── */}
            <View style={styles.filterRow}>
              <FilterTab
                filter="all"
                label={`All (${notifications.length})`}
                selected={selectedFilter === "all"}
                onPress={() => setSelectedFilter("all")}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
              <View style={{ width: sw(7.99) }} />
              <FilterTab
                filter="unread"
                label={`Unread (${unreadCount})`}
                selected={selectedFilter === "unread"}
                onPress={() => setSelectedFilter("unread")}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>

            <View style={{ height: sh(15.99) }} />
          </View>
        </SafeAreaView>
      </View>

      {/* ── Notifications list ── */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(23.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
        {filteredNotifications.map((notification) => (
          <View key={notification.id} style={{ marginBottom: sh(11.99) }}>
            <NotificationCard
              notification={notification}
              sw={sw}
              sh={sh}
              isDark={isDark}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── FilterTab ────────────────────────────────────────────────────────────────

interface FilterTabProps {
  filter: FilterType;
  label: string;
  selected: boolean;
  onPress: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function FilterTab({
  label,
  selected,
  onPress,
  sw,
  sh,
  isDark,
}: FilterTabProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.filterTab,
        {
          paddingHorizontal: sw(15.99),
          paddingVertical: sh(8),
          borderRadius: 1000,
          backgroundColor: selected
            ? isDark
              ? "#FFFFFF"
              : "#101828"
            : isDark
              ? "#2A2A2A"
              : "#F3F4F6",
        },
      ]}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.filterTabText,
          {
            fontSize: sw(14),
            color: selected
              ? isDark
                ? "#101828"
                : "#FFFFFF"
              : isDark
                ? "#D1D5DB"
                : "#6A7282",
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── NotificationCard ─────────────────────────────────────────────────────────

interface NotificationCardProps {
  notification: Notification;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function NotificationCard({
  notification,
  sw,
  sh,
  isDark,
}: NotificationCardProps) {
  const {
    isRead,
    hasImage,
    title,
    message,
    time,
    actionLabel,
    emoji,
    iconBg,
    iconColor,
  } = notification;

  return (
    <View
      style={[
        styles.card,
        {
          padding: sw(17.09),
          borderRadius: sw(16),
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isRead
            ? isDark
              ? "#2A2A2A"
              : "#F3F4F6"
            : "rgba(212,175,55,0.3)",
        },
      ]}
    >
      <View style={styles.cardRow}>
        {/* ── Left: image+badge or icon-only ── */}
        {hasImage ? (
          <ImageWithBadge
            emoji={emoji}
            iconBg={iconBg}
            iconColor={iconColor}
            sw={sw}
            sh={sh}
          />
        ) : (
          <IconOnlyBadge emoji={emoji} iconBg={iconBg} sw={sw} />
        )}

        <View style={{ width: sw(11.99) }} />

        {/* ── Right: content ── */}
        <View style={styles.cardContent}>
          {/* Title + unread dot */}
          <View style={styles.titleDotRow}>
            <Text
              style={[
                styles.notifTitle,
                { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#101828" },
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
            {!isRead && (
              <View
                style={[
                  styles.unreadDot,
                  {
                    width: sw(7.99),
                    height: sw(7.99),
                    borderRadius: sw(7.99) / 2,
                  },
                ]}
              />
            )}
          </View>

          <View style={{ height: sh(3.99) }} />

          {/* Message */}
          <Text
            style={[
              styles.notifMessage,
              { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#4A5565" },
            ]}
            numberOfLines={2}
          >
            {message}
          </Text>

          <View style={{ height: sh(3.99) }} />

          {/* Time + action label */}
          <View style={styles.timeActionRow}>
            <View style={styles.timeRow}>
              <Text style={{ fontSize: sw(11), color: "#99A1AF" }}>🕐</Text>
              <View style={{ width: sw(4) }} />
              <Text style={[styles.timeText, { fontSize: sw(12) }]}>
                {time}
              </Text>
            </View>

            {actionLabel !== null && (
              <TouchableOpacity
                style={{
                  paddingHorizontal: sw(12),
                  paddingVertical: sh(6),
                  borderRadius: sw(8),
                }}
                activeOpacity={0.7}
                onPress={() => {}}
              >
                <Text style={[styles.actionLabel, { fontSize: sw(12) }]}>
                  {actionLabel}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── ImageWithBadge ───────────────────────────────────────────────────────────

function ImageWithBadge({
  emoji,
  iconBg,
  iconColor,
  sw,
  sh,
}: {
  emoji: string;
  iconBg: string;
  iconColor: string;
  sw: (v: number) => number;
  sh: (v: number) => number;
}) {
  return (
    <View
      style={{
        width: sw(56),
        height: sh(91.95),
        flexShrink: 0,
      }}
    >
      {/* Image placeholder (replace with <Image> when assets available) */}
      <View
        style={[
          styles.imagePlaceholder,
          {
            width: sw(56),
            height: sw(56),
            borderRadius: sw(14),
          },
        ]}
      >
        <Text style={{ fontSize: sw(22), color: "#99A1AF" }}>🖼️</Text>
      </View>

      {/* Icon badge overlaid at bottom-right */}
      <View
        style={[
          styles.imageBadge,
          {
            position: "absolute",
            left: sw(36),
            top: sh(71.95),
            width: sw(23.99),
            height: sw(23.99),
            borderRadius: sw(23.99) / 2,
            backgroundColor: iconBg,
          },
        ]}
      >
        <Text style={{ fontSize: sw(11), color: iconColor }}>{emoji}</Text>
      </View>
    </View>
  );
}

// ─── IconOnlyBadge ────────────────────────────────────────────────────────────

function IconOnlyBadge({
  emoji,
  iconBg,
  sw,
}: {
  emoji: string;
  iconBg: string;
  sw: (v: number) => number;
}) {
  return (
    <View
      style={[
        styles.iconOnlyBadge,
        {
          width: sw(56),
          height: sw(56),
          borderRadius: sw(14),
          backgroundColor: iconBg,
          flexShrink: 0,
        },
      ]}
    >
      <Text style={{ fontSize: sw(22) }}>{emoji}</Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  // Decorative background circle
  decorCircle: {
    position: "absolute",
    backgroundColor: "rgba(212,175,55,0.05)",
    zIndex: 0,
  },
  // Header
  headerContainer: {
    borderBottomWidth: 1.1,
    zIndex: 1,
  },
  headerInner: {},
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backAndTitle: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: {
    fontFamily: "Outfit",
    fontWeight: "700",
    lineHeight: 28,
  },
  unreadSubtitle: {
    fontFamily: "Outfit",
    fontWeight: "400",
    lineHeight: 16,
  },
  markReadButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  markReadText: {
    fontFamily: "Outfit",
    fontWeight: "500",
    color: "#D4AF37",
    lineHeight: 20,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterTab: {},
  filterTabText: {
    fontFamily: "Outfit",
    fontWeight: "600",
    lineHeight: 20,
  },
  // Notification card
  card: {
    borderWidth: 1.1,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardContent: {
    flex: 1,
  },
  titleDotRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notifTitle: {
    fontFamily: "Outfit",
    fontWeight: "700",
    lineHeight: 20,
    flex: 1,
    marginRight: 4,
  },
  unreadDot: {
    backgroundColor: "#D4AF37",
    flexShrink: 0,
  },
  notifMessage: {
    fontFamily: "Outfit",
    fontWeight: "400",
    lineHeight: 16,
  },
  timeActionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontFamily: "Outfit",
    fontWeight: "400",
    color: "#99A1AF",
    lineHeight: 16,
  },
  actionLabel: {
    fontFamily: "Outfit",
    fontWeight: "600",
    color: "#D4AF37",
    lineHeight: 16,
  },
  // Image with badge
  imagePlaceholder: {
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  imageBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  // Icon-only badge
  iconOnlyBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
});
