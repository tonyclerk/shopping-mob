import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "CheckYourMail">;

export function CheckYourMailScreen({ navigation, route }: Props) {
  const email = route.params?.email?.trim() || "john@example.com";

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#1F2937" />
        </Pressable>

        <View style={styles.card}>
          <View style={styles.mailIconWrap}>
            <Ionicons name="mail-outline" size={34} color="#16A34A" />
          </View>
          <Text style={styles.title}>Check your email</Text>
          <Text style={styles.subtitle}>
            We&apos;ve sent a password reset link to
          </Text>
          <Text style={styles.email}>{email}</Text>

          <LinearGradient
            colors={["#0A1533", "#0B1736"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.primaryBtn, styles.btnShadow]}
          >
            <Pressable onPress={() => navigation.replace("Login")}>
              <Text style={styles.primaryText}>Back to Login</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </View>

      <View style={styles.toast}>
        <Ionicons name="checkmark-circle" size={16} color="#111827" />
        <Text style={styles.toastText}>Reset link sent!</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#E5E7EB" },
  page: { flex: 1, paddingHorizontal: 24, paddingTop: 14 },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  card: {
    marginTop: 120,
    backgroundColor: "#F3F4F6",
    borderRadius: 26,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: "center",
    shadowColor: "#111827",
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  mailIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#CFEEDB",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    color: "#111827",
    fontWeight: "700",
    fontSize: 20,
    textAlign: "center",
  },
  subtitle: {
    marginTop: 8,
    color: "#6B7280",
    fontSize: 15,
    textAlign: "center",
  },
  email: {
    marginTop: 6,
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  primaryBtn: {
    marginTop: 24,
    borderRadius: 999,
    paddingVertical: 15,
    alignSelf: "stretch",
    alignItems: "center",
  },
  primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
  btnShadow: {
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  toast: {
    position: "absolute",
    left: 24,
    right: 24,
    bottom: 18,
    minHeight: 42,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  toastText: { color: "#111827", fontSize: 14 },
});
