import { useNavigation } from "@react-navigation/native";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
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
import { auth, db } from "../services/firebase";

type FilterType = "all" | "unread";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  type: string;
  emoji: string;
  iconBg: string;
  iconColor: string;
  hasImage: boolean;
  actionLabel: string | null;
}

const STATIC_NOTIFICATIONS: Notification[] = [
  {
    id: 1001,
    title: "Flash Sale Alert! Fire",
    message: "Get up to 60% off on Designer Handbags. Limited time only!",
    time: "4 hours ago",
    isRead: false,
    type: "promotion",
    emoji: "🏷️",
    iconBg: "rgba(212,175,55,0.2)",
    iconColor: "#D4AF37",
    hasImage: false,
    actionLabel: "Shop Now",
  },
  {
    id: 1002,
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
];

function normalizeStatus(status: string): string {
  const value = status.trim().toLowerCase();
  if (value === "pending") return "Processing";
  if (value === "accepted") return "Processing";
  if (value === "placed") return "Placed";
  if (value === "delivered") return "Delivered";
  if (value === "shipped") return "Shipped";
  if (value === "cancelled" || value === "canceled") return "Cancelled";
  if (value === "processing") return "Processing";
  return "Processing";
}

function formatRelativeTime(date?: Date): string {
  if (!date) return "Recently";

  const diffMs = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.floor(diffMs / (1000 * 60)));
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks === 1 ? "" : "s"} ago`;
}

function getOrderActionLabel(status: string): string {
  if (status === "Delivered") return "Rate Now";
  if (status === "Shipped") return "Track Order";
  return "View Order";
}

async function fetchOrderNotifications(): Promise<Notification[]> {
  const user = auth.currentUser;
  if (!user) {
    return [];
  }

  const ordersRef = query(
    collection(db, "users", user.uid, "orders"),
    orderBy("createdAt", "desc"),
  );
  const snapshot = await getDocs(ordersRef);

  return snapshot.docs.map((docSnapshot, index) => {
    const raw: any = docSnapshot.data();
    const status = normalizeStatus(String(raw.status ?? "processing"));
    const firstItem = Array.isArray(raw.items) ? raw.items[0] : undefined;
    const productTitle = String(
      firstItem?.title ?? firstItem?.name ?? "your order",
    ).trim();
    const activityDate = raw.updatedAt?.toDate?.() ?? raw.createdAt?.toDate?.();

    return {
      id: index + 1,
      title: `Order ${status}`,
      message:
        status === "Delivered"
          ? `Your ${productTitle} has been delivered successfully.`
          : status === "Shipped"
            ? `Your ${productTitle} is on the way.`
            : `Your ${productTitle} is now ${status.toLowerCase()}.`,
      time: formatRelativeTime(activityDate),
      isRead: index > 1,
      type: "order",
      emoji: "🚚",
      iconBg: "#DBEAFE",
      iconColor: "#155DFC",
      hasImage: false,
      actionLabel: getOrderActionLabel(status),
    };
  });
}

export function NotificationsListScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
  const [notifications, setNotifications] =
    useState<Notification[]>(STATIC_NOTIFICATIONS);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const orderNotifications = await fetchOrderNotifications();
        setNotifications([...orderNotifications, ...STATIC_NOTIFICATIONS]);
      } catch (error) {
        console.log(error);
        setNotifications(STATIC_NOTIFICATIONS);
      }
    };

    loadNotifications();
  }, []);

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
            <View style={styles.titleRow}>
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

            <View style={styles.filterRow}>
              <FilterTab
                label={`All (${notifications.length})`}
                selected={selectedFilter === "all"}
                onPress={() => setSelectedFilter("all")}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
              <View style={{ width: sw(7.99) }} />
              <FilterTab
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

interface FilterTabProps {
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
  const { isRead, title, message, time, actionLabel, emoji, iconBg } =
    notification;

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

        <View style={{ width: sw(11.99) }} />

        <View style={styles.cardContent}>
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
            {!isRead ? (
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
            ) : null}
          </View>

          <View style={{ height: sh(3.99) }} />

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

          <View style={styles.timeActionRow}>
            <View style={styles.timeRow}>
              <Text style={{ fontSize: sw(11), color: "#99A1AF" }}>🕐</Text>
              <View style={{ width: sw(4) }} />
              <Text style={[styles.timeText, { fontSize: sw(12) }]}>
                {time}
              </Text>
            </View>

            {actionLabel ? (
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
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  decorCircle: {
    position: "absolute",
    backgroundColor: "rgba(212,175,55,0.05)",
    zIndex: 0,
  },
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
  iconOnlyBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
});
