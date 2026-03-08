import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <ImageBackground
      source={require("../assets/welcome_bg.jpg")}
      style={styles.bg}
      resizeMode="cover"
    >
      <LinearGradient
        colors={["rgba(255,255,255,0.00)", "rgba(255,255,255,0.78)", "#F3F4F6"]}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Find your luxury fashion style!</Text>
          <Text style={styles.subtitle}>
            Elevate your wardrobe and discover your signature luxury fashion
            styles.
          </Text>
          <Pressable
            style={[styles.primaryBtn, styles.btnShadow]}
            onPress={() => navigation.navigate("Login")}
          >
            <LinearGradient
              colors={["#0A1533", "#0B1736"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.primaryText}>Log In</Text>
          </Pressable>
          <Pressable
            style={[styles.secondaryBtn, styles.btnShadow]}
            onPress={() => navigation.navigate("Signup")}
          >
            <LinearGradient
              colors={["#FFFFFF", "#EEF2F7"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.secondaryText}>Sign Up</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent: "flex-end", backgroundColor: "#F3F4F6" },
  gradient: { flex: 1, justifyContent: "flex-end" },
  content: { paddingHorizontal: 22, paddingBottom: 24 },
  title: {
    color: "#0F172A",
    fontSize: 66 / 1.45,
    lineHeight: 66 / 1.45,
    fontFamily: "Times New Roman",
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: {
    color: "#667085",
    fontSize: 34 / 2.1,
    lineHeight: 50 / 2.1,
    marginBottom: 22,
  },
  primaryBtn: {
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 14,
    overflow: "hidden",
  },
  primaryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 31 / 2 },
  secondaryBtn: {
    borderColor: "#111827",
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.55)",
    overflow: "hidden",
  },
  secondaryText: { color: "#111827", fontWeight: "700", fontSize: 31 / 2 },
  btnShadow: {
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
