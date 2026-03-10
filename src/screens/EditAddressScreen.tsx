import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  Platform,
  SafeAreaView,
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
import { useTheme } from "../context/ThemeContext";
import type { RootStackParamList } from "../navigation/AppNavigator";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Address {
  id?: string;
  title?: string;
  name?: string;
  phone?: string;
  street?: string;
  city?: string; // "Beverly Hills, CA 90210"
  isDefault?: boolean;
}

type Props = NativeStackScreenProps<RootStackParamList, "EditAddress">;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ADDRESS_TYPES = ["Home", "Office", "Other"] as const;
type AddressType = (typeof ADDRESS_TYPES)[number];

const showToast = (message: string) => {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("", message);
  }
};

/** Parse "Beverly Hills, CA 90210" → { city, state, zip } */
const parseCityField = (raw: string) => {
  const parts = raw.split(", ");
  const city = parts[0] ?? "";
  const stateZip = parts[1]?.split(" ") ?? [];
  const state = stateZip[0] ?? "";
  const zip = stateZip[stateZip.length - 1] ?? "";
  return { city, state, zip };
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export function EditAddressScreen({ navigation, route }: Props) {
  const address = route.params?.address;
  const isEditing = Boolean(address);
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Scale helpers (base 440 × 956)
  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  // ── Initialise form state from the passed address (mirrors Flutter initState) ──
  const parsed = address?.city ? parseCityField(address.city) : null;

  const [selectedType, setSelectedType] = useState<AddressType>(
    (address?.title as AddressType) ?? "Home",
  );
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? false);
  const [name, setName] = useState(address?.name ?? "");
  const [phone, setPhone] = useState(address?.phone ?? "");
  const [street, setStreet] = useState(address?.street ?? "");
  const [city, setCity] = useState(parsed?.city ?? "");
  const [state, setState] = useState(parsed?.state ?? "");
  const [zip, setZip] = useState(parsed?.zip ?? "");
  const [country] = useState("United States"); // read-only

  // ── Toggle animation ──────────────────────────────────────────────────────
  const toggleAnim = useRef(new Animated.Value(isDefault ? 1 : 0)).current;

  const handleToggle = () => {
    const toValue = isDefault ? 0 : 1;
    Animated.timing(toggleAnim, {
      toValue,
      duration: 180,
      useNativeDriver: false,
    }).start();
    setIsDefault((prev) => !prev);
  };

  const thumbTranslateX = toggleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, sw(31.99) - sw(15.99) - 2],
  });

  // preserve default export for compatibility

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = () => {
    showToast("Address saved successfully");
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

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(30),
          paddingBottom: sh(30),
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
              style={[
                styles.backArrow,
                { fontSize: sw(22), color: isDark ? "#FFFFFF" : "#111827" },
              ]}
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
            {isEditing ? "Edit address" : "Add address"}
          </Text>
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Form card ── */}
        <View
          style={[
            styles.formCard,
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
          {/* ── Row: Address Type + Default Toggle ── */}
          <View style={styles.topRow}>
            {/* Address Type selector */}
            <View>
              <Text
                style={[
                  styles.fieldLabel,
                  { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#0F172A" },
                ]}
              >
                Address Type
              </Text>
              <View style={{ height: sh(7.99) }} />
              <View style={styles.typeButtonsRow}>
                {ADDRESS_TYPES.map((type, i) => {
                  const isSelected = selectedType === type;
                  return (
                    <React.Fragment key={type}>
                      {i > 0 && <View style={{ width: sw(7.99) }} />}
                      <TouchableOpacity
                        onPress={() => setSelectedType(type)}
                        style={[
                          styles.typeButton,
                          {
                            width: sw(51.75),
                            height: sh(38.17),
                            borderRadius: sw(10),
                            backgroundColor: isSelected
                              ? isDark
                                ? "#FFFFFF"
                                : "#111827"
                              : isDark
                                ? "#2A2A2A"
                                : "#FFFFFF",
                            borderColor: isSelected
                              ? isDark
                                ? "#FFFFFF"
                                : "#111827"
                              : isDark
                                ? "#404040"
                                : "#E5E7EB",
                          },
                        ]}
                        activeOpacity={0.75}
                      >
                        <Text
                          style={[
                            styles.typeButtonText,
                            {
                              fontSize: sw(14),
                              color: isSelected
                                ? isDark
                                  ? "#111827"
                                  : "#FFFFFF"
                                : isDark
                                  ? "#D1D5DB"
                                  : "#6A7282",
                            },
                          ]}
                        >
                          {type}
                        </Text>
                      </TouchableOpacity>
                    </React.Fragment>
                  );
                })}
              </View>
            </View>

            {/* Default toggle box */}
            <View
              style={[
                styles.toggleBox,
                {
                  width: sw(171.21),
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
                  Default Address
                </Text>
                <Text
                  style={[
                    styles.toggleSubtitle,
                    { fontSize: sw(12), color: isDark ? "#D1D5DB" : "#6A7282" },
                  ]}
                >
                  Use for shipping
                </Text>
              </View>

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
                          : "#E5E7EB",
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
                        transform: [{ translateX: thumbTranslateX }],
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* Full Name */}
          <FormField
            label="Full Name"
            value={name}
            onChangeText={setName}
            sw={sw}
            sh={sh}
            isDark={isDark}
          />

          <View style={{ height: sh(15.99) }} />

          {/* Phone Number */}
          <FormField
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            sw={sw}
            sh={sh}
            isDark={isDark}
          />

          <View style={{ height: sh(15.99) }} />

          {/* Address */}
          <FormField
            label="Address"
            value={street}
            onChangeText={setStreet}
            sw={sw}
            sh={sh}
            isDark={isDark}
          />

          <View style={{ height: sh(15.99) }} />

          {/* City + State */}
          <View style={styles.rowFields}>
            <View style={{ flex: 1 }}>
              <FormField
                label="City"
                value={city}
                onChangeText={setCity}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
            <View style={{ width: sw(15.99) }} />
            <View style={{ flex: 1 }}>
              <FormField
                label="State"
                value={state}
                onChangeText={setState}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
          </View>

          <View style={{ height: sh(15.99) }} />

          {/* ZIP + Country */}
          <View style={styles.rowFields}>
            <View style={{ flex: 1 }}>
              <FormField
                label="ZIP Code"
                value={zip}
                onChangeText={setZip}
                keyboardType="numeric"
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
            <View style={{ width: sw(15.99) }} />
            <View style={{ flex: 1 }}>
              <FormField
                label="Country"
                value={country}
                onChangeText={() => {}}
                editable={false}
                sw={sw}
                sh={sh}
                isDark={isDark}
              />
            </View>
          </View>
        </View>

        <View style={{ height: sh(23.99) }} />

        {/* ── Save Button ── */}
        <TouchableOpacity
          onPress={handleSave}
          style={[
            styles.saveButton,
            {
              height: sh(48),
              borderRadius: sw(14),
              backgroundColor: isDark ? "#FFFFFF" : "#111827",
            },
          ]}
          activeOpacity={0.85}
        >
          <Text
            style={{ fontSize: sw(18), color: isDark ? "#111827" : "#FFFFFF" }}
          >
            ✓
          </Text>
          <View style={{ width: sw(8) }} />
          <Text
            style={[
              styles.saveButtonText,
              { fontSize: sw(16), color: isDark ? "#111827" : "#FFFFFF" },
            ]}
          >
            Save Address
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Reusable FormField ───────────────────────────────────────────────────────

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  editable?: boolean;
  keyboardType?: "default" | "phone-pad" | "numeric" | "email-address";
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function FormField({
  label,
  value,
  onChangeText,
  editable = true,
  keyboardType = "default",
  sw,
  sh,
  isDark,
}: FormFieldProps) {
  const bgColor = editable
    ? isDark
      ? "#2A2A2A"
      : "#F9FAFB"
    : isDark
      ? "#1E1E1E"
      : "#F3F4F6";

  const textColor = editable ? (isDark ? "#D1D5DB" : "#717182") : "#6A7282";

  return (
    <View>
      <Text
        style={[
          styles.fieldLabel,
          { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#0F172A" },
        ]}
      >
        {label}
      </Text>
      <View style={{ height: sh(7.99) }} />
      <View
        style={[
          styles.inputBox,
          {
            height: sh(35.98),
            borderRadius: sw(8),
            backgroundColor: bgColor,
            borderColor: isDark ? "#404040" : "#E5E7EB",
          },
        ]}
      >
        <TextInput
          style={[
            styles.textInput,
            {
              fontSize: sw(16),
              color: textColor,
              paddingHorizontal: sw(12),
            },
          ]}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          keyboardType={keyboardType}
          placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
        />
      </View>
    </View>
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
  backArrow: {
    fontWeight: "600",
  },
  headerTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 28,
  },
  formCard: {
    borderWidth: 1.1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  typeButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  typeButton: {
    borderWidth: 1.1,
    alignItems: "center",
    justifyContent: "center",
  },
  typeButtonText: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  toggleBox: {
    borderWidth: 1.1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  rowFields: {
    flexDirection: "row",
  },
  fieldLabel: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  inputBox: {
    borderWidth: 1.1,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  textInput: {
    fontFamily: "Inter",
    fontWeight: "400",
    flex: 1,
    padding: 0,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: {
    fontFamily: "Inter",
    fontWeight: "600",
    lineHeight: 24,
  },
});
