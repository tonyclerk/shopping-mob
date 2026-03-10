import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useTheme } from "../context/ThemeContext";

type Props = {
  navigation?: { goBack: () => void };
};

const SECTIONS = [
  {
    title: "1. Collection of Information",
    content:
      "We may collect information about you in a variety of ways. The information we may collect via the Application depends on the content and materials you use, and includes:",
    subsections: [
      {
        title: "Personal Data:",
        content:
          "Demographic and other personally identifiable information (such as your name and email address) that you voluntarily give to us when choosing to participate in various activities related to the Application.",
      },
      {
        title: "Derivative Data:",
        content:
          "Information our servers automatically collect when you access the Application, such as your native actions that are integral to the Application.",
      },
      {
        title: "Financial Data:",
        content:
          "Financial information, such as data related to your payment method (e.g. valid credit card number, card brand, expiration date) that we may collect when you purchase, order, return, exchange, or request information about our services from the Application.",
      },
    ],
  },
  {
    title: "2. Use of Your Information",
    content:
      "Having accurate information about you permits us to provide you with a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Application to:",
    bullets: [
      "Create and manage your account.",
      "Process your payments and refunds.",
      "Email you regarding your account or order.",
      "Fulfill and manage purchases, orders, payments, and other transactions related to the Application.",
    ],
  },
  {
    title: "3. Disclosure of Your Information",
    content:
      "We may share information we have collected about you in certain situations. Your information may be disclosed as follows:",
    subsections: [
      {
        title: "By Law or to Protect Rights:",
        content:
          "If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others, we may share your information as permitted or required by any applicable law, rule, or regulation.",
      },
    ],
  },
  {
    title: "4. Security of Your Information",
    content:
      "We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.",
  },
];

export default function PrivacyPolicyScreen({ navigation }: Props) {
  const { isDark } = useTheme();

  const t = {
    bg: isDark ? "#121212" : "#F8FAFC",
    card: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F9FAFB" : "#111827",
    textBody: isDark ? "#D1D5DB" : "#374151",
    textMuted: isDark ? "#9CA3AF" : "#6A7282",
    badgeBg: isDark ? "#2D2500" : "#FFFBEB",
    badgeBorder: isDark ? "#92400E" : "#FDE68A",
    badgeText: isDark ? "#FCD34D" : "#B45309",
    sectionTitle: isDark ? "#F9FAFB" : "#111827",
    subTitle: isDark ? "#E5E7EB" : "#111827",
    divider: isDark ? "#2A2A2A" : "#F3F4F6",
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: t.bg }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: t.bg }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation?.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={22} color={t.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: t.textPrimary }]}>
          Privacy Policy
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: t.card }]}>
          {/* Last Updated Badge */}
          <View
            style={[
              styles.badge,
              { backgroundColor: t.badgeBg, borderColor: t.badgeBorder },
            ]}
          >
            <Ionicons name="receipt-outline" size={14} color={t.badgeText} />
            <Text style={[styles.badgeText, { color: t.badgeText }]}>
              LAST UPDATED: JAN 12, 2026
            </Text>
          </View>

          {/* Intro */}
          <Text style={[styles.intro, { color: t.textBody }]}>
            At LuxeWear, we take your privacy seriously. This Privacy Policy
            explains how we collect, use, disclosure, and safeguard your
            information when you visit our mobile application.
          </Text>

          {/* Sections */}
          {SECTIONS.map((section, i) => (
            <View key={i} style={styles.section}>
              {/* Section Title */}
              <Text style={[styles.sectionTitle, { color: t.sectionTitle }]}>
                {section.title}
              </Text>

              {/* Section Body */}
              {section.content ? (
                <Text style={[styles.bodyText, { color: t.textBody }]}>
                  {section.content}
                </Text>
              ) : null}

              {/* Subsections */}
              {section.subsections?.map((sub, j) => (
                <View key={j} style={styles.subsection}>
                  <Text style={[styles.subTitle, { color: t.subTitle }]}>
                    {sub.title}
                  </Text>
                  <Text style={[styles.bodyText, { color: t.textBody }]}>
                    {sub.content}
                  </Text>
                </View>
              ))}

              {/* Bullets */}
              {section.bullets?.map((bullet, k) => (
                <View key={k} style={styles.bulletRow}>
                  <View
                    style={[styles.bulletDot, { backgroundColor: t.textBody }]}
                  />
                  <Text style={[styles.bulletText, { color: t.textBody }]}>
                    {bullet}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  // Scroll
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Card
  card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  // Badge
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  // Intro
  intro: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },

  // Section
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
  },

  // Subsection
  subsection: {
    marginTop: 8,
    marginLeft: 4,
  },
  subTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },

  // Bullets
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 6,
    marginLeft: 8,
    gap: 8,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
  },
});
