import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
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
import type { RootStackParamList } from "../navigation/AppNavigator";

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// ─── Data ─────────────────────────────────────────────────────────────────────

const FAQS = [
  "How do I track my order?",
  "What is your return policy?",
  "Do you ship internationally?",
  "How can I change my password?",
];

// ─── Screen ───────────────────────────────────────────────────────────────────

type HelpSupportScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "HelpSupport"
>;

export function HelpSupportScreen({ navigation }: HelpSupportScreenProps) {
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const handleLiveChat = () => {
    navigation.navigate("LiveChat");
  };

  const handleEmailUs = () => {
    navigation.navigate("EmailUs");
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
          Help & Support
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
        {/* ── Contact options row ── */}
        <View style={styles.contactRow}>
          {/* Live Chat */}
          <ContactButton
            emoji="💬"
            iconBg={isDark ? "#1E3A5F" : "#EFF6FF"}
            iconColor={isDark ? "#60A5FA" : "#155DFC"}
            title="Live Chat"
            subtitle="Available 24/7"
            onPress={handleLiveChat}
            sw={sw}
            sh={sh}
            isDark={isDark}
          />

          <View style={{ width: sw(16) }} />

          {/* Email Us */}
          <ContactButton
            emoji="✉️"
            iconBg={isDark ? "#0A3A1F" : "#F0FDF4"}
            iconColor={isDark ? "#22C55E" : "#00A63E"}
            title="Email Us"
            subtitle="Response in 24h"
            onPress={handleEmailUs}
            sw={sw}
            sh={sh}
            isDark={isDark}
          />
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── FAQ Section ── */}
        <View
          style={[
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
            },
          ]}
        >
          {/* FAQ header row */}
          <View style={styles.faqHeaderRow}>
            <Text
              style={[
                styles.faqTitle,
                { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
              ]}
            >
              Frequently Asked Questions
            </Text>
            <TouchableOpacity onPress={() => {}}>
              <Text style={[styles.viewAll, { fontSize: sw(14) }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* FAQ items */}
          {FAQS.map((question, index) => (
            <View key={question}>
              <TouchableOpacity
                style={[
                  styles.faqItem,
                  {
                    height: sh(51.97),
                    paddingHorizontal: sw(15.99),
                    borderRadius: sw(14),
                    backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => {}}
              >
                <Text
                  style={[
                    styles.faqQuestion,
                    { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#364153" },
                  ]}
                  numberOfLines={1}
                >
                  {question}
                </Text>
                <Text
                  style={{
                    fontSize: sw(16),
                    color: isDark ? "#D1D5DB" : "#99A1AF",
                  }}
                >
                  ›
                </Text>
              </TouchableOpacity>

              {index < FAQS.length - 1 && <View style={{ height: sh(7.99) }} />}
            </View>
          ))}
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Legal buttons ── */}
        <LegalButton
          title="Privacy Policy"
          sw={sw}
          sh={sh}
          isDark={isDark}
          onPress={() => navigation.navigate("PrivacyPolicy")}
        />

        <View style={{ height: sh(11.99) }} />

        <LegalButton
          title="Terms of Service"
          sw={sw}
          sh={sh}
          isDark={isDark}
          onPress={() => navigation.navigate("TermsOfService")}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// default export for compatibility
// export default HelpSupportScreen;

// ─── ContactButton ─────────────────────────────────────────────────────────────

interface ContactButtonProps {
  emoji: string;
  iconBg: string;
  iconColor: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function ContactButton({
  emoji,
  iconBg,
  title,
  subtitle,
  onPress,
  sw,
  sh,
  isDark,
}: ContactButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.contactButton,
        {
          height: sh(153.16),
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
        },
      ]}
      activeOpacity={0.8}
    >
      {/* Icon circle */}
      <View
        style={[
          styles.contactIconCircle,
          {
            width: sw(48),
            height: sw(48),
            borderRadius: sw(48) / 2,
            backgroundColor: iconBg,
          },
        ]}
      >
        <Text style={{ fontSize: sw(22) }}>{emoji}</Text>
      </View>

      <View style={{ height: sh(11.99) }} />

      <Text
        style={[
          styles.contactTitle,
          { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
        ]}
      >
        {title}
      </Text>

      <Text
        style={[
          styles.contactSubtitle,
          { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
        ]}
      >
        {subtitle}
      </Text>
    </TouchableOpacity>
  );
}

// ─── LegalButton ──────────────────────────────────────────────────────────────

interface LegalButtonProps {
  title: string;
  onPress: () => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function LegalButton({ title, onPress, sw, sh, isDark }: LegalButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.legalButton,
        {
          height: sh(58.18),
          paddingLeft: sw(15.99),
          borderRadius: sw(16),
          backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
          borderColor: isDark ? "#2A2A2A" : "#F3F4F6",
        },
      ]}
      activeOpacity={0.75}
    >
      <Text style={{ fontSize: sw(20), color: isDark ? "#D1D5DB" : "#99A1AF" }}>
        📄
      </Text>

      <View style={{ width: sw(11.99) }} />

      <Text
        style={[
          styles.legalButtonText,
          { fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" },
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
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
  // Contact row
  contactRow: {
    flexDirection: "row",
  },
  contactButton: {
    flex: 1,
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  contactIconCircle: {
    alignItems: "center",
    justifyContent: "center",
  },
  contactTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
  },
  contactSubtitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
  },
  // FAQ card
  card: {
    borderWidth: 1.1,
  },
  faqHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  faqTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
    flex: 1,
    marginRight: 8,
  },
  viewAll: {
    fontFamily: "Inter",
    fontWeight: "700",
    color: "#D4AF37",
    lineHeight: 20,
  },
  faqItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  faqQuestion: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
    flex: 1,
    marginRight: 8,
  },
  // Legal buttons
  legalButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.1,
  },
  legalButtonText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 24,
  },
});
