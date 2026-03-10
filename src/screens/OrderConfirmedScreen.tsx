import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Uncomment when using React Navigation:
// import { useNavigation } from '@react-navigation/native';
// import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  orderNumber?: string;
  navigation?: {
    reset: (state: {
      index: number;
      routes: Array<{ name: string; params?: object }>;
    }) => void;
  };
  route?: {
    params?: {
      orderNumber?: string;
    };
  };
  // When using React Navigation:
  // route: RouteProp<RootStackParamList, 'OrderConfirmed'>;
  // navigation: NativeStackNavigationProp<RootStackParamList, 'OrderConfirmed'>;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function OrderConfirmedScreen({
  orderNumber,
  navigation,
  route,
}: Props) {
  const resolvedOrderNumber =
    route?.params?.orderNumber ?? orderNumber ?? "ORD-7782-XJ";
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const sw = (v: number) => v * (screenWidth / 440);
  const sh = (v: number) => v * (screenHeight / 956);

  // ── Auto-dismiss toast after 3 seconds (mirrors Flutter's Future.delayed) ──
  const [showToast, setShowToast] = useState(true);
  const toastOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      // Fade out before hiding
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowToast(false));
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleContinueShopping = () => {
    // Navigates to Home and clears the stack — mirrors Flutter's pushAndRemoveUntil
    navigation?.reset({ index: 0, routes: [{ name: "Home" }] });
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

      {/* ── Back button (top-left) ── */}
      <View
        style={[styles.backButtonWrapper, { left: sw(15.99), top: sh(20) }]}
      >
        <TouchableOpacity
          onPress={handleContinueShopping}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {/* Rotated arrow — mirrors Flutter's Transform.rotate(-90°) */}
          <Text
            style={[
              styles.backArrow,
              {
                fontSize: sw(16),
                color: isDark ? "#9CA3AF" : "#6A7282",
                transform: [{ rotate: "-90deg" }],
              },
            ]}
          >
            ↓
          </Text>
          <View style={{ width: sw(4) }} />
        </TouchableOpacity>
      </View>

      {/* ── Main content ── */}
      <View
        style={[
          styles.mainContent,
          {
            left: sw(48),
            top: sh(162.64),
          },
        ]}
      >
        {/* Success icon */}
        <View
          style={[
            styles.successOuter,
            {
              width: sw(127.97),
              height: sw(127.97),
              borderRadius: 1000,
              padding: sw(23.99),
            },
          ]}
        >
          <View
            style={[
              styles.successInner,
              {
                width: sw(79.99),
                height: sw(79.99),
                borderRadius: sw(79.99) / 2,
                borderWidth: sw(6.67),
              },
            ]}
          >
            <Text style={{ fontSize: sw(36), color: "#00A63E" }}>✓</Text>
          </View>
        </View>

        <View style={{ height: sh(20) }} />

        {/* "Order Confirmed!" title */}
        <View
          style={{
            width: sw(334.13),
            height: sh(39.99),
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={[
              styles.confirmedTitle,
              {
                fontSize: sw(36),
                color: isDark ? "#F9FAFB" : "#111827",
                textAlign: "center",
              },
            ]}
          >
            Order Confirmed!
          </Text>
        </View>

        <View style={{ height: sh(20) }} />

        {/* Description paragraph */}
        <View style={{ width: sw(343), alignItems: "center" }}>
          <Text
            style={[
              styles.descText,
              {
                fontSize: sw(18),
                color: isDark ? "#9CA3AF" : "#6A7282",
                textAlign: "center",
              },
            ]}
          >
            Thank you for your purchase. Your order
          </Text>

          <View style={{ height: sh(28), justifyContent: "center" }}>
            <Text
              style={[
                styles.orderNumberText,
                {
                  fontSize: sw(18),
                  color: isDark ? "#F9FAFB" : "#111827",
                  textAlign: "center",
                },
              ]}
            >
              {resolvedOrderNumber}
            </Text>
          </View>

          <Text
            style={[
              styles.descText,
              {
                fontSize: sw(18),
                color: isDark ? "#9CA3AF" : "#6A7282",
                textAlign: "center",
              },
            ]}
          >
            has been received and is being processed.
          </Text>
        </View>

        <View style={{ height: sh(20) }} />

        {/* Continue Shopping button */}
        <TouchableOpacity
          onPress={handleContinueShopping}
          style={[
            styles.ctaButton,
            {
              paddingHorizontal: sw(40),
              paddingVertical: sh(24),
              borderRadius: 1000,
              backgroundColor: isDark ? "#F9FAFB" : "#111827",
            },
          ]}
          activeOpacity={0.85}
        >
          <Text
            style={[
              styles.ctaText,
              { fontSize: sw(18), color: isDark ? "#111827" : "#FFFFFF" },
            ]}
          >
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Toast notification ── */}
      {showToast && (
        <Animated.View
          style={[
            styles.toast,
            {
              width: sw(408),
              height: sh(54),
              paddingHorizontal: sw(14),
              paddingVertical: sh(17),
              bottom: sh(30),
              left: (screenWidth - sw(408)) / 2,
              borderRadius: 8,
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderColor: isDark ? "#2A2A2A" : "#EDEDED",
              opacity: toastOpacity,
            },
          ]}
        >
          <Text style={{ fontSize: sw(18), color: "#171717" }}>✅</Text>
          <View style={{ width: sw(9) }} />
          <Text
            style={[
              styles.toastText,
              { fontSize: sw(13), color: isDark ? "#F9FAFB" : "#171717" },
            ]}
          >
            Order placed successfully!
          </Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  // Back button
  backButtonWrapper: {
    position: "absolute",
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backArrow: {
    fontWeight: "400",
    display: "flex",
  },
  // Main content — absolutely positioned to match Flutter's Positioned
  mainContent: {
    position: "absolute",
    alignItems: "center",
  },
  // Success icon
  successOuter: {
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
  },
  successInner: {
    borderColor: "#00A63E",
    alignItems: "center",
    justifyContent: "center",
  },
  // Text
  confirmedTitle: {
    fontFamily: "Times New Roman",
    fontWeight: "700",
    lineHeight: 40,
    textAlign: "center",
  },
  descText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 28,
    textAlign: "center",
  },
  orderNumberText: {
    fontFamily: "Arial",
    fontWeight: "700",
    lineHeight: 28,
    textAlign: "center",
  },
  // CTA button
  ctaButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 28,
    textAlign: "center",
  },
  // Toast
  toast: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.1,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  toastText: {
    fontFamily: "Arial",
    fontWeight: "400",
    lineHeight: 20,
  },
});
