import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RootStackParamList } from "../navigation/AppNavigator";
import { registerUser } from "../services/authService";

type Props = NativeStackScreenProps<RootStackParamList, "Signup">;

export function SignupScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "All fields are required");
      return;
    }
    try {
      setLoading(true);
      await registerUser(name, email, password);
      // Navigation will auto switch because of AuthProvider
    } catch (error: any) {
      Alert.alert("Signup Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#1F2937" />
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Please enter your details to sign up.
          </Text>

          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color="#9CA3AF" />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="John Doe"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>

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

          <Pressable style={styles.primaryBtn} onPress={handleSignup}>
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryText}>Sign Up</Text>
            )}
          </Pressable>
        </View>

        <Pressable style={styles.bottomRow} onPress={() => navigation.goBack()}>
          <Text style={styles.bottomMuted}>Already have an account? </Text>
          <Text style={styles.bottomBold}>Log In</Text>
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
    marginTop: 84,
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
    fontSize: 42 / 1.6,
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
    marginTop: 16,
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
  primaryBtn: {
    marginTop: 22,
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
