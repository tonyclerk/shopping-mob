import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  FlatList,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  StatusBar,
  Animated,
} from 'react-native';

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';

// ─── Data ─────────────────────────────────────────────────────────────────────

const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Chinese'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CNY'];

// ─── Screen ───────────────────────────────────────────────────────────────────

export function PreferencesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [useSystemTheme, setUseSystemTheme] = useState(true);

  // Animated toggle for system theme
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
    ? isDark ? '#FFFFFF' : '#030213'
    : isDark ? '#404040' : '#CBCED4';

  const thumbColor = isDark
    ? useSystemTheme ? '#030213' : '#2A2A2A'
    : '#FFFFFF';

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: isDark ? '#121212' : '#F8FAFC' }]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? '#1E1E1E' : '#FFFFFF'}
      />

      {/* ── Header ── */}
      <View
        style={[
          styles.header,
          {
            height: sh(65.08),
            paddingHorizontal: sw(15.99),
            backgroundColor: isDark ? 'rgba(30,30,30,0.8)' : 'rgba(255,255,255,0.8)',
            borderBottomColor: isDark ? '#2A2A2A' : '#E5E7EB',
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => { /* navigation.goBack() */ }}
          style={[
            styles.backButton,
            {
              width: sw(35.98),
              height: sw(35.98),
              borderRadius: sw(35.98) / 2,
              backgroundColor: isDark ? '#2A2A2A' : 'transparent',
            },
          ]}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: sw(16), color: isDark ? '#FFFFFF' : '#111827' }}>
            ←
          </Text>
        </TouchableOpacity>

        <View style={{ width: sw(15.99) }} />

        <Text style={[styles.headerTitle, { fontSize: sw(18), color: isDark ? '#FFFFFF' : '#111827' }]}>
          Preferences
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
        {/* ── App Settings card ── */}
        <View
          style={[
            styles.card,
            {
              padding: sw(25.09),
              borderRadius: sw(16),
              backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
              borderColor: isDark ? '#2A2A2A' : '#F3F4F6',
              ...(isDark
                ? {}
                : {
                    shadowColor: '#000',
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 1 },
                    elevation: 2,
                  }),
            },
          ]}
        >
          <Text style={[styles.cardTitle, { fontSize: sw(18), color: isDark ? '#FFFFFF' : '#111827' }]}>
            App Settings
          </Text>

          <View style={{ height: sh(23.99) }} />

          {/* Language row */}
          <PreferenceRow
            emoji="🌐"
            title="Language"
            subtitle="Select your preferred language"
            sw={sw}
            sh={sh}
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

          {/* Currency row */}
          <PreferenceRow
            emoji="💲"
            title="Currency"
            subtitle="Select your preferred currency"
            sw={sw}
            sh={sh}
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

          {/* Use System Theme row */}
          <PreferenceRow
            emoji="🌓"
            title="Use System Theme"
            subtitle="Match appearance to your device"
            sw={sw}
            sh={sh}
            isDark={isDark}
          >
            {/* Animated toggle */}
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

// ─── PreferenceRow ────────────────────────────────────────────────────────────
// Generic row layout: icon circle + title/subtitle on left, children on right.
// Mirrors Flutter's _buildLanguageOption / _buildCurrencyOption / _buildSystemThemeOption.

interface PreferenceRowProps {
  emoji: string;
  title: string;
  subtitle: string;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
  children: React.ReactNode;
}

function PreferenceRow({ emoji, title, subtitle, sw, isDark, children }: PreferenceRowProps) {
  return (
    <View style={styles.prefRow}>
      {/* Left: icon + text */}
      <View style={styles.prefLeft}>
        <View
          style={[
            styles.iconCircle,
            {
              width: sw(39.99),
              height: sw(39.99),
              borderRadius: sw(39.99) / 2,
              backgroundColor: isDark ? '#2A2A2A' : '#F9FAFB',
            },
          ]}
        >
          <Text style={{ fontSize: sw(18) }}>{emoji}</Text>
        </View>

        <View style={{ width: sw(15.99) }} />

        <View style={styles.prefTextBlock}>
          <Text style={[styles.prefTitle, { fontSize: sw(16), color: isDark ? '#FFFFFF' : '#111827' }]}>
            {title}
          </Text>
          <Text style={[styles.prefSubtitle, { fontSize: sw(14), color: isDark ? '#D1D5DB' : '#6A7282' }]}>
            {subtitle}
          </Text>
        </View>
      </View>

      <View style={{ width: sw(8) }} />

      {/* Right: dropdown or toggle */}
      {children}
    </View>
  );
}

// ─── DropdownPicker ───────────────────────────────────────────────────────────
// Replaces Flutter's DropdownButton using a TouchableOpacity trigger + Modal sheet.
// Flutter's DropdownButton has no direct RN equivalent, so we use a Modal + FlatList.

interface DropdownPickerProps {
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  sw: (v: number) => number;
  sh: (v: number) => number;
  isDark: boolean;
}

function DropdownPicker({ value, options, onSelect, sw, sh, isDark }: DropdownPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Trigger button */}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[
          styles.dropdownTrigger,
          {
            height: sh(34.69),
            paddingHorizontal: sw(8),
            borderRadius: sw(10),
            backgroundColor: isDark ? '#2A2A2A' : '#F9FAFB',
            borderColor: isDark ? '#404040' : '#D6D6D6',
          },
        ]}
        activeOpacity={0.75}
      >
        <Text style={[styles.dropdownValue, { fontSize: sw(14), color: isDark ? '#FFFFFF' : '#111827' }]}>
          {value}
        </Text>
        <View style={{ width: sw(4) }} />
        <Text style={{ fontSize: sw(10), color: isDark ? '#9CA3AF' : '#6A7282' }}>▼</Text>
      </TouchableOpacity>

      {/* Options modal */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        >
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: isDark ? '#2A2A2A' : '#F9FAFB',
                borderColor: isDark ? '#404040' : '#D6D6D6',
                borderRadius: sw(14),
                minWidth: sw(140),
              },
            ]}
          >
            <FlatList
              data={options}
              keyExtractor={(item) => item}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const isSelected = item === value;
                return (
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
                          ? isDark ? '#404040' : '#F3F4F6'
                          : 'transparent',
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
                            ? '#D4AF37'
                            : isDark ? '#FFFFFF' : '#111827',
                          fontWeight: isSelected ? '700' : '400',
                        },
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Text style={{ fontSize: sw(12), color: '#D4AF37' }}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1.1,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    lineHeight: 28,
  },
  // Card
  card: {
    borderWidth: 1.1,
  },
  cardTitle: {
    fontFamily: 'Inter',
    fontWeight: '700',
    lineHeight: 27,
  },
  // Preference row
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  prefTextBlock: {
    flex: 1,
  },
  prefTitle: {
    fontFamily: 'Inter',
    fontWeight: '400',
    lineHeight: 24,
  },
  prefSubtitle: {
    fontFamily: 'Inter',
    fontWeight: '400',
    lineHeight: 20,
  },
  // Dropdown trigger
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    flexShrink: 0,
  },
  dropdownValue: {
    fontFamily: 'Inter',
    fontWeight: '400',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSheet: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalOptionText: {
    fontFamily: 'Inter',
    flex: 1,
    marginRight: 8,
  },
  // Animated toggle
  toggleTrack: {
    justifyContent: 'center',
    flexShrink: 0,
  },
  toggleThumb: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
});

// default export for compatibility
export default PreferencesScreen;