import { useNavigation } from "@react-navigation/native";
import React, { useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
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

const LANGUAGES = ["English", "Spanish", "French", "German", "Chinese"];
const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CNY"];

export function PreferencesScreen() {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [useSystemTheme, setUseSystemTheme] = useState(true);

  const toggleAnim = useRef(new Animated.Value(useSystemTheme ? 1 : 0)).current;

  const handleToggle = () => {
    Animated.timing(toggleAnim, {
      toValue: useSystemTheme ? 0 : 1,
      duration: 180,
      useNativeDriver: false,
    }).start();
    setUseSystemTheme((prev) => !prev);
  };

  const thumbTranslate = toggleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, sw(31.99) - sw(15.99) - 2],
  });

  const trackColor = useSystemTheme
    ? isDark
      ? "#FFFFFF"
      : "#030213"
    : isDark
      ? "#404040"
      : "#CBCED4";

  const thumbColor = isDark
    ? useSystemTheme
      ? "#030213"
      : "#2A2A2A"
    : "#FFFFFF";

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
          Preferences
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: sw(15.99),
          paddingTop: sh(23.99),
          paddingBottom: sh(30),
        }}
        showsVerticalScrollIndicator={false}
      >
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
          <Text
            style={[
              styles.cardTitle,
              { fontSize: sw(18), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            App Settings
          </Text>

          <View style={{ height: sh(23.99) }} />

          <PreferenceRow
            emoji="🌐"
            title="Language"
            subtitle="Select your preferred language"
            sw={sw}
            isDark={isDark}
          >
            <DropdownPicker
              value={selectedLanguage}
              options={LANGUAGES}
              onSelect={setSelectedLanguage}
              sw={sw}
              sh={sh}
              isDark={isDark}
            />
          </PreferenceRow>

          <View style={{ height: sh(23.99) }} />

          <PreferenceRow
            emoji="💲"
            title="Currency"
            subtitle="Select your preferred currency"
            sw={sw}
            isDark={isDark}
          >
            <DropdownPicker
              value={selectedCurrency}
              options={CURRENCIES}
              onSelect={setSelectedCurrency}
              sw={sw}
              sh={sh}
              isDark={isDark}
            />
          </PreferenceRow>

          <View style={{ height: sh(23.99) }} />

          <PreferenceRow
            emoji="🌓"
            title="Use System Theme"
            subtitle="Match appearance to your device"
            sw={sw}
            isDark={isDark}
          >
            <TouchableOpacity onPress={handleToggle} activeOpacity={0.8}>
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
          </PreferenceRow>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface PreferenceRowProps {
  emoji: string;
  title: string;
  subtitle: string;
  sw: (v: number) => number;
  isDark: boolean;
  children: React.ReactNode;
}

function PreferenceRow({
  emoji,
  title,
  subtitle,
  sw,
  isDark,
  children,
}: PreferenceRowProps) {
  return (
    <View style={styles.prefRow}>
      <View style={styles.prefLeft}>
        <View
          style={[
            styles.iconCircle,
            {
              width: sw(39.99),
              height: sw(39.99),
              borderRadius: sw(39.99) / 2,
              backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
            },
          ]}
        >
          <Text style={{ fontSize: sw(18) }}>{emoji}</Text>
        </View>

        <View style={{ width: sw(15.99) }} />

        <View style={styles.prefTextBlock}>
          <Text
            style={[
              styles.prefTitle,
              { fontSize: sw(16), color: isDark ? "#FFFFFF" : "#111827" },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              styles.prefSubtitle,
              { fontSize: sw(14), color: isDark ? "#D1D5DB" : "#6A7282" },
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </View>

      <View style={{ width: sw(8) }} />
      {children}
    </View>
  );
}

interface DropdownPickerProps {
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function DropdownPicker({
  value,
  options,
  onSelect,
  sw,
  sh,
  isDark,
}: DropdownPickerProps) {
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<View | null>(null);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    width: sw(140),
  });

  const openMenu = () => {
    if (!triggerRef.current) {
      setOpen(true);
      return;
    }

    triggerRef.current.measureInWindow((x, y, width, height) => {
      const horizontalMargin = sw(16);
      const verticalGap = sh(8);
      const itemHeight = sh(44);
      const menuHeight = itemHeight * options.length;
      const maxLeft = viewportWidth - Math.max(width, sw(140)) - horizontalMargin;
      const preferredTop = y + height + verticalGap;
      const top =
        preferredTop + menuHeight > viewportHeight - verticalGap
          ? Math.max(verticalGap, y - menuHeight - verticalGap)
          : preferredTop;

      setMenuPosition({
        top,
        left: Math.min(Math.max(horizontalMargin, x), Math.max(horizontalMargin, maxLeft)),
        width,
      });
      setOpen(true);
    });
  };

  return (
    <>
      <TouchableOpacity
        ref={triggerRef}
        onPress={openMenu}
        style={[
          styles.dropdownTrigger,
          {
            height: sh(34.69),
            paddingHorizontal: sw(8),
            borderRadius: sw(10),
            backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
            borderColor: isDark ? "#404040" : "#D6D6D6",
          },
        ]}
        activeOpacity={0.75}
      >
        <Text
          style={[
            styles.dropdownValue,
            { fontSize: sw(14), color: isDark ? "#FFFFFF" : "#111827" },
          ]}
        >
          {value}
        </Text>
        <View style={{ width: sw(4) }} />
        <Text
          style={{ fontSize: sw(10), color: isDark ? "#9CA3AF" : "#6A7282" }}
        >
          ▼
        </Text>
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setOpen(false)}
        >
          <View
            style={[
              styles.modalSheet,
              {
                position: "absolute",
                top: menuPosition.top,
                left: menuPosition.left,
                backgroundColor: isDark ? "#2A2A2A" : "#F9FAFB",
                borderColor: isDark ? "#404040" : "#D6D6D6",
                borderRadius: sw(14),
                minWidth: Math.max(menuPosition.width, sw(140)),
              },
            ]}
          >
            {options.map((item, index) => {
              const isSelected = item === value;

              return (
                <View key={item}>
                  <TouchableOpacity
                    onPress={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                    style={[
                      styles.modalOption,
                      {
                        paddingVertical: sh(10),
                        paddingHorizontal: sw(16),
                        backgroundColor: isSelected
                          ? isDark
                            ? "#404040"
                            : "#F3F4F6"
                          : "transparent",
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        {
                          fontSize: sw(14),
                          color: isSelected
                            ? "#D4AF37"
                            : isDark
                              ? "#FFFFFF"
                              : "#111827",
                          fontWeight: isSelected ? "700" : "400",
                        },
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Text style={{ fontSize: sw(12), color: "#D4AF37" }}>
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                  {index < options.length - 1 && (
                    <View
                      style={{
                        height: 1,
                        backgroundColor: isDark ? "#404040" : "#D6D6D6",
                      }}
                    />
                  )}
                </View>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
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
  card: {
    borderWidth: 1.1,
  },
  cardTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    lineHeight: 27,
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  prefLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  prefTextBlock: {
    flex: 1,
  },
  prefTitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 24,
  },
  prefSubtitle: {
    fontFamily: "Inter",
    fontWeight: "400",
    lineHeight: 20,
  },
  dropdownTrigger: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    flexShrink: 0,
  },
  dropdownValue: {
    fontFamily: "Inter",
    fontWeight: "400",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalSheet: {
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalOptionText: {
    fontFamily: "Inter",
    flex: 1,
    marginRight: 8,
  },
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

export default PreferencesScreen;
