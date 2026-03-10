import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../navigation/AppNavigator";
import { loginUser } from "../services/authService";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("customer@example.com");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const handleLogin = async () => {
    try {
      await loginUser(email, password);
    } catch (error: any) {
      Alert.alert("Login Error");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#1F2937" />
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Please enter your details to sign in.
          </Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="mail-outline" size={18} color="#9CA3AF" />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="john@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
            <Pressable onPress={() => setShowPassword((prev) => !prev)}>
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={18}
                color="#9CA3AF"
              />
            </Pressable>
          </View>

          <Pressable onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.forgot}>Forgot Password?</Text>
          </Pressable>

          <Pressable style={styles.primaryBtn} onPress={handleLogin}>
            <Text style={styles.primaryText}>Log In</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.bottomRow}
          onPress={() => navigation.navigate("Signup")}
        >
          <Text style={styles.bottomMuted}>Don&apos;t have an account? </Text>
          <Text style={styles.bottomBold}>Sign Up</Text>
        </Pressable>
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
    shadowColor: "#111827",
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  title: {
    fontSize: 48 / 1.6,
    fontFamily: "PlayfairDisplay_700Bold",
    color: "#111827",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    textAlign: "center",
    color: "#6B7280",
    fontSize: 20 / 1.25,
  },
  label: {
    marginTop: 20,
    marginBottom: 8,
    color: "#111827",
    fontWeight: "600",
    fontSize: 14,
  },
  inputWrap: {
    height: 48,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: { flex: 1, fontSize: 15, color: "#111827" },
  forgot: {
    marginTop: 12,
    textAlign: "right",
    color: "#D4A019",
    fontWeight: "500",
  },
  primaryBtn: {
    marginTop: 18,
    backgroundColor: "#0B1736",
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 30 / 2 },
  bottomRow: {
    marginTop: "auto",
    marginBottom: 24,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
  },
  bottomMuted: { color: "#6B7280", fontSize: 16 },
  bottomBold: { color: "#111827", fontWeight: "700", fontSize: 16 },
});
