import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "../context/ThemeContext";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { auth, db } from "../services/firebase";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type ProfileScreenProps = NativeStackScreenProps<RootStackParamList, "Profile">;

type OptionCardProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  subtitle: string;
  badge?: string;
  onTap: () => void;
};

// ─── THEME ────────────────────────────────────────────────────────────────────

type Theme = {
  bg: string;
  card: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  iconBg: string;
  iconColor: string;
  divider: string;
  statsBg: string;
  statsBorder: string;
};

const getTheme = (isDark: boolean): Theme => ({
  bg: isDark ? "#121212" : "#F8FAFC",
  card: isDark ? "#1E1E1E" : "#FFFFFF",
  cardBorder: isDark ? "#2A2A2A" : "#F3F4F6",
  textPrimary: isDark ? "#F9FAFB" : "#111827",
  textSecondary: isDark ? "#9CA3AF" : "#6A7282",
  textMuted: isDark ? "#6B7280" : "#99A1AF",
  iconBg: isDark ? "#2A2A2A" : "#F9FAFB",
  iconColor: isDark ? "#D1D5DB" : "#4A5565",
  divider: isDark ? "#374151" : "#E5E7EB",
  statsBg: isDark ? "#1E1E1E" : "#F9FAFB",
  statsBorder: isDark ? "#2A2A2A" : "#E4E4E4",
});

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { isDark } = useTheme();
  const t = getTheme(isDark);
  const user = auth.currentUser;
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, activeOrders: 0 });
  const displayName = user?.displayName ?? "Guest";
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).getFullYear()
    : "—";

  // ── Stat Item ───────────────────────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      if (!user) {
        if (isMounted) {
          setStats({ orders: 0, wishlist: 0, activeOrders: 0 });
        }
        return;
      }

      try {
        const [ordersSnapshot, wishlistSnapshot] = await Promise.all([
          getDocs(collection(db, "users", user.uid, "orders")),
          getDocs(collection(db, "users", user.uid, "wishlist")),
        ]);

        const activeOrders = ordersSnapshot.docs.filter((docSnapshot) => {
          const raw: any = docSnapshot.data();
          const status = String(raw?.status ?? "").trim().toLowerCase();

          return (
            status !== "delivered" &&
            status !== "cancelled" &&
            status !== "canceled"
          );
        }).length;

        if (isMounted) {
          setStats({
            orders: ordersSnapshot.size,
            wishlist: wishlistSnapshot.size,
            activeOrders,
          });
        }
      } catch (error) {
        console.log("Failed to load profile stats:", error);
      }
    };

    loadStats();

    return () => {
      isMounted = false;
    };
  }, [user]);

  function StatItem({ value, label }: { value: string; label: string }) {
    return (
      <View style={styles.statItem}>
        <Text style={[styles.statValue, { color: t.textPrimary }]}>
          {value}
        </Text>
        <Text style={[styles.statLabel, { color: t.textSecondary }]}>
          {label}
        </Text>
      </View>
    );
  }

  // ── Header ──────────────────────────────────────────────────────────────────
  function Header() {
    return (
      <View style={[styles.header, { backgroundColor: t.card }]}>
        {/* Back Button */}
        <TouchableOpacity
          style={[
            styles.backBtn,
            {
              backgroundColor: isDark
                ? "rgba(255,255,255,0.2)"
                : "rgba(255,255,255,0.7)",
            },
          ]}
          onPress={() => navigation && navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={16}
            color={isDark ? "#FFFFFF" : "#000000"}
          />
        </TouchableOpacity>

        {/* Avatar */}
        <View style={styles.avatarWrapper}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: isDark ? "#2A2A2A" : "#D1D5DB" },
            ]}
          >
            <Ionicons
              name="person"
              size={48}
              color={isDark ? "#9CA3AF" : "#6B7280"}
            />
          </View>
          <TouchableOpacity
            style={[
              styles.editBtn,
              { backgroundColor: isDark ? "#F9FAFB" : "#111827" },
            ]}
          >
            <Ionicons
              name="add"
              size={14}
              color={isDark ? "#111827" : "#FFFFFF"}
            />
          </TouchableOpacity>
        </View>

        {/* Name */}
        <Text style={[styles.name, { color: t.textPrimary }]}>
          {displayName}
        </Text>
        <Text style={[styles.memberSince, { color: t.textMuted }]}>
          Member since {memberSince}
        </Text>

        {/* Stats */}
        <View
          style={[
            styles.statsBox,
            { backgroundColor: t.statsBg, borderColor: t.statsBorder },
          ]}
        >
          <StatItem value={String(stats.orders)} label="ORDERS" />
          <View style={[styles.statDivider, { backgroundColor: t.divider }]} />
          <StatItem value={String(stats.wishlist)} label="WISHLIST" />
          <View style={[styles.statDivider, { backgroundColor: t.divider }]} />
          <StatItem value="2" label="REVIEWS" />
        </View>
      </View>
    );
  }

  // ── Option Card ─────────────────────────────────────────────────────────────
  function OptionCard({
    icon,
    title,
    subtitle,
    badge,
    onTap,
  }: OptionCardProps) {
    return (
      <TouchableOpacity
        style={[
          styles.optionCard,
          { backgroundColor: t.card, borderColor: t.cardBorder },
        ]}
        onPress={onTap}
        activeOpacity={0.85}
      >
        {/* Icon */}
        <View style={[styles.optionIcon, { backgroundColor: t.iconBg }]}>
          <Ionicons name={icon} size={20} color={t.iconColor} />
        </View>

        {/* Text */}
        <View style={styles.optionText}>
          <View style={styles.optionTitleRow}>
            <Text style={[styles.optionTitle, { color: t.textPrimary }]}>
              {title}
            </Text>
            {badge ? (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: isDark ? "#7F1D1D" : "#FEF2F2",
                    borderColor: isDark ? "#991B1B" : "#FFE2E2",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: isDark ? "#FCA5A5" : "#FB2C36" },
                  ]}
                >
                  {badge}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.optionSubtitle, { color: t.textSecondary }]}>
            {subtitle}
          </Text>
        </View>

        {/* Arrow */}
        <Ionicons
          name="chevron-forward"
          size={20}
          color={isDark ? "#6B7280" : "#D1D5DC"}
        />
      </TouchableOpacity>
    );
  }

  // ── Section Label ───────────────────────────────────────────────────────────
  function SectionLabel({ title }: { title: string }) {
    return (
      <Text style={[styles.sectionLabel, { color: t.textMuted }]}>{title}</Text>
    );
  }

  // ── RENDER ──────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Header />

        <View style={styles.content}>
          {/* ACCOUNT Section */}
          <SectionLabel title="ACCOUNT" />
          <View style={{ height: 16 }} />

          <OptionCard
            icon="bag-outline"
            title="My Orders"
            subtitle="Track & manage orders"
            badge={
              stats.activeOrders > 0 ? `${stats.activeOrders} Active` : undefined
            }
            onTap={() => navigation && navigation.navigate("MyOrders")}
          />
          <View style={{ height: 12 }} />
          <OptionCard
            icon="heart-outline"
            title="Wishlist"
            subtitle="Your favorite styles"
            onTap={() => navigation && navigation.navigate("Wishlist")}
          />
          <View style={{ height: 12 }} />
          <OptionCard
            icon="location-outline"
            title="Addresses"
            subtitle="Delivery locations"
            onTap={() => navigation && navigation.navigate("Addresses")}
          />
          <View style={{ height: 12 }} />
          <OptionCard
            icon="card-outline"
            title="Payment Methods"
            subtitle="Cards & billing"
            onTap={() => navigation && navigation.navigate("PaymentMethods")}
          />

          <View style={{ height: 32 }} />

          {/* GENERAL Section */}
          <SectionLabel title="GENERAL" />
          <View style={{ height: 16 }} />

          <OptionCard
            icon="notifications-outline"
            title="Notifications"
            subtitle="Offers & updates"
            onTap={() => navigation && navigation.navigate("Notifications")}
          />
          <View style={{ height: 12 }} />
          <OptionCard
            icon="settings-outline"
            title="Preferences"
            subtitle="App settings"
            onTap={() => navigation && navigation.navigate("Preferences")}
          />
          <View style={{ height: 12 }} />
          <OptionCard
            icon="help-circle-outline"
            title="Help & Support"
            subtitle="24/7 Customer care"
            onTap={() => navigation && navigation.navigate("HelpSupport")}
          />

          <View style={{ height: 32 }} />

          {/* Sign Out */}
          <TouchableOpacity style={styles.signOutBtn} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={20} color="#FB2C36" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />

          {/* Version */}
          <Text style={[styles.version, { color: t.textMuted }]}>
            Version 2.4.0 • LuxeWear Inc.
          </Text>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Header
  header: {
    paddingTop:
      Platform.OS === "ios" ? 60 : (StatusBar.currentHeight ?? 24) + 16,
    paddingBottom: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    shadowColor: "#E5E7EB",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 25,
    elevation: 8,
  },
  backBtn: {
    position: "absolute",
    left: 20,
    top: Platform.OS === "ios" ? 60 : (StatusBar.currentHeight ?? 24) + 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 16,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 50,
    elevation: 10,
  },
  editBtn: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  name: {
    fontSize: 30,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },

  // Stats
  statsBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    width: "100%",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  statLabel: {
    fontSize: 12,
    letterSpacing: 0.3,
    textAlign: "center",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 44,
  },

  // Content
  content: {
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1.4,
    paddingHorizontal: 8,
  },

  // Option Card
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  optionText: {
    flex: 1,
    marginLeft: 16,
  },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  optionSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  badge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "400",
  },

  // Sign Out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#FFE2E2",
    borderRadius: 16,
    height: 58,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FB2C36",
    marginLeft: 8,
  },

  // Version
  version: {
    fontSize: 12,
    textAlign: "center",
  },
});
