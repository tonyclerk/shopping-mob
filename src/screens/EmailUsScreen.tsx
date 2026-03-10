import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Constants ────────────────────────────────────────────────────────────────

const SUBJECTS = [
  "General Inquiry",
  "Order Issue",
  "Product Question",
  "Shipping",
  "Returns & Refunds",
  "Technical Support",
] as const;

type Subject = (typeof SUBJECTS)[number];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const showToast = (message: string) => {
  if (Platform.OS === "android") {
    ToastAndroid.showWithGravity(
      message,
      ToastAndroid.LONG,
      ToastAndroid.BOTTOM,
    );
  } else {
    Alert.alert("", message);
  }
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export function EmailUsScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedSubject, setSelectedSubject] =
    useState<Subject>("General Inquiry");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim().length === 0) return;
    showToast(
      "Message sent successfully! We'll get back to you within 24 hours.",
    );
    navigation.goBack();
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
        backgroundColor={isDark ? "#121212" : "#F8FAFC"}
      />

      {/* ── Header ── */}
      <View style={[styles.header, { padding: sw(16) }]}>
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
            style={{ fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" }}
          >
            ←
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text
          style={[
            styles.headerTitle,
            { fontSize: sw(20), color: isDark ? "#FFFFFF" : "#111827" },
          ]}
        >
          Email Us
        </Text>
      </View>

      {/* ── Scrollable content ── */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingBottom: sh(30),
          paddingTop: sh(23.99),
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Form Card ── */}
        <View
          style={[
            styles.formCard,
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
          {/* ── Info Banner ── */}
          <View
            style={[
              styles.infoBanner,
              {
                height: sh(101.17),
                borderRadius: sw(14),
                paddingLeft: sw(15.99),
                backgroundColor: isDark ? "#1E3A5F" : "#EFF6FF",
                borderColor: isDark ? "#2563EB" : "#DBEAFE",
              },
            ]}
          >
            {/* Icon circle */}
            <View
              style={[
                styles.bannerIconCircle,
                {
                  width: sw(48),
                  height: sw(48),
                  borderRadius: sw(48) / 2,
                  backgroundColor: isDark ? "#2563EB" : "#DBEAFE",
                },
              ]}
            >
              <Text
                style={{
                  fontSize: sw(22),
                  color: isDark ? "#60A5FA" : "#155DFC",
                }}
              >
                ✉️
              </Text>
            </View>

            <View style={{ width: sw(15.99) }} />

            {/* Banner text */}
            <View style={styles.bannerText}>
              <Text
                style={[
                  styles.bannerTitle,
                  { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
                ]}
              >
                We&apos;re here to help
              </Text>
              <Text
                style={[
                  styles.bannerSubtitle,
                  { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#6A7282" },
                ]}
              >
                Send us a message and we&apos;ll get back to you within 24 hours
              </Text>
            </View>
          </View>

          <View style={{ height: sh(31.99) }} />

          {/* ── Subject Dropdown ── */}
          <FieldLabel label="Subject" sw={sw} isDark={isDark} />
          <View style={{ height: sh(7.99) }} />
          <TouchableOpacity
            onPress={() => setDropdownOpen(true)}
            style={[
              styles.dropdownTrigger,
              {
                height: sh(39.99),
                borderRadius: sw(8),
                paddingHorizontal: sw(12),
                backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                borderColor: isDark ? "#404040" : "#E5E7EB",
              },
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.dropdownValue,
                { fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" },
              ]}
            >
              {selectedSubject}
            </Text>
            <Text
              style={{
                fontSize: sw(12),
                color: isDark ? "#9CA3AF" : "#6B7280",
              }}
            >
              ▼
            </Text>
          </TouchableOpacity>

          <View style={{ height: sh(23.99) }} />

          {/* ── Order Number ── */}
          <FieldLabel label="Order Number (Optional)" sw={sw} isDark={isDark} />
          <View style={{ height: sh(7.99) }} />
          <View
            style={[
              styles.inputBox,
              {
                height: sh(35.98),
                borderRadius: sw(8),
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderColor: isDark ? "#404040" : "#E5E7EB",
              },
            ]}
          >
            <TextInput
              style={[
                styles.textInput,
                {
                  fontSize: sw(16),
                  color: isDark ? "#FFFFFF" : "#111827",
                  paddingHorizontal: sw(12),
                },
              ]}
              value={orderNumber}
              onChangeText={setOrderNumber}
              placeholder="e.g. ORD-12345"
              placeholderTextColor={isDark ? "#6A7282" : "#717182"}
            />
          </View>

          <View style={{ height: sh(23.99) }} />

          {/* ── Message ── */}
          <FieldLabel label="Message" sw={sw} isDark={isDark} />
          <View style={{ height: sh(7.99) }} />
          <View
            style={[
              styles.inputBox,
              {
                height: sh(149.99),
                borderRadius: sw(8),
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderColor: isDark ? "#404040" : "#E5E7EB",
                alignItems: "flex-start",
              },
            ]}
          >
            <TextInput
              style={[
                styles.textInput,
                {
                  fontSize: sw(16),
                  color: isDark ? "#FFFFFF" : "#111827",
                  padding: sw(12),
                  flex: 1,
                  width: "100%",
                  textAlignVertical: "top",
                },
              ]}
              value={message}
              onChangeText={setMessage}
              placeholder="How can we help you?"
              placeholderTextColor={isDark ? "#6A7282" : "#717182"}
              multiline
              numberOfLines={6}
            />
          </View>

          <View style={{ height: sh(23.99) }} />

          {/* ── Send Button ── */}
          <TouchableOpacity
            onPress={handleSend}
            style={[
              styles.sendButton,
              {
                height: sh(48),
                borderRadius: sw(14),
                backgroundColor: isDark ? "#FFFFFF" : "#111827",
                opacity: message.trim().length === 0 ? 0.5 : 1,
              },
            ]}
            activeOpacity={0.85}
            disabled={message.trim().length === 0}
          >
            <Text
              style={[
                styles.sendButtonText,
                { fontSize: sw(14), color: isDark ? "#111827" : "#FFFFFF" },
              ]}
            >
              Send Message
            </Text>
            <View style={{ width: sw(8) }} />
            <Text
              style={{
                fontSize: sw(15),
                color: isDark ? "#111827" : "#FFFFFF",
              }}
            >
              ➤
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Subject Dropdown Modal ── */}
      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownOpen(false)}
        >
          <View
            style={[
              styles.dropdownMenu,
              {
                backgroundColor: isDark ? "#2A2A2A" : "#FFFFFF",
                borderColor: isDark ? "#404040" : "#E5E7EB",
                borderRadius: sw(12),
                width: screenWidth - sw(31.99) * 2 - sw(25.09) * 2,
                // Horizontally align with the form card
                marginHorizontal: sw(31.99) + sw(25.09),
              },
            ]}
          >
            <FlatList
              data={SUBJECTS}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const isSelected = item === selectedSubject;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedSubject(item);
                      setDropdownOpen(false);
                    }}
                    style={[
                      styles.dropdownItem,
                      {
                        paddingHorizontal: sw(16),
                        paddingVertical: sh(12),
                        backgroundColor: isSelected
                          ? isDark
                            ? "#404040"
                            : "#F3F4F6"
                          : "transparent",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        {
                          fontSize: sw(15),
                          color: isSelected
                            ? isDark
                              ? "#FFFFFF"
                              : "#111827"
                            : isDark
                              ? "#D1D5DB"
                              : "#374151",
                          fontWeight: isSelected ? "600" : "400",
                        },
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Text
                        style={{
                          fontSize: sw(14),
                          color: isDark ? "#FFFFFF" : "#111827",
                        }}
                      >
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              }}
              ItemSeparatorComponent={() => (
                <View
                  style={{
                    height: 1,
                    backgroundColor: isDark ? "#404040" : "#F3F4F6",
                  }}
                />
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Reusable FieldLabel ──────────────────────────────────────────────────────

function FieldLabel({
  label,
  sw,
  isDark,
}: {
  label: string;
  sw: (v: number) => number;
  isDark: boolean;
}) {
  return (
    <Text
      style={{
        fontFamily: "Inter",
        fontWeight: "400",
        fontSize: sw(14),
        color: isDark ? "#FFFFFF" : "#0F172A",
      }}
    >
      {label}
    </Text>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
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
  formCard: {
    borderWidth: 1.1,
  },
  infoBanner: {
    borderWidth: 1.1,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    paddingRight: 12,
  },
  bannerIconCircle: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bannerText: {
    flex: 1,
    justifyContent: "center",
  },
  bannerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
  },
  bannerSubtitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
    marginTop: 2,
  },
  dropdownTrigger: {
    borderWidth: 1.1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownValue: {
    fontFamily: "Inter",
    fontWeight: "400",
    flex: 1,
  },
  inputBox: {
    borderWidth: 1.1,
    overflow: "hidden",
  },
  textInput: {
    fontFamily: "Inter",
    fontWeight: "400",
    padding: 0,
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonText: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 20,
  },
  // Modal / Dropdown
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
  },
  dropdownMenu: {
    borderWidth: 1.1,
    overflow: "hidden",
    alignSelf: "center",
    width: "80%",
    maxHeight: 320,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownItemText: {
    fontFamily: "Inter",
    flex: 1,
  },
});

// default export for compatibility
export default EmailUsScreen;
