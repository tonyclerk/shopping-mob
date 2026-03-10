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
    title: "1. Agreement to Terms",
    content:
      "By accessing or using our Services, you agree to be bound by these Terms and by our Privacy Policy. If you do not agree to these Terms and the Privacy Policy, you may not use the Services.",
  },
  {
    title: "2. Use of Services",
    content:
      "LuxeWear grants you a personal, worldwide, royalty-free, non-assignable, non-exclusive, revocable, and non-sublicensable license to access and use the Services. This license is for the sole purpose of enabling you to use and enjoy the benefit of the Services as provided by LuxeWear, in the manner permitted by these Terms.",
  },
  {
    title: "3. Accounts and Security",
    content:
      'You are responsible for safeguarding the password that you use to access the Services and for any activities or actions under your password. We encourage you to use "strong" passwords (passwords that use a combination of upper and lower case letters, numbers and symbols) with your account.',
  },
  {
    title: "4. Intellectual Property Rights",
    content:
      "The Services and their original content, features, and functionality are and will remain the exclusive property of LuxeWear and its licensors. The Services are protected by copyright, trademark, and other laws of both the United States and foreign countries.",
  },
  {
    title: "5. Termination",
    content:
      "We may terminate or suspend your access to the Services immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever and without limitation, including but not limited to a breach of the Terms.",
  },
  {
    title: "6. Changes to Terms",
    content:
      "We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material we will provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.",
  },
];

export default function TermsOfServiceScreen({ navigation }: Props) {
  const { isDark } = useTheme();

  const t = {
    bg: isDark ? "#121212" : "#F8FAFC",
    card: isDark ? "#1E1E1E" : "#FFFFFF",
    textPrimary: isDark ? "#F9FAFB" : "#111827",
    textBody: isDark ? "#D1D5DB" : "#374151",
    badgeBg: isDark ? "#2D2500" : "#FFFBEB",
    badgeBorder: isDark ? "#92400E" : "#FDE68A",
    badgeText: isDark ? "#FCD34D" : "#B45309",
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
          Terms of Service
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, { backgroundColor: t.card }]}>
          {/* Badge */}
          <View
            style={[
              styles.badge,
              { backgroundColor: t.badgeBg, borderColor: t.badgeBorder },
            ]}
          >
            <Ionicons name="shield-outline" size={14} color={t.badgeText} />
            <Text style={[styles.badgeText, { color: t.badgeText }]}>
              EFFECTIVE DATE: JAN 1, 2026
            </Text>
          </View>

          {/* Intro */}
          <Text style={[styles.intro, { color: t.textBody }]}>
            These Terms of Service (&quot;Terms&quot;) govern your access to and use of
            the LuxeWear mobile application services. Please read these Terms
            carefully, and contact us if you have any questions.
          </Text>

          {/* Sections */}
          {SECTIONS.map((section, i) => (
            <View key={i} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: t.textPrimary }]}>
                {section.title}
              </Text>
              <Text style={[styles.bodyText, { color: t.textBody }]}>
                {section.content}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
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
  intro: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 22,
  },
});
