import { useNavigation } from "@react-navigation/native";
import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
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

// ─── Helpers ────────────────────────────────────────────────────────────────

const showToast = (message: string) => {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("", message);
  }
};

/** Format raw digits into "XXXX XXXX XXXX XXXX" */
const formatCardNumber = (raw: string) =>
  raw
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

/** Format raw digits into "MM/YY" */
const formatExpiry = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
};

// ─── Main Screen ─────────────────────────────────────────────────────────────

export default function AddPaymentScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Scale helpers (base 440 × 956)
  const sw = (val: number) => val * (screenWidth / 440);
  const sh = (val: number) => val * (screenHeight / 956);

  // Form state
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  // Toggle animation
  const toggleAnim = useRef(new Animated.Value(0)).current;
  const handleToggle = () => {
    const toValue = isDefault ? 0 : 1;
    Animated.timing(toggleAnim, {
      toValue,
      duration: 180,
      useNativeDriver: false,
    }).start();
    setIsDefault((prev) => !prev);
  };

  const thumbTranslate = toggleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, sw(31.99) - sw(15.99) - 2],
  });

  const handleAdd = () => {
    showToast("Payment method added successfully");
    navigation.goBack();
  };

  // Derived display values for the card preview
  const displayNumber = cardNumber
    ? formatCardNumber(cardNumber)
    : "•••• •••• •••• ••••";
  const displayHolder = cardholder.trim().toUpperCase() || "NAME SURNAME";
  const displayExpiry = expiry || "MM/YY";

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

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(16),
          paddingVertical: sh(26),
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text
              style={{
                fontSize: sw(22),
                color: isDark ? "#FFFFFF" : "#111827",
                lineHeight: sw(24),
              }}
            >
              ←
            </Text>
          </TouchableOpacity>

          <View style={{ width: sw(16) }} />

          <Text
            style={[
              styles.headerTitle,
              { fontSize: sw(20), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            Add payment
          </Text>
        </View>

        <View style={{ height: sh(30) }} />

        {/* ── Card Preview ── */}
        <View style={styles.cardPreviewWrapper}>
          <View
            style={[
              styles.cardPreview,
              {
                width: sw(339.98),
                height: sh(214.36),
                borderRadius: sw(16),
              },
            ]}
          >
            {/* Decorative circle */}
            <View
              style={[
                styles.decorCircle,
                {
                  width: sw(191.98),
                  height: sw(191.98),
                  borderRadius: sw(191.98) / 2,
                  right: -sw(40),
                  top: -sw(40),
                },
              ]}
            />

            <View style={[styles.cardContent, { padding: sw(23.99) }]}>
              {/* Card icon */}
              <Text
                style={{ fontSize: sw(28), color: "rgba(255,255,255,0.8)" }}
              >
                💳
              </Text>

              <View style={{ flex: 1 }} />

              {/* Card number */}
              <Text
                style={[
                  styles.cardNumber,
                  { fontSize: sw(20), letterSpacing: 2 },
                ]}
              >
                {displayNumber}
              </Text>

              <View style={{ height: sh(15.99) }} />

              {/* Holder & Expiry */}
              <View style={styles.cardFooter}>
                <View>
                  <Text
                    style={[
                      styles.cardLabel,
                      { fontSize: sw(10), color: "rgba(255,255,255,0.6)" },
                    ]}
                  >
                    CARD HOLDER
                  </Text>
                  <View style={{ height: sh(2) }} />
                  <Text
                    style={[
                      styles.cardValue,
                      { fontSize: sw(14), letterSpacing: 0.35 },
                    ]}
                  >
                    {displayHolder}
                  </Text>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[
                      styles.cardLabel,
                      { fontSize: sw(10), color: "rgba(255,255,255,0.6)" },
                    ]}
                  >
                    EXPIRES
                  </Text>
                  <View style={{ height: sh(2) }} />
                  <Text
                    style={[
                      styles.cardValue,
                      { fontSize: sw(16), letterSpacing: 0.4 },
                    ]}
                  >
                    {displayExpiry}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: sh(30) }} />

        {/* ── Form ── */}
        <View
          style={[
            styles.formContainer,
            {
              borderRadius: sw(16),
              padding: sw(25.09),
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
          {/* Card Number */}
          <InputLabel label="Card Number" sw={sw} isDark={isDark} />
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
            <View style={{ paddingLeft: sw(12) }}>
              <Text
                style={{
                  fontSize: sw(16),
                  color: isDark ? "#D1D5DB" : "#99A1AF",
                }}
              >
                💳
              </Text>
            </View>
            <TextInput
              style={[
                styles.textInput,
                {
                  fontSize: sw(16),
                  color: isDark ? "#D1D5DB" : "#717182",
                  paddingHorizontal: sw(12),
                },
              ]}
              value={cardNumber}
              onChangeText={(t) =>
                setCardNumber(t.replace(/\D/g, "").slice(0, 16))
              }
              placeholder="0000 0000 0000 0000"
              placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
              keyboardType="numeric"
              maxLength={19}
            />
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* Expiry + CVC row */}
          <View style={styles.rowFields}>
            <View style={{ flex: 1 }}>
              <InputLabel label="Expiry Date" sw={sw} isDark={isDark} />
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
                      color: isDark ? "#D1D5DB" : "#717182",
                      paddingHorizontal: sw(12),
                      flex: 1,
                    },
                  ]}
                  value={expiry}
                  onChangeText={(t) => setExpiry(formatExpiry(t))}
                  placeholder="MM/YY"
                  placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
            </View>

            <View style={{ width: sw(15.99) }} />

            <View style={{ flex: 1 }}>
              <InputLabel label="CVC" sw={sw} isDark={isDark} />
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
                <View style={{ paddingLeft: sw(12) }}>
                  <Text
                    style={{
                      fontSize: sw(14),
                      color: isDark ? "#D1D5DB" : "#99A1AF",
                    }}
                  >
                    🔒
                  </Text>
                </View>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      fontSize: sw(16),
                      color: isDark ? "#D1D5DB" : "#717182",
                      paddingHorizontal: sw(8),
                      flex: 1,
                    },
                  ]}
                  value={cvc}
                  onChangeText={(t) => setCvc(t.replace(/\D/g, "").slice(0, 3))}
                  placeholder="123"
                  placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                  keyboardType="numeric"
                  maxLength={3}
                  secureTextEntry
                />
              </View>
            </View>
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* Cardholder Name */}
          <InputLabel label="Cardholder Name" sw={sw} isDark={isDark} />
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
                  color: isDark ? "#D1D5DB" : "#717182",
                  paddingHorizontal: sw(12),
                  flex: 1,
                },
              ]}
              value={cardholder}
              onChangeText={setCardholder}
              placeholder="Name on card"
              placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
              autoCapitalize="words"
            />
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* Save as Default Toggle */}
          <View
            style={[
              styles.toggleRow,
              {
                height: sh(66.19),
                borderRadius: sw(14),
                paddingHorizontal: sw(11.99),
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderColor: isDark ? "#404040" : "#F3F4F6",
              },
            ]}
          >
            <View>
              <Text
                style={[
                  styles.toggleTitle,
                  { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#111827" },
                ]}
              >
                Save as default
              </Text>
              <Text
                style={[
                  styles.toggleSubtitle,
                  { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
                ]}
              >
                Use for future purchases
              </Text>
            </View>

            {/* Custom Toggle */}
            <TouchableOpacity onPress={handleToggle} activeOpacity={0.8}>
              <View
                style={[
                  styles.toggleTrack,
                  {
                    width: sw(31.99),
                    height: sh(18.4),
                    borderRadius: 1000,
                    backgroundColor: isDefault
                      ? isDark
                        ? "#FFFFFF"
                        : "#030213"
                      : isDark
                        ? "#404040"
                        : "#CBCED4",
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
                      backgroundColor: isDark
                        ? isDefault
                          ? "#030213"
                          : "#2A2A2A"
                        : "#FFFFFF",
                      transform: [{ translateX: thumbTranslate }],
                    },
                  ]}
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Security Message ── */}
        <View style={styles.securityRow}>
          <Text
            style={{ fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" }}
          >
            🔒
          </Text>
          <View style={{ width: sw(7.99) }} />
          <Text
            style={[
              styles.securityText,
              { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
            ]}
          >
            Payments are secure and encrypted
          </Text>
        </View>

        <View style={{ height: sh(30) }} />

        {/* ── Add Button ── */}
        <TouchableOpacity
          onPress={handleAdd}
          style={[
            styles.addButton,
            {
              height: sh(48),
              borderRadius: sw(14),
              backgroundColor: isDark ? "#FFFFFF" : "#111827",
            },
          ]}
          activeOpacity={0.85}
        >
          <Text
            style={[
              styles.addButtonText,
              { fontSize: sw(16), color: isDark ? "#111827" : "#FFFFFF" },
            ]}
          >
            Add Payment Method
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Small reusable label component ─────────────────────────────────────────

function InputLabel({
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

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 28,
  },
  cardPreviewWrapper: {
    alignItems: "center",
  },
  cardPreview: {
    overflow: "hidden",
    // Gradient is faked with backgroundColor; use react-native-linear-gradient for full fidelity
    backgroundColor: "#1E3A8A",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 50,
    shadowOffset: { width: 0, height: 25 },
    elevation: 12,
  },
  decorCircle: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  cardContent: {
    flex: 1,
  },
  cardNumber: {
    fontFamily: "Courier New",
    fontWeight: "400",
    color: "#FFFFFF",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  cardLabel: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  cardValue: {
    fontFamily: "Inter",
    fontWeight: "400",
    color: "#FFFFFF",
  },
  formContainer: {
    borderWidth: 1.1,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.1,
    overflow: "hidden",
  },
  textInput: {
    fontFamily: "Inter",
    fontWeight: "400",
    padding: 0,
  },
  rowFields: {
    flexDirection: "row",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.1,
  },
  toggleTitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
  },
  toggleSubtitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
  },
  toggleTrack: {
    justifyContent: "center",
  },
  toggleThumb: {
    position: "absolute",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  securityText: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 16,
  },
  addButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    fontFamily: "Inter",
    fontWeight: "600",
    lineHeight: 24,
  },
});
